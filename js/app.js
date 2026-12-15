/* ==========================================================================
   LifeDesk — Core Application Controller (js/app.js)
   Handles navigation, collapsible sidebar, Dark/Light mode, theme colors,
   live date/time, quick search, Dashboard, and Settings & Backup.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;

  const VIEW_TITLES = {
    dashboard: { en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
    tasks: { en: 'Task Manager', bn: 'টাস্ক ম্যানেজার' },
    notes: { en: 'Notes Manager', bn: 'নোটস ম্যানেজার' },
    expense: { en: 'Expenses & Daily Ledger', bn: 'আয়-ব্যয় ও দৈনিক খাতা' },
    calculators: { en: 'Smart Calculators', bn: 'স্মার্ট ক্যালকুলেটর' },
    shopping: { en: 'Shopping List', bn: 'বাজার তালিকা' },
    journal: { en: 'Daily Journal', bn: 'দৈনিক জার্নাল' },
    focus: { en: 'Focus & Habits', bn: 'ফোকাস ও অভ্যাস' },
    'text-security': { en: 'Text & Security Tools', bn: 'টেক্সট ও সিকিউরিটি' },
    'image-tools': { en: 'Image Tools', bn: 'ইমেজ টুলস' },
    settings: { en: 'Settings & Backup', bn: 'সেটিংস ও ব্যাকআপ' }
  };

  function getViewTitle(viewName) {
    const entry = VIEW_TITLES[viewName];
    if (!entry) return 'Dashboard';
    const lang = LifeDesk.I18n ? LifeDesk.I18n.getLang() : 'en';
    return entry[lang] || entry.en;
  }

  const MODULE_SEARCH_INDEX = [
    { title: 'Task Manager', tag: 'Module', view: 'tasks' },
    { title: 'Notes Manager', tag: 'Module', view: 'notes' },
    { title: 'Expense Tracker', tag: 'Module', view: 'expense' },
    { title: 'Age Calculator', tag: 'Calculator', view: 'calculators', subtab: 'age' },
    { title: 'Percentage & Discount Calculator', tag: 'Calculator', view: 'calculators', subtab: 'percentage' },
    { title: 'BMI Calculator', tag: 'Calculator', view: 'calculators', subtab: 'bmi' },
    { title: 'Date Difference Calculator', tag: 'Calculator', view: 'calculators', subtab: 'datediff' },
    { title: 'Loan EMI Calculator', tag: 'Calculator', view: 'calculators', subtab: 'emi' },
    { title: 'Shopping List', tag: 'Module', view: 'shopping' },
    { title: 'Daily Journal', tag: 'Module', view: 'journal' },
    { title: 'Focus & Habits (Pomodoro, Streaks, Prayer, Countdowns)', tag: 'Module', view: 'focus' },
    { title: 'Pomodoro Focus Timer', tag: 'Focus', view: 'focus' },
    { title: 'Daily Habit & Streak Tracker', tag: 'Focus', view: 'focus' },
    { title: 'Important Dates & Countdowns', tag: 'Focus', view: 'focus' },
    { title: 'Prayer (Namaz) Time Countdown', tag: 'Focus', view: 'focus' },
    { title: 'Word & Character Counter / Case Converter', tag: 'Utility', view: 'text-security', subtab: 'text' },
    { title: 'Strong Password Generator', tag: 'Utility', view: 'text-security', subtab: 'password' },
    { title: 'QR Code Generator', tag: 'Utility', view: 'text-security', subtab: 'qr' },
    { title: 'Unit Converter (Length, Weight, Temp, Storage)', tag: 'Utility', view: 'text-security', subtab: 'units' },
    { title: 'Image Compressor & Resizer', tag: 'Image Tool', view: 'image-tools', subtab: 'compress' },
    { title: 'Image Format Converter (JPG/PNG/WEBP)', tag: 'Image Tool', view: 'image-tools', subtab: 'convert' },
    { title: 'Image to Base64 Converter', tag: 'Image Tool', view: 'image-tools', subtab: 'base64' },
    { title: 'Settings & JSON Backup', tag: 'System', view: 'settings' }
  ];

  const dom = {};
  let activeView = 'dashboard';
  let starterGuideDismissed = false;
  let deferredInstallPrompt = null;
  const DEVELOPER_EMAIL = 'abuyousuftamim0@gmail.com';

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButton();
  });

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function confirmAction(title, message) {
    return new Promise((resolve) => {
      const dialog = document.getElementById('confirm-dialog');
      const titleEl = document.getElementById('confirm-dialog-title');
      const msgEl = document.getElementById('confirm-dialog-message');
      const okBtn = document.getElementById('confirm-dialog-ok');
      const cancelBtn = document.getElementById('confirm-dialog-cancel');

      if (!dialog || typeof dialog.showModal !== 'function') {
        resolve(window.confirm(`${title}\n\n${message}`));
        return;
      }

      titleEl.textContent = title;
      msgEl.textContent = message;

      function cleanup(result) {
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        dialog.removeEventListener('cancel', onCancel);
        if (dialog.open) dialog.close();
        resolve(result);
      }

      function onOk() {
        cleanup(true);
      }
      function onCancel() {
        cleanup(false);
      }

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      dialog.addEventListener('cancel', onCancel);
      dialog.showModal();
    });
  }

  LifeDesk.toast = toast;
  LifeDesk.confirm = confirmAction;

  function applyAppearance() {
    const { theme, accent, sidebarCollapsed } = Storage.getState().settings;
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#0B0F19' : '#FAFAFA');
    }
    if (dom.shell) {
      dom.shell.classList.toggle('sidebar-collapsed', Boolean(sidebarCollapsed));
    }
    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.accentPick === accent);
    });
  }

  function toggleTheme() {
    const state = Storage.getState();
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    Storage.save();
    applyAppearance();
    toast(`Switched to ${state.settings.theme} mode.`, 'info');
  }

  function setAccent(accent) {
    const state = Storage.getState();
    state.settings.accent = accent;
    Storage.save();
    applyAppearance();
  }

  function navigateTo(viewName, options = {}) {
    if (!VIEW_TITLES[viewName]) viewName = 'dashboard';
    activeView = viewName;

    document.querySelectorAll('.workspace-view').forEach((sec) => {
      const isMatch = sec.dataset.view === viewName;
      sec.hidden = !isMatch;
      sec.classList.toggle('is-active', isMatch);
    });

    document.querySelectorAll('.nav-item[data-nav]').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.nav === viewName);
    });

    if (dom.topbarTitle) {
      dom.topbarTitle.textContent = getViewTitle(viewName);
    }

    if (options.subtab) {
      const subBtn = document.querySelector(
        `[data-calc-tab="${options.subtab}"], [data-ts-tab="${options.subtab}"], [data-img-tab="${options.subtab}"]`
      );
      if (subBtn) subBtn.click();
    }

    if (options.noteId && LifeDesk.Notes) {
      LifeDesk.Notes.selectNote(options.noteId);
    }

    closeMobileSidebar();

    if (window.location.hash !== `#${viewName}`) {
      history.replaceState(null, '', `#${viewName}`);
    }

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'settings') renderSettings();
    if ((viewName === 'dashboard' || viewName === 'expense') && LifeDesk.Expense && LifeDesk.currentUser) {
      LifeDesk.Expense.checkFirstOfMonthSummary();
    }
  }

  function openMobileSidebar() {
    dom.sidebar.classList.add('is-open');
    dom.backdrop.classList.add('is-visible');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('is-open');
    dom.backdrop.classList.remove('is-visible');
  }

  function updateClock() {
    const now = new Date();
    const dateShort = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(now);
    const dateLong = new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(now);
    const timeShort = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    }).format(now);
    const timeLong = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(now);

    if (dom.topbarDate) dom.topbarDate.textContent = dateShort;
    if (dom.topbarTime) dom.topbarTime.textContent = timeShort;
    if (dom.dashTime) dom.dashTime.textContent = timeLong;
    if (dom.dashDate) dom.dashDate.textContent = dateLong;

    if (dom.dashGreeting) {
      const hour = now.getHours();
      const lang = LifeDesk.I18n ? LifeDesk.I18n.getLang() : 'en';
      if (lang === 'bn') {
        const greetBn = hour < 12 ? 'শুভ সকাল' : hour < 17 ? 'শুভ অপরাহ্ণ' : 'শুভ সন্ধ্যা';
        dom.dashGreeting.textContent = `${greetBn} — LifeDesk-এ স্বাগতম`;
      } else {
        const greet =
          hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        dom.dashGreeting.textContent = `${greet} — Welcome to LifeDesk`;
      }
    }
  }

  function renderDashboard() {
    const state = Storage.getState();
    renderBackupReminder();
    if (dom.dashStarterGuide) {
      dom.dashStarterGuide.hidden = starterGuideDismissed;
    }

    // Tasks summary
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((t) => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const highPending = state.tasks.filter((t) => !t.completed && t.priority === 'High').length;

    dom.dashPendingTasks.textContent = String(pendingTasks);
    dom.dashTasksMeta.textContent = `${completedTasks} completed · ${highPending} high priority`;

    // Expense summary (current month)
    const monthTotals = LifeDesk.Expense
      ? LifeDesk.Expense.getMonthlyTotals(Storage.currentMonthISO())
      : { income: 0, expense: 0, balance: 0 };
    dom.dashFinanceSummary.textContent = `${Storage.formatCurrency(monthTotals.income)} / ${Storage.formatCurrency(monthTotals.expense)}`;
    dom.dashFinanceMeta.textContent = `Net balance this month: ${Storage.formatCurrency(monthTotals.balance)}`;

    // Notes summary
    const totalNotes = state.notes.length;
    const pinnedNotes = state.notes.filter((n) => n.pinned).length;
    dom.dashTotalNotes.textContent = String(totalNotes);
    dom.dashNotesMeta.textContent = `${pinnedNotes} pinned note(s)`;

    // Shopping & Journal summary
    const toBuy = state.shopping.items.filter((i) => !i.purchased).length;
    dom.dashLifeSummary.textContent = `${toBuy} item(s) to buy`;
    dom.dashLifeMeta.textContent = `${state.journal.length} journal entry(s)`;

    if (LifeDesk.Focus) {
      LifeDesk.Focus.render();
    }

    // Recent Activity
    if (!state.activity.length) {
      dom.dashActivityList.innerHTML =
        '<li class="empty-state">No recent activity yet. Start by adding a task, note, or expense!</li>';
    } else {
      dom.dashActivityList.innerHTML = state.activity
        .slice(0, 8)
        .map((act) => {
          const relTime = formatRelativeTime(act.timestamp);
          return `
            <li class="activity-item">
              <div>
                <span class="activity-tag">${Storage.escapeHtml(act.module)}</span>
                <span>${Storage.escapeHtml(act.message)}</span>
              </div>
              <span class="activity-time">${relTime}</span>
            </li>
          `;
        })
        .join('');
    }
  }

  function renderBackupReminder() {
    if (!dom.backupReminder) return;
    const backup = Storage.getState().backup;
    const lastModified = Date.parse(backup.lastModifiedAt);
    const lastExported = Date.parse(backup.lastExportedAt);
    const remindAfter = Date.parse(backup.remindAfter);
    const hasUnbackedChanges =
      Number.isFinite(lastModified) &&
      (!Number.isFinite(lastExported) || lastModified > lastExported);
    const isSnoozed = Number.isFinite(remindAfter) && Date.now() < remindAfter;
    dom.backupReminder.hidden = !hasUnbackedChanges || isSnoozed;
    if (dom.backupReminderSub) {
      dom.backupReminderSub.textContent = t(
        backup.lastExportedAt ? 'backup_reminder_sub' : 'backup_reminder_never'
      );
    }
  }

  function formatRelativeTime(iso) {
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  }

  function renderSettings() {
    const state = Storage.getState();
    const summary = Storage.getStorageUsageSummary();
    if (dom.settingsCurrency) {
      dom.settingsCurrency.value = state.settings.currency;
    }
    if (dom.settingsStorageSummary) {
      const c = summary.counts;
      dom.settingsStorageSummary.textContent =
        `LocalStorage usage: ${summary.formattedSize} · ${c.tasks} tasks, ${c.notes} notes, ${c.transactions} transactions, ${c.debts} lent/borrowed entries, ${c.recurringBills} recurring bills, ${c.shoppingItems} shopping items (${c.shoppingHistory} archived trips), ${c.journalEntries} journal entries, ${c.habits} habits, ${c.countdowns} countdowns.`;
    }
    renderSnippets();
    updateDeveloperMailLinks();
  }

  function renderSnippets() {
    const list = document.getElementById('snippet-list');
    if (!list) return;
    const snippets = Storage.getState().quickSnippets || [];
    if (!snippets.length) {
      list.innerHTML = `<p class="muted">${Storage.escapeHtml(t('snippet_empty'))}</p>`;
      return;
    }
    list.innerHTML = snippets.map((snippet) => `
      <article class="snippet-row">
        <div class="snippet-copy">
          <strong>${Storage.escapeHtml(snippet.title)}</strong>
          <p>${Storage.escapeHtml(snippet.content)}</p>
        </div>
        <div class="snippet-actions no-print">
          <button type="button" class="btn btn-secondary btn-sm" data-snippet-copy="${Storage.escapeHtml(snippet.id)}">${Storage.escapeHtml(t('snippet_copy'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-snippet-delete="${Storage.escapeHtml(snippet.id)}">${Storage.escapeHtml(t('snippet_delete'))}</button>
        </div>
      </article>
    `).join('');
  }

  function updateDeveloperMailLinks() {
    const feedbackLink = document.getElementById('developer-feedback-link');
    const issueLink = document.getElementById('developer-issue-link');
    const makeMailto = (subjectKey, bodyKey) => {
      const params = new URLSearchParams({
        subject: t(subjectKey),
        body: t(bodyKey)
      });
      return `mailto:${DEVELOPER_EMAIL}?${params.toString()}`;
    };
    if (feedbackLink) {
      feedbackLink.href = makeMailto('developer_feedback_subject', 'developer_feedback_body');
    }
    if (issueLink) {
      issueLink.href = makeMailto('developer_issue_subject', 'developer_issue_body');
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return;
    }
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Clipboard copy was not available.');
  }

  function exportLedgerCSV() {
    const state = Storage.getState();
    const quote = (value) => {
      const text = String(value ?? '');
      const safeText = typeof value !== 'number' && /^[\t\r ]*[=+\-@]/.test(text)
        ? `'${text}`
        : text;
      return `"${safeText.replace(/"/g, '""')}"`;
    };
    const rows = [
      ['Date', 'Type', 'Description', 'Category', `Amount (${state.settings.currency})`],
      ...state.expenses.transactions.map((transaction) => [
        transaction.date,
        transaction.type,
        transaction.title,
        transaction.category || '',
        transaction.amount
      ])
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(quote).join(',')).join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `lifedesk-ledger-${Storage.todayISO()}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t('csv_exported'), 'success');
  }

  function updateInstallButton() {
    const button = document.getElementById('settings-install-btn');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    const userAgent = window.navigator.userAgent || '';
    const isAppleTouchDevice = /iPhone|iPad|iPod/i.test(userAgent) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    const isIOSSafari = isAppleTouchDevice &&
      /Safari/i.test(userAgent) &&
      !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);
    if (button) button.hidden = !deferredInstallPrompt || isStandalone;

    const banner = document.getElementById('install-banner');
    if (!banner) return;
    banner.hidden = isStandalone || (!deferredInstallPrompt && !isIOSSafari);
    const installNow = document.getElementById('install-banner-now');
    const iosHelp = document.getElementById('install-ios-help');
    const iosGuide = document.getElementById('install-ios-guide');
    if (installNow) installNow.hidden = !deferredInstallPrompt || isStandalone;
    if (iosHelp) iosHelp.hidden = !isIOSSafari || isStandalone;
    if (!isIOSSafari && iosGuide) iosGuide.hidden = true;
  }

  function initPwaControls() {
    const installButton = document.getElementById('settings-install-btn');
    const bannerInstallButton = document.getElementById('install-banner-now');
    const banner = document.getElementById('install-banner');
    const iosHelpButton = document.getElementById('install-ios-help');
    const iosGuide = document.getElementById('install-ios-guide');
    const dismissBannerButton = document.getElementById('install-banner-dismiss');
    const promptInstall = async () => {
      if (!deferredInstallPrompt) return;
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      updateInstallButton();
      try {
        await promptEvent.prompt();
        const result = await promptEvent.userChoice;
        if (result.outcome === 'accepted') toast(t('install_app'), 'success');
      } catch (error) {
        console.error('LifeDesk install prompt failed:', error);
        toast(t('install_error'), 'error');
      } finally {
        updateInstallButton();
      }
    };
    if (installButton) installButton.addEventListener('click', promptInstall);
    if (bannerInstallButton) bannerInstallButton.addEventListener('click', promptInstall);
    if (iosHelpButton && iosGuide) {
      iosHelpButton.addEventListener('click', () => {
        iosGuide.hidden = !iosGuide.hidden;
      });
    }
    if (dismissBannerButton && banner) {
      dismissBannerButton.addEventListener('click', () => {
        banner.hidden = true;
      });
    }
    updateInstallButton();

    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('./sw.js').catch((error) => {
        console.error('LifeDesk service worker registration failed:', error);
      });
    }
  }

  function initAddedFeatures() {
    const printButton = document.getElementById('print-view-btn');
    const summaryPrintButton = document.getElementById('monthly-summary-print-btn');
    const printContent = (summaryOnly) => {
      document.body.classList.toggle('print-summary-only', summaryOnly);
      window.print();
    };
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('print-summary-only');
    });
    if (printButton) printButton.addEventListener('click', () => printContent(false));
    if (summaryPrintButton) summaryPrintButton.addEventListener('click', () => printContent(true));

    const csvButton = document.getElementById('settings-csv-export-btn');
    if (csvButton) csvButton.addEventListener('click', exportLedgerCSV);

    const snippetForm = document.getElementById('snippet-form');
    const snippetTitle = document.getElementById('snippet-title');
    const snippetContent = document.getElementById('snippet-content');
    const snippetList = document.getElementById('snippet-list');
    if (snippetForm && snippetTitle && snippetContent) {
      snippetForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = snippetTitle.value.trim();
        const content = snippetContent.value.trim();
        if (!title || !content) return;
        const state = Storage.getState();
        state.quickSnippets.unshift({
          id: Storage.uid('snippet'),
          title,
          content
        });
        if (!Storage.save()) {
          state.quickSnippets.shift();
          renderSnippets();
          return;
        }
        snippetForm.reset();
        renderSnippets();
        toast(t('snippet_saved'), 'success');
      });
    }
    if (snippetList) {
      snippetList.addEventListener('click', async (event) => {
        const target = event.target.closest('[data-snippet-copy], [data-snippet-delete]');
        if (!target) return;
        const state = Storage.getState();
        if (target.dataset.snippetCopy) {
          const snippet = state.quickSnippets.find((item) => item.id === target.dataset.snippetCopy);
          if (!snippet) return;
          try {
            await copyText(snippet.content);
            toast(t('copied'), 'success');
          } catch (error) {
            console.error('LifeDesk clipboard copy failed:', error);
            toast(t('copy_failed'), 'error');
          }
        } else if (target.dataset.snippetDelete) {
          const previousSnippets = state.quickSnippets;
          state.quickSnippets = previousSnippets.filter((item) => item.id !== target.dataset.snippetDelete);
          if (!Storage.save()) {
            state.quickSnippets = previousSnippets;
            renderSnippets();
            return;
          }
          renderSnippets();
          toast(t('snippet_deleted'), 'success');
        }
      });
    }

    const copyEmailButton = document.getElementById('copy-developer-email-btn');
    if (copyEmailButton) {
      copyEmailButton.addEventListener('click', async () => {
        try {
          await copyText(DEVELOPER_EMAIL);
          toast(t('email_copied'), 'success');
        } catch (error) {
          console.error('LifeDesk email copy failed:', error);
          toast(t('copy_failed'), 'error');
        }
      });
    }
  }

  /* Quick Global Search */
  function initGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const dropdown = document.getElementById('global-search-results');
    if (!input || !dropdown) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        dropdown.hidden = true;
        dropdown.innerHTML = '';
        return;
      }

      const state = Storage.getState();
      const results = [];

      MODULE_SEARCH_INDEX.forEach((mod) => {
        if (mod.title.toLowerCase().includes(q) || mod.tag.toLowerCase().includes(q)) {
          results.push(mod);
        }
      });

      state.tasks.forEach((t) => {
        if (`${t.title} ${t.category}`.toLowerCase().includes(q)) {
          results.push({ title: t.title, tag: 'Task', view: 'tasks' });
        }
      });

      state.notes.forEach((n) => {
        if (`${n.title} ${n.content}`.toLowerCase().includes(q)) {
          results.push({ title: n.title || 'Untitled Note', tag: 'Note', view: 'notes', noteId: n.id });
        }
      });

      state.expenses.transactions.forEach((tx) => {
        if (`${tx.title} ${tx.category}`.toLowerCase().includes(q)) {
          results.push({
            title: `${tx.title} (${Storage.formatCurrency(tx.amount)})`,
            tag: tx.type === 'income' ? 'Income' : 'Expense',
            view: 'expense'
          });
        }
      });

      state.shopping.items.forEach((item) => {
        if (`${item.name} ${item.category}`.toLowerCase().includes(q)) {
          results.push({ title: item.name, tag: 'Shopping', view: 'shopping' });
        }
      });

      state.journal.forEach((entry) => {
        if (`${entry.title || ''} ${entry.content} ${entry.mood}`.toLowerCase().includes(q)) {
          results.push({
            title: entry.title || `Journal (${entry.date})`,
            tag: `Journal · ${entry.mood}`,
            view: 'journal'
          });
        }
      });

      if (state.focus) {
        state.focus.habits.forEach((h) => {
          if (h.name.toLowerCase().includes(q)) {
            results.push({ title: `${h.icon || ''} ${h.name}`.trim(), tag: 'Habit', view: 'focus' });
          }
        });
        state.focus.countdowns.forEach((c) => {
          if (`${c.title} ${c.category}`.toLowerCase().includes(q)) {
            results.push({ title: `${c.title} (${c.targetDate})`, tag: 'Countdown', view: 'focus' });
          }
        });
      }

      const capped = results.slice(0, 10);
      if (!capped.length) {
        dropdown.innerHTML = '<div class="muted" style="padding:10px;">No matching items or tools.</div>';
      } else {
        dropdown.innerHTML = capped
          .map(
            (r, idx) => `
              <button type="button" class="search-result-item" data-search-idx="${idx}" role="option">
                <span class="search-result-title">${Storage.escapeHtml(r.title)}</span>
                <span class="search-result-tag">${Storage.escapeHtml(r.tag)}</span>
              </button>
            `
          )
          .join('');

        dropdown.querySelectorAll('[data-search-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const picked = capped[Number(btn.dataset.searchIdx)];
            dropdown.hidden = true;
            input.value = '';
            navigateTo(picked.view, { subtab: picked.subtab, noteId: picked.noteId });
          });
        });
      }
      dropdown.hidden = false;
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => {
      if (input.value.trim()) runSearch();
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.topbar-search')) {
        dropdown.hidden = true;
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
      } else if (e.key === 'Escape' && !dropdown.hidden) {
        dropdown.hidden = true;
        input.blur();
      }
    });
  }

  function initSettingsControls() {
    const settingsThemeBtn = document.getElementById('settings-theme-btn');
    const settingsLangSel = document.getElementById('settings-lang-select');
    const exportBtn = document.getElementById('settings-export-btn');
    const importInput = document.getElementById('settings-import-input');
    const resetBtn = document.getElementById('settings-reset-btn');
    dom.settingsCurrency = document.getElementById('settings-currency-select');
    dom.settingsStorageSummary = document.getElementById('settings-storage-summary');

    if (settingsThemeBtn) settingsThemeBtn.addEventListener('click', toggleTheme);
    if (settingsLangSel) {
      settingsLangSel.addEventListener('change', () => setLanguage(settingsLangSel.value));
    }

    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setAccent(btn.dataset.accentPick);
        toast(`Theme accent set to ${btn.dataset.accentPick}.`, 'info');
      });
    });

    if (dom.settingsCurrency) {
      dom.settingsCurrency.addEventListener('change', () => {
        Storage.getState().settings.currency = dom.settingsCurrency.value;
        Storage.save();
        renderAllModules();
        toast(`Default currency set to ${dom.settingsCurrency.value}.`, 'info');
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        Storage.exportJSON();
        toast(t('backup_exported'), 'success');
      });
    }

    if (importInput) {
      importInput.addEventListener('change', async () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        try {
          await Storage.importJSONFile(file);
          applyAppearance();
          renderAllModules();
          toast('Backup imported successfully!', 'success');
        } catch (err) {
          toast(`Import failed: ${err.message}`, 'error');
        } finally {
          importInput.value = '';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        const ok = await confirmAction(
          'Reset All Workspace Data?',
          'This permanently deletes all tasks, notes, expenses, shopping items, history, and journal entries stored in this browser.'
        );
        if (!ok) return;
        Storage.resetAllData();
        renderAllModules();
        toast('All LifeDesk data has been reset.', 'info');
      });
    }
  }

  function initBackupReminderControls() {
    dom.backupReminder = document.getElementById('backup-reminder');
    dom.backupReminderSub = document.getElementById('backup-reminder-sub');
    const exportBtn = document.getElementById('backup-reminder-export');
    const laterBtn = document.getElementById('backup-reminder-later');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        Storage.exportJSON();
        toast(t('backup_exported'), 'success');
      });
    }

    if (laterBtn) {
      laterBtn.addEventListener('click', () => {
        Storage.getState().backup.remindAfter = new Date(
          Date.now() + 24 * 60 * 60 * 1000
        ).toISOString();
        Storage.save();
        setTimeout(() => {
          if (activeView === 'dashboard') renderBackupReminder();
        }, 24 * 60 * 60 * 1000);
      });
    }
  }

  function setLanguage(langCode, silent) {
    const state = Storage.getState();
    state.settings.language = langCode === 'bn' ? 'bn' : 'en';
    state.settings.languageChosen = true;
    Storage.save();
    if (LifeDesk.I18n) LifeDesk.I18n.applyTranslations();
    if (dom.topbarTitle) dom.topbarTitle.textContent = getViewTitle(activeView);
    updateClock();
    renderAllModules();
    if (!silent) {
      toast(
        state.settings.language === 'bn'
          ? 'ভাষা বাংলায় পরিবর্তন করা হয়েছে।'
          : 'Language switched to English.',
        'info'
      );
    }
  }

  function toggleLanguage() {
    const curr = Storage.getState().settings.language;
    setLanguage(curr === 'bn' ? 'en' : 'bn');
  }

  LifeDesk.toggleLanguage = toggleLanguage;

  function onAuthenticatedEnter() {
    if (!dom.shell) return;
    renderDashboard();
    const showingLangPrompt = initStartupLanguagePrompt();
    if (!showingLangPrompt && LifeDesk.Expense) {
      LifeDesk.Expense.checkFirstOfMonthSummary();
    }
    if (window.LifeDeskSplash) {
      window.LifeDeskSplash.activate();
      window.LifeDeskSplash.ready();
    }
  }

  LifeDesk.onAuthenticatedEnter = onAuthenticatedEnter;

  function initStartupLanguagePrompt() {
    const state = Storage.getState();
    const dialog = document.getElementById('language-dialog');
    const btnEn = document.getElementById('lang-choose-en');
    const btnBn = document.getElementById('lang-choose-bn');
    if (!dialog || state.settings.languageChosen) return false;

    const pick = (code) => {
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      setLanguage(code, false);
      if (LifeDesk.Expense) LifeDesk.Expense.checkFirstOfMonthSummary();
    };

    if (btnEn) btnEn.addEventListener('click', () => pick('en'), { once: true });
    if (btnBn) btnBn.addEventListener('click', () => pick('bn'), { once: true });

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    return true;
  }

  function renderAllModules() {
    if (LifeDesk.I18n) LifeDesk.I18n.applyTranslations();
    if (LifeDesk.Tasks) LifeDesk.Tasks.render();
    if (LifeDesk.Notes) LifeDesk.Notes.render();
    if (LifeDesk.Expense) LifeDesk.Expense.render();
    if (LifeDesk.Shopping) LifeDesk.Shopping.render();
    if (LifeDesk.Journal) LifeDesk.Journal.render();
    if (LifeDesk.Focus) LifeDesk.Focus.render();
    renderDashboard();
    renderSettings();
  }

  function bootstrap() {
    dom.shell = document.getElementById('app-shell');
    dom.sidebar = document.getElementById('sidebar');
    dom.backdrop = document.getElementById('sidebar-backdrop');
    dom.topbarTitle = document.getElementById('topbar-module-title');
    dom.topbarDate = document.getElementById('topbar-date');
    dom.topbarTime = document.getElementById('topbar-time');

    dom.dashGreeting = document.getElementById('dashboard-greeting');
    dom.dashTime = document.getElementById('dashboard-time');
    dom.dashDate = document.getElementById('dashboard-date');
    dom.dashPendingTasks = document.getElementById('dash-pending-tasks');
    dom.dashTasksMeta = document.getElementById('dash-tasks-meta');
    dom.dashFinanceSummary = document.getElementById('dash-finance-summary');
    dom.dashFinanceMeta = document.getElementById('dash-finance-meta');
    dom.dashTotalNotes = document.getElementById('dash-total-notes');
    dom.dashNotesMeta = document.getElementById('dash-notes-meta');
    dom.dashLifeSummary = document.getElementById('dash-life-summary');
    dom.dashLifeMeta = document.getElementById('dash-life-meta');
    dom.dashActivityList = document.getElementById('dashboard-activity-list');
    dom.dashStarterGuide = document.getElementById('dashboard-starter-guide');

    const starterGuideDismiss = document.getElementById('starter-guide-dismiss');
    if (starterGuideDismiss) {
      starterGuideDismiss.addEventListener('click', () => {
        starterGuideDismissed = true;
        if (dom.dashStarterGuide) dom.dashStarterGuide.hidden = true;
      });
    }

    initBackupReminderControls();
    applyAppearance();

    // Navigation clicks (Sidebar, Dashboard cards, Quick tools)
    document.addEventListener('click', (e) => {
      const navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        navigateTo(navTrigger.dataset.nav);
      }
    });

    // Keyboard accessibility for interactive Dashboard cards acting as buttons
    document.addEventListener('keydown', (e) => {
      const card = e.target.closest('.kpi-card[data-nav], .focus-overview-card[data-nav]');
      if (card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        navigateTo(card.dataset.nav);
      }
    });

    // Sidebar collapse & mobile drawer
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileSidebarClose = document.getElementById('mobile-sidebar-close');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const langToggleBtn = document.getElementById('lang-toggle-btn');

    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        const state = Storage.getState();
        state.settings.sidebarCollapsed = !state.settings.sidebarCollapsed;
        Storage.save();
        applyAppearance();
      });
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileSidebar);
    if (mobileSidebarClose) mobileSidebarClose.addEventListener('click', closeMobileSidebar);
    if (dom.backdrop) dom.backdrop.addEventListener('click', closeMobileSidebar);
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
    if (langToggleBtn) {
      langToggleBtn.addEventListener('click', toggleLanguage);
    }

    if (LifeDesk.I18n) LifeDesk.I18n.applyTranslations();

    // Initialize all feature modules
    if (LifeDesk.Tasks) LifeDesk.Tasks.init();
    if (LifeDesk.Notes) LifeDesk.Notes.init();
    if (LifeDesk.Expense) LifeDesk.Expense.init();
    if (LifeDesk.Calculators) LifeDesk.Calculators.init();
    if (LifeDesk.Shopping) LifeDesk.Shopping.init();
    if (LifeDesk.Journal) LifeDesk.Journal.init();
    if (LifeDesk.Focus) LifeDesk.Focus.init();
    if (LifeDesk.TextSecurity) LifeDesk.TextSecurity.init();
    if (LifeDesk.ImageTools) LifeDesk.ImageTools.init();

    initGlobalSearch();
    initSettingsControls();
    initAddedFeatures();
    initPwaControls();

    // Keep Dashboard & Settings updated whenever any module saves
    Storage.subscribe(() => {
      if (activeView === 'dashboard') renderDashboard();
      if (activeView === 'settings') renderSettings();
    });

    updateClock();
    setInterval(updateClock, 1000);

    const initialHash = window.location.hash.replace('#', '');
    navigateTo(VIEW_TITLES[initialHash] ? initialHash : 'dashboard');

    if (LifeDesk.__pendingAuthenticatedUser || LifeDesk.currentUser) {
      onAuthenticatedEnter(LifeDesk.__pendingAuthenticatedUser || LifeDesk.currentUser);
      LifeDesk.__pendingAuthenticatedUser = null;
    }
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window.LifeDesk = window.LifeDesk || {});
