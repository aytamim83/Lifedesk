/* ==========================================================================
   LifeDesk — Storage & Backup Manager (js/storage.js)
   Handles localStorage persistence, schema normalization, activity log,
   and full JSON export/import backup across all modules.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const STORAGE_KEY = 'lifedesk_workspace_v1';
  const MAX_ACTIVITY = 25;

  const CURRENCY_META = {
    BDT: { symbol: '৳', code: 'BDT', locale: 'en-BD' },
    USD: { symbol: '$', code: 'USD', locale: 'en-US' },
    EUR: { symbol: '€', code: 'EUR', locale: 'en-IE' }
  };

  function createDefaultState() {
    return {
      version: 1,
      settings: {
        theme: 'dark',
        accent: 'indigo',
        currency: 'BDT',
        monthlyBudget: 25000,
        dailySpendingLimit: null,
        sidebarCollapsed: false,
        language: 'en',
        languageChosen: false
      },
      tasks: [],
      notes: [],
      quickSnippets: [],
      expenses: {
        transactions: [],
        dismissedMonthSummary: '',
        debts: [],
        bills: []
      },
      shopping: {
        items: [],
        history: []
      },
      journal: [],
      focus: {
        prayer: {
          promptAnswered: false,
          enabled: false,
          cityKey: 'dhaka',
          lat: 23.8103,
          lon: 90.4125,
          locationLabel: 'Dhaka, BD',
          asrMethod: 'standard'
        },
        pomodoro: {
          focusMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          completedDate: todayISO(),
          completedToday: 0
        },
        habits: [],
        countdowns: []
      },
      backup: {
        lastExportedAt: '',
        lastModifiedAt: '',
        remindAfter: ''
      },
      activity: []
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    base.settings.theme = settings.theme === 'light' ? 'light' : 'dark';
    base.settings.accent = ['indigo', 'emerald', 'cyan', 'amber', 'rose'].includes(settings.accent)
      ? settings.accent
      : 'indigo';
    base.settings.currency = CURRENCY_META[settings.currency] ? settings.currency : 'BDT';
    base.settings.monthlyBudget =
      typeof settings.monthlyBudget === 'number' && settings.monthlyBudget >= 0
        ? settings.monthlyBudget
        : 25000;
    base.settings.dailySpendingLimit =
      typeof settings.dailySpendingLimit === 'number' &&
        Number.isFinite(settings.dailySpendingLimit) &&
        settings.dailySpendingLimit >= 0
        ? settings.dailySpendingLimit
        : null;
    base.settings.sidebarCollapsed = Boolean(settings.sidebarCollapsed);
    base.settings.language = settings.language === 'bn' ? 'bn' : 'en';
    base.settings.languageChosen = Boolean(settings.languageChosen);

    base.tasks = Array.isArray(raw.tasks) ? raw.tasks : [];
    base.notes = Array.isArray(raw.notes) ? raw.notes : [];
    base.quickSnippets = Array.isArray(raw.quickSnippets)
      ? raw.quickSnippets.filter((snippet) =>
        snippet && typeof snippet === 'object' &&
        typeof snippet.title === 'string' && typeof snippet.content === 'string'
      ).map((snippet) => ({
        id: typeof snippet.id === 'string' && snippet.id ? snippet.id : uid('snippet'),
        title: snippet.title,
        content: snippet.content
      }))
      : [];

    if (raw.expenses && Array.isArray(raw.expenses.transactions)) {
      base.expenses.transactions = raw.expenses.transactions;
      base.expenses.dismissedMonthSummary =
        typeof raw.expenses.dismissedMonthSummary === 'string'
          ? raw.expenses.dismissedMonthSummary
          : '';
      base.expenses.debts = Array.isArray(raw.expenses.debts)
        ? raw.expenses.debts.filter((entry) => entry && typeof entry === 'object')
        : [];
      base.expenses.bills = Array.isArray(raw.expenses.bills)
        ? raw.expenses.bills.filter((bill) => bill && typeof bill === 'object')
        : [];
    } else if (raw.expenses && typeof raw.expenses === 'object' && !Array.isArray(raw.expenses)) {
      base.expenses.debts = Array.isArray(raw.expenses.debts)
        ? raw.expenses.debts.filter((entry) => entry && typeof entry === 'object')
        : [];
      base.expenses.bills = Array.isArray(raw.expenses.bills)
        ? raw.expenses.bills.filter((bill) => bill && typeof bill === 'object')
        : [];
    } else if (Array.isArray(raw.expenses)) {
      base.expenses.transactions = raw.expenses;
    }

    if (raw.shopping && typeof raw.shopping === 'object') {
      base.shopping.items = Array.isArray(raw.shopping.items) ? raw.shopping.items : [];
      base.shopping.history = Array.isArray(raw.shopping.history) ? raw.shopping.history : [];
    }

    base.journal = Array.isArray(raw.journal) ? raw.journal : [];

    const backup = raw.backup && typeof raw.backup === 'object' ? raw.backup : {};
    base.backup.lastExportedAt =
      typeof backup.lastExportedAt === 'string' ? backup.lastExportedAt : '';
    base.backup.lastModifiedAt =
      typeof backup.lastModifiedAt === 'string' ? backup.lastModifiedAt : '';
    base.backup.remindAfter = typeof backup.remindAfter === 'string' ? backup.remindAfter : '';

    if (raw.focus && typeof raw.focus === 'object') {
      const p = raw.focus.prayer && typeof raw.focus.prayer === 'object' ? raw.focus.prayer : {};
      base.focus.prayer.promptAnswered = Boolean(p.promptAnswered);
      base.focus.prayer.enabled = Boolean(p.enabled);
      base.focus.prayer.cityKey = typeof p.cityKey === 'string' && p.cityKey ? p.cityKey : 'dhaka';
      base.focus.prayer.lat = typeof p.lat === 'number' && Number.isFinite(p.lat) ? p.lat : 23.8103;
      base.focus.prayer.lon = typeof p.lon === 'number' && Number.isFinite(p.lon) ? p.lon : 90.4125;
      base.focus.prayer.locationLabel =
        typeof p.locationLabel === 'string' && p.locationLabel ? p.locationLabel : 'Dhaka, BD';
      base.focus.prayer.asrMethod = p.asrMethod === 'hanafi' ? 'hanafi' : 'standard';

      const pom = raw.focus.pomodoro && typeof raw.focus.pomodoro === 'object' ? raw.focus.pomodoro : {};
      base.focus.pomodoro.focusMinutes =
        typeof pom.focusMinutes === 'number' && pom.focusMinutes >= 1 ? pom.focusMinutes : 25;
      base.focus.pomodoro.shortBreakMinutes =
        typeof pom.shortBreakMinutes === 'number' && pom.shortBreakMinutes >= 1 ? pom.shortBreakMinutes : 5;
      base.focus.pomodoro.longBreakMinutes =
        typeof pom.longBreakMinutes === 'number' && pom.longBreakMinutes >= 1 ? pom.longBreakMinutes : 15;
      base.focus.pomodoro.completedDate =
        typeof pom.completedDate === 'string' && pom.completedDate ? pom.completedDate : todayISO();
      base.focus.pomodoro.completedToday =
        typeof pom.completedToday === 'number' && pom.completedToday >= 0 ? pom.completedToday : 0;

      base.focus.habits = Array.isArray(raw.focus.habits) ? raw.focus.habits : [];
      base.focus.countdowns = Array.isArray(raw.focus.countdowns) ? raw.focus.countdowns : [];
    }

    if (!base.backup.lastModifiedAt && !base.backup.lastExportedAt) {
      const hasWorkspaceData =
        base.tasks.length ||
        base.notes.length ||
        base.expenses.transactions.length ||
        base.expenses.debts.length ||
        base.expenses.bills.length ||
        base.shopping.items.length ||
        base.shopping.history.length ||
        base.journal.length ||
        base.focus.habits.length ||
        base.focus.countdowns.length;
      if (hasWorkspaceData) {
        base.backup.lastModifiedAt = new Date().toISOString();
      }
    }

    base.activity = Array.isArray(raw.activity) ? raw.activity.slice(0, MAX_ACTIVITY) : [];

    return base;
  }

  let state = loadState();
  const listeners = new Set();
  let lastDataSignature = getDataSignature();

  function getDataSignature() {
    return JSON.stringify({
      monthlyBudget: state.settings.monthlyBudget,
      dailySpendingLimit: state.settings.dailySpendingLimit,
      currency: state.settings.currency,
      tasks: state.tasks,
      notes: state.notes,
      quickSnippets: state.quickSnippets,
      expenses: {
        transactions: state.expenses.transactions,
        debts: state.expenses.debts,
        bills: state.expenses.bills
      },
      shopping: state.shopping,
      journal: state.journal,
      focus: state.focus
    });
  }

  function loadState() {
    try {
      const serialized = localStorage.getItem(STORAGE_KEY);
      if (!serialized) return createDefaultState();
      return normalizeState(JSON.parse(serialized));
    } catch (err) {
      console.error('Failed to read LifeDesk storage:', err);
      return createDefaultState();
    }
  }

  function persistState(trackModified = true) {
    try {
      const dataSignature = getDataSignature();
      if (trackModified && dataSignature !== lastDataSignature) {
        state.backup.lastModifiedAt = new Date().toISOString();
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      lastDataSignature = dataSignature;
      listeners.forEach((fn) => {
        try {
          fn(state);
        } catch (e) {
          console.error('Storage subscriber error:', e);
        }
      });
      return true;
    } catch (err) {
      console.error('Failed to save LifeDesk storage:', err);
      if (typeof LifeDesk.toast === 'function') {
        LifeDesk.toast('Could not save to localStorage (storage may be full).', 'error');
      }
      return false;
    }
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function logActivity(moduleName, message) {
    state.activity.unshift({
      id: uid('act'),
      module: moduleName,
      message,
      timestamp: new Date().toISOString()
    });
    if (state.activity.length > MAX_ACTIVITY) {
      state.activity.length = MAX_ACTIVITY;
    }
  }

  function uid(prefix = 'id') {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefix}_${window.crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function currentMonthISO() {
    return todayISO().slice(0, 7);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount, currencyCode) {
    const code = currencyCode || state.settings.currency || 'BDT';
    const meta = CURRENCY_META[code] || CURRENCY_META.BDT;
    const num = Number(amount) || 0;
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    }).format(Math.abs(num));
    return `${num < 0 ? '-' : ''}${meta.symbol}${formatted}`;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function exportJSON() {
    const now = new Date().toISOString();
    state.backup.lastExportedAt = now;
    state.backup.remindAfter = '';
    const payload = {
      app: 'LifeDesk',
      exportedAt: now,
      data: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifedesk-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    logActivity('Backup', 'Exported workspace JSON backup');
    persistState(false);
  }

  function importJSONFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const candidate = parsed && parsed.app === 'LifeDesk' && parsed.data ? parsed.data : parsed;
          if (!candidate || typeof candidate !== 'object') {
            throw new Error('Invalid LifeDesk backup format.');
          }
          state = normalizeState(candidate);
          logActivity('Backup', 'Imported workspace JSON backup');
          persistState();
          resolve(state);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read backup file.'));
      reader.readAsText(file);
    });
  }

  function resetAllData() {
    const preservedTheme = state.settings.theme;
    const preservedAccent = state.settings.accent;
    const preservedLang = state.settings.language;
    const preservedLangChosen = state.settings.languageChosen;
    state = createDefaultState();
    state.settings.theme = preservedTheme;
    state.settings.accent = preservedAccent;
    state.settings.language = preservedLang;
    state.settings.languageChosen = preservedLangChosen;
    persistState();
    return state;
  }

  function getStorageUsageSummary() {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return {
      bytes,
      formattedSize: formatBytes(bytes),
      counts: {
        tasks: state.tasks.length,
        notes: state.notes.length,
        transactions: state.expenses.transactions.length,
        debts: state.expenses.debts.length,
        recurringBills: state.expenses.bills.length,
        shoppingItems: state.shopping.items.length,
        shoppingHistory: state.shopping.history.length,
        journalEntries: state.journal.length,
        habits: state.focus.habits.length,
        countdowns: state.focus.countdowns.length
      }
    };
  }

  LifeDesk.Storage = {
    getState,
    save: persistState,
    subscribe,
    logActivity,
    uid,
    todayISO,
    currentMonthISO,
    escapeHtml,
    formatCurrency,
    formatBytes,
    exportJSON,
    importJSONFile,
    resetAllData,
    getStorageUsageSummary
  };
})(window.LifeDesk = window.LifeDesk || {});
