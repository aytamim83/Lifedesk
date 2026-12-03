/* ==========================================================================
   LifeDesk — Expenses & Daily Ledger Module (js/expense.js)
   Income & expense tracking, Date-wise Daily Ledger (point-by-point),
   currency selector (BDT, USD, EUR), monthly budget bar, Past Month Summary
   inspector, and automatic 1st-of-Month Previous Month Summary trigger.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;
  const dom = {};
  let ledgerViewMode = 'daily'; // 'daily' | 'flat'
  let activeModalMonthStr = '';
  let activeModalIsAuto = false;

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  function lang() {
    return LifeDesk.I18n ? LifeDesk.I18n.getLang() : 'en';
  }

  function getPreviousMonthISO(refDate = new Date()) {
    const y = refDate.getFullYear();
    const m = refDate.getMonth(); // 0-indexed current month; Date(y, m, 0) is last day of prev month
    const prev = new Date(y, m, 1);
    prev.setMonth(prev.getMonth() - 1);
    return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  }

  function init() {
    dom.currencySelect = document.getElementById('expense-currency-select');
    dom.monthIncome = document.getElementById('exp-month-income');
    dom.monthExpense = document.getElementById('exp-month-expense');
    dom.monthBalance = document.getElementById('exp-month-balance');
    dom.budgetStatusText = document.getElementById('exp-budget-status-text');
    dom.budgetFill = document.getElementById('exp-budget-fill');
    dom.budgetForm = document.getElementById('expense-budget-form');
    dom.budgetInput = document.getElementById('expense-budget-input');

    dom.form = document.getElementById('expense-form');
    dom.title = document.getElementById('exp-title');
    dom.amount = document.getElementById('exp-amount');
    dom.category = document.getElementById('exp-category');
    dom.date = document.getElementById('exp-date');

    dom.filterSearch = document.getElementById('exp-filter-search');
    dom.filterType = document.getElementById('exp-filter-type');
    dom.filterMonth = document.getElementById('exp-filter-month');
    dom.list = document.getElementById('expense-list');
    dom.viewModeBtns = document.querySelectorAll('[data-ledger-mode]');

    // Past Month Summary Inspector (inside Expenses)
    dom.summaryMonthPicker = document.getElementById('exp-summary-month-picker');
    dom.summaryBox = document.getElementById('exp-past-summary-box');
    dom.summaryCopyBtn = document.getElementById('exp-summary-copy-btn');
    dom.summaryOpenModalBtn = document.getElementById('exp-summary-open-modal-btn');

    // 1st-of-Month / Full Summary Modal
    dom.modal = document.getElementById('monthly-summary-dialog');
    dom.modalBadge = document.getElementById('monthly-summary-badge');
    dom.modalTitle = document.getElementById('monthly-summary-title');
    dom.modalBody = document.getElementById('monthly-summary-body');
    dom.modalCopyBtn = document.getElementById('monthly-summary-copy-btn');
    dom.modalDismissBtn = document.getElementById('monthly-summary-dismiss-btn');
    dom.modalCloseBtn = document.getElementById('monthly-summary-close-btn');

    if (!dom.form) return;

    dom.date.value = Storage.todayISO();
    dom.filterMonth.value = Storage.currentMonthISO();
    if (dom.summaryMonthPicker) {
      dom.summaryMonthPicker.value = getPreviousMonthISO();
    }

    dom.currencySelect.addEventListener('change', () => {
      const state = Storage.getState();
      state.settings.currency = dom.currencySelect.value;
      Storage.save();
      render();
      if (LifeDesk.Shopping) LifeDesk.Shopping.render();
      LifeDesk.toast(`Currency changed to ${state.settings.currency}.`, 'info');
    });

    dom.budgetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseFloat(dom.budgetInput.value);
      if (!Number.isFinite(val) || val < 0) {
        LifeDesk.toast('Enter a valid non-negative budget amount.', 'warning');
        return;
      }
      const state = Storage.getState();
      state.settings.monthlyBudget = val;
      Storage.logActivity('Expenses', `Updated monthly budget to ${Storage.formatCurrency(val)}`);
      Storage.save();
      render();
      LifeDesk.toast('Monthly budget updated.', 'success');
    });

    dom.form.addEventListener('submit', handleAddTransaction);
    dom.filterSearch.addEventListener('input', renderList);
    dom.filterType.addEventListener('change', renderList);
    dom.filterMonth.addEventListener('change', render);

    dom.viewModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        ledgerViewMode = btn.dataset.ledgerMode === 'flat' ? 'flat' : 'daily';
        dom.viewModeBtns.forEach((b) =>
          b.classList.toggle('is-active', b.dataset.ledgerMode === ledgerViewMode)
        );
        renderList();
      });
    });

    dom.list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-exp-delete]');
      if (!btn) return;
      const id = btn.dataset.expDelete;
      const state = Storage.getState();
      const tx = state.expenses.transactions.find((tItem) => tItem.id === id);
      state.expenses.transactions = state.expenses.transactions.filter((tItem) => tItem.id !== id);
      if (tx) Storage.logActivity('Expenses', `Removed "${tx.title}"`);
      Storage.save();
      render();
      LifeDesk.toast('Transaction removed.', 'info');
    });

    if (dom.summaryMonthPicker) {
      dom.summaryMonthPicker.addEventListener('change', renderPastMonthSummary);
    }

    if (dom.summaryCopyBtn) {
      dom.summaryCopyBtn.addEventListener('click', () => {
        const monthStr = (dom.summaryMonthPicker && dom.summaryMonthPicker.value) || getPreviousMonthISO();
        copyMonthSummary(monthStr);
      });
    }

    if (dom.summaryOpenModalBtn) {
      dom.summaryOpenModalBtn.addEventListener('click', () => {
        const monthStr = (dom.summaryMonthPicker && dom.summaryMonthPicker.value) || getPreviousMonthISO();
        openSummaryModal(monthStr, false);
      });
    }

    if (dom.modalCopyBtn) {
      dom.modalCopyBtn.addEventListener('click', () => {
        copyMonthSummary(activeModalMonthStr || getPreviousMonthISO());
      });
    }

    if (dom.modalDismissBtn) {
      dom.modalDismissBtn.addEventListener('click', () => {
        dismissSummaryForMonth();
      });
    }

    if (dom.modalCloseBtn) {
      dom.modalCloseBtn.addEventListener('click', dismissSummaryForMonth);
    }

    render();
  }

  function handleAddTransaction(e) {
    e.preventDefault();
    const typeEl = dom.form.querySelector('input[name="exp-type"]:checked');
    const type = typeEl ? typeEl.value : 'expense';
    const title = dom.title.value.trim();
    const amount = parseFloat(dom.amount.value);
    const category = dom.category.value || 'Other';
    const date = dom.date.value || Storage.todayISO();

    if (!title || !Number.isFinite(amount) || amount <= 0) {
      LifeDesk.toast('Enter a description and positive amount.', 'warning');
      return;
    }

    const state = Storage.getState();
    state.expenses.transactions.unshift({
      id: Storage.uid('exp'),
      type,
      title,
      amount,
      category,
      date,
      createdAt: new Date().toISOString()
    });

    Storage.logActivity(
      'Expenses',
      `Added ${type}: ${title} (${Storage.formatCurrency(amount)})`
    );
    Storage.save();

    dom.title.value = '';
    dom.amount.value = '';
    dom.date.value = Storage.todayISO();
    render();
    LifeDesk.toast(
      lang() === 'bn'
        ? `${type === 'income' ? 'আয়' : 'খরচ'} সংরক্ষণ করা হয়েছে।`
        : `${type === 'income' ? 'Income' : 'Expense'} recorded.`,
      'success'
    );
  }

  function getMonthlyTotals(monthStr) {
    const targetMonth = monthStr || Storage.currentMonthISO();
    const txs = Storage.getState().expenses.transactions;
    let income = 0;
    let expense = 0;

    txs.forEach((tx) => {
      if ((tx.date || '').slice(0, 7) === targetMonth) {
        if (tx.type === 'income') income += Number(tx.amount) || 0;
        else expense += Number(tx.amount) || 0;
      }
    });

    return { income, expense, balance: income - expense, month: targetMonth };
  }

  function buildMonthSummary(monthStr) {
    const txs = Storage.getState().expenses.transactions.filter(
      (tx) => (tx.date || '').slice(0, 7) === monthStr
    );
    const currency = Storage.getState().settings.currency;
    const activeLang = lang();
    const monthName = LifeDesk.I18n ? LifeDesk.I18n.formatMonthYear(monthStr, activeLang) : monthStr;
    const heading =
      activeLang === 'bn'
        ? `${monthName}${t('summary_title_suffix')}`
        : `${monthName} ${t('summary_title_suffix')}`;

    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const catTotals = {};
    let topEntry = null;

    txs.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        totalIncome += amt;
        incomeCount += 1;
      } else {
        totalExpense += amt;
        expenseCount += 1;
        const cat = tx.category || 'Other';
        catTotals[cat] = (catTotals[cat] || 0) + amt;
        if (!topEntry || amt > (Number(topEntry.amount) || 0)) {
          topEntry = tx;
        }
      }
    });

    const netBalance = totalIncome - totalExpense;
    const statusType = netBalance > 0 ? 'surplus' : netBalance < 0 ? 'deficit' : 'balanced';
    const statusLabel =
      statusType === 'surplus'
        ? t('summary_surplus')
        : statusType === 'deficit'
          ? t('summary_deficit')
          : t('summary_balanced');

    let topCategory = null;
    Object.entries(catTotals).forEach(([cat, total]) => {
      if (!topCategory || total > topCategory.total) {
        topCategory = { name: cat, total };
      }
    });

    const fmt = (v) => Storage.formatCurrency(v, currency);
    const topCatText = topCategory
      ? `${topCategory.name} (${fmt(topCategory.total)})`
      : t('summary_none');
    const topEntryText = topEntry
      ? `${topEntry.title} (${fmt(topEntry.amount)})`
      : t('summary_none');

    const bulletLines =
      activeLang === 'bn'
        ? [
            `মোট আয় (+): ${fmt(totalIncome)} (${incomeCount}টি)`,
            `মোট খরচ (-): ${fmt(totalExpense)} (${expenseCount}টি)`,
            `নিট সঞ্চয় / ব্যালেন্স: ${fmt(netBalance)} (${statusLabel})`,
            `সর্বোচ্চ খরচের খাত: ${topCatText}`,
            `সবচেয়ে বড় খরচ: ${topEntryText}`,
            `মোট লেনদেন: ${txs.length}টি`
          ]
        : [
            `Total Income (+): ${fmt(totalIncome)} (${incomeCount} entries)`,
            `Total Expense (-): ${fmt(totalExpense)} (${expenseCount} entries)`,
            `Net Savings / Balance: ${fmt(netBalance)} (${statusLabel})`,
            `Highest Expense Category: ${topCatText}`,
            `Top Expense Entry: ${topEntryText}`,
            `Total Transactions: ${txs.length}`
          ];

    const copyText = [`${heading}`, ...bulletLines.map((line) => `• ${line}`)].join('\n');

    return {
      monthStr,
      heading,
      totalIncome,
      totalExpense,
      netBalance,
      statusType,
      statusLabel,
      topCatText,
      topEntryText,
      txCount: txs.length,
      incomeCount,
      expenseCount,
      bulletLines,
      copyText
    };
  }

  function renderSummaryHtml(summary) {
    if (summary.txCount === 0) {
      return `<div class="empty-state">${Storage.escapeHtml(t('summary_empty_month'))}</div>`;
    }

    const fmt = (v) => Storage.formatCurrency(v);
    const balClass =
      summary.statusType === 'surplus'
        ? 'text-success'
        : summary.statusType === 'deficit'
          ? 'text-danger'
          : '';

    return `
      <div class="summary-heading-row">
        <h3>${Storage.escapeHtml(summary.heading)}</h3>
        <span class="badge ${summary.statusType === 'surplus' ? 'badge-low' : summary.statusType === 'deficit' ? 'badge-high' : ''}">
          ${Storage.escapeHtml(summary.statusLabel)}
        </span>
      </div>
      <div class="summary-metrics-grid mt-sm">
        <div class="result-stat">
          <small>${Storage.escapeHtml(t('summary_total_income'))}</small>
          <strong class="text-success">${fmt(summary.totalIncome)}</strong>
        </div>
        <div class="result-stat">
          <small>${Storage.escapeHtml(t('summary_total_expense'))}</small>
          <strong class="text-danger">${fmt(summary.totalExpense)}</strong>
        </div>
        <div class="result-stat">
          <small>${Storage.escapeHtml(t('summary_net_savings'))}</small>
          <strong class="${balClass}">${fmt(summary.netBalance)}</strong>
        </div>
        <div class="result-stat">
          <small>${Storage.escapeHtml(t('summary_tx_count'))}</small>
          <strong>${summary.txCount}</strong>
        </div>
      </div>
      <ul class="summary-bullets mt-sm">
        ${summary.bulletLines.map((line) => `<li>• ${Storage.escapeHtml(line)}</li>`).join('')}
      </ul>
    `;
  }

  function copyMonthSummary(monthStr) {
    const summary = buildMonthSummary(monthStr);
    if (LifeDesk.TextSecurity && typeof LifeDesk.TextSecurity.copyText === 'function') {
      LifeDesk.TextSecurity.copyText(
        summary.copyText,
        lang() === 'bn' ? 'মাসিক সারসংক্ষেপ কপি করা হয়েছে!' : 'Monthly summary copied!'
      );
    }
  }

  function openSummaryModal(monthStr, isAutoFirstOfMonth) {
    if (!dom.modal) return;
    activeModalMonthStr = monthStr;
    activeModalIsAuto = isAutoFirstOfMonth;
    const summary = buildMonthSummary(monthStr);

    if (dom.modalBadge) {
      dom.modalBadge.hidden = !isAutoFirstOfMonth;
      dom.modalBadge.textContent = t('summary_first_badge');
    }
    if (dom.modalTitle) {
      dom.modalTitle.textContent = summary.heading;
    }
    if (dom.modalBody) {
      dom.modalBody.innerHTML = renderSummaryHtml(summary);
    }
    if (dom.modalDismissBtn) {
      dom.modalDismissBtn.hidden = !isAutoFirstOfMonth;
    }

    if (typeof dom.modal.showModal === 'function') {
      if (!dom.modal.open) dom.modal.showModal();
    } else {
      dom.modal.setAttribute('open', '');
    }
  }

  function dismissSummaryForMonth() {
    if (activeModalIsAuto) {
      Storage.getState().expenses.dismissedMonthSummary = Storage.currentMonthISO();
      Storage.save();
      LifeDesk.toast(
        lang() === 'bn'
          ? 'এই মাসের জন্য সারসংক্ষেপ বন্ধ করা হয়েছে।'
          : 'Monthly summary dismissed for this month.',
        'info'
      );
    }
    closeSummaryModal();
  }

  function closeSummaryModal() {
    if (!dom.modal) return;
    if (typeof dom.modal.close === 'function' && dom.modal.open) {
      dom.modal.close();
    } else {
      dom.modal.removeAttribute('open');
    }
    activeModalIsAuto = false;
  }

  function checkFirstOfMonthSummary(now = new Date()) {
    if (now.getDate() !== 1) return;
    const state = Storage.getState();
    if (!state.settings.languageChosen) return; // Wait until startup language popup is answered

    const currMonthStr = Storage.currentMonthISO();
    if (state.expenses.dismissedMonthSummary === currMonthStr) return;

    const prevMonthStr = getPreviousMonthISO(now);
    const hasPrevData = state.expenses.transactions.some(
      (tx) => (tx.date || '').slice(0, 7) === prevMonthStr
    );
    if (!hasPrevData) return;

    openSummaryModal(prevMonthStr, true);
  }

  function renderPastMonthSummary() {
    if (!dom.summaryBox) return;
    const monthStr = (dom.summaryMonthPicker && dom.summaryMonthPicker.value) || getPreviousMonthISO();
    const summary = buildMonthSummary(monthStr);
    dom.summaryBox.innerHTML = renderSummaryHtml(summary);
  }

  function renderSummary() {
    const state = Storage.getState();
    const currency = state.settings.currency;
    dom.currencySelect.value = currency;

    const selectedMonth = dom.filterMonth.value || Storage.currentMonthISO();
    const { income, expense, balance } = getMonthlyTotals(selectedMonth);
    const budget = Number(state.settings.monthlyBudget) || 0;

    dom.monthIncome.textContent = Storage.formatCurrency(income, currency);
    dom.monthExpense.textContent = Storage.formatCurrency(expense, currency);
    dom.monthBalance.textContent = Storage.formatCurrency(balance, currency);
    dom.monthBalance.classList.toggle('text-danger', balance < 0);
    dom.monthBalance.classList.toggle('text-success', balance > 0);

    if (document.activeElement !== dom.budgetInput) {
      dom.budgetInput.value = budget;
    }

    const pct = budget > 0 ? Math.min(Math.round((expense / budget) * 100), 100) : 0;
    const rawPct = budget > 0 ? Math.round((expense / budget) * 100) : 0;

    dom.budgetStatusText.textContent =
      budget > 0
        ? `${Storage.formatCurrency(expense, currency)} / ${Storage.formatCurrency(budget, currency)} (${rawPct}% used)`
        : `${Storage.formatCurrency(expense, currency)} spent (No budget set)`;

    dom.budgetFill.style.width = `${pct}%`;
    dom.budgetFill.classList.remove('is-warning', 'is-danger', 'is-success');
    if (rawPct >= 100 && budget > 0) {
      dom.budgetFill.classList.add('is-danger');
    } else if (rawPct >= 75 && budget > 0) {
      dom.budgetFill.classList.add('is-warning');
    } else {
      dom.budgetFill.classList.add('is-success');
    }
  }

  function renderDailyLedger(filtered) {
    const groups = new Map();
    filtered.forEach((tx) => {
      const dateKey = tx.date || 'Unknown';
      if (!groups.has(dateKey)) {
        groups.set(dateKey, { date: dateKey, incomes: [], expenses: [], incomeSum: 0, expenseSum: 0 });
      }
      const g = groups.get(dateKey);
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        g.incomes.push(tx);
        g.incomeSum += amt;
      } else {
        g.expenses.push(tx);
        g.expenseSum += amt;
      }
    });

    const sortedDays = [...groups.values()].sort((a, b) => b.date.localeCompare(a.date));

    dom.list.innerHTML = sortedDays
      .map((day) => {
        const net = day.incomeSum - day.expenseSum;
        const formattedDate = LifeDesk.I18n
          ? LifeDesk.I18n.formatFullDate(day.date, lang())
          : day.date;

        const renderPoints = (items, isIncome) => {
          if (!items.length) {
            return `<li class="ledger-empty-pt muted">${Storage.escapeHtml(
              isIncome ? t('exp_no_income_day') : t('exp_no_expense_day')
            )}</li>`;
          }
          return items
            .map(
              (item) => `
              <li class="ledger-point">
                <div class="ledger-point-main">
                  <span class="ledger-bullet ${isIncome ? 'is-income' : 'is-expense'}" aria-hidden="true">•</span>
                  <span class="ledger-point-title">${Storage.escapeHtml(item.title)}</span>
                  <span class="badge">${Storage.escapeHtml(item.category)}</span>
                </div>
                <div class="ledger-point-actions">
                  <span class="amount-cell ${isIncome ? 'text-success' : 'text-danger'}">
                    ${isIncome ? '+' : '-'}${Storage.formatCurrency(item.amount)}
                  </span>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-exp-delete="${Storage.escapeHtml(item.id)}" aria-label="Delete ${Storage.escapeHtml(item.title)}">×</button>
                </div>
              </li>
            `
            )
            .join('');
        };

        return `
          <li class="daily-ledger-card">
            <div class="daily-ledger-head">
              <div>
                <strong>${Storage.escapeHtml(formattedDate)}</strong>
                <span class="mono muted">(${Storage.escapeHtml(day.date)})</span>
              </div>
              <div class="daily-ledger-totals">
                <span class="badge badge-low mono">+${Storage.formatCurrency(day.incomeSum)}</span>
                <span class="badge badge-high mono">-${Storage.formatCurrency(day.expenseSum)}</span>
                <span class="badge mono">${Storage.escapeHtml(t('exp_day_net'))}: ${Storage.formatCurrency(net)}</span>
              </div>
            </div>
            <div class="daily-ledger-cols">
              <div class="ledger-col">
                <div class="ledger-col-title text-success">${Storage.escapeHtml(t('exp_daily_income_pts'))}</div>
                <ul class="ledger-points-list">${renderPoints(day.incomes, true)}</ul>
              </div>
              <div class="ledger-col">
                <div class="ledger-col-title text-danger">${Storage.escapeHtml(t('exp_daily_expense_pts'))}</div>
                <ul class="ledger-points-list">${renderPoints(day.expenses, false)}</ul>
              </div>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderFlatList(filtered) {
    dom.list.innerHTML = filtered
      .map((tx) => {
        const isIncome = tx.type === 'income';
        const sign = isIncome ? '+' : '-';
        const colorClass = isIncome ? 'text-success' : 'text-danger';
        return `
          <li class="list-row">
            <div class="row-main">
              <div class="row-content">
                <div class="row-title">${Storage.escapeHtml(tx.title)}</div>
                <div class="row-meta">
                  <span class="badge">${Storage.escapeHtml(tx.category)}</span>
                  <span>${Storage.escapeHtml(tx.date)}</span>
                </div>
              </div>
            </div>
            <div class="row-actions">
              <span class="amount-cell ${colorClass}">${sign}${Storage.formatCurrency(tx.amount)}</span>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-exp-delete="${Storage.escapeHtml(tx.id)}">Delete</button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderList() {
    const state = Storage.getState();
    const txs = state.expenses.transactions;
    const query = dom.filterSearch.value.trim().toLowerCase();
    const typeFilter = dom.filterType.value;
    const monthFilter = dom.filterMonth.value;

    const filtered = [...txs]
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (monthFilter && (tx.date || '').slice(0, 7) !== monthFilter) return false;
        if (query && !`${tx.title} ${tx.category} ${tx.date}`.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    if (filtered.length === 0) {
      dom.list.innerHTML = `<li class="empty-state">${Storage.escapeHtml(
        txs.length === 0 ? t('exp_empty') : t('exp_empty_filtered')
      )}</li>`;
      return;
    }

    if (ledgerViewMode === 'daily') {
      renderDailyLedger(filtered);
    } else {
      renderFlatList(filtered);
    }
  }

  function render() {
    if (!dom.list) return;
    renderSummary();
    renderList();
    renderPastMonthSummary();
    if (dom.modal && dom.modal.open) {
      openSummaryModal(activeModalMonthStr, activeModalIsAuto);
    }
  }

  LifeDesk.Expense = {
    init,
    render,
    getMonthlyTotals,
    checkFirstOfMonthSummary,
    openSummaryModal
  };
})(window.LifeDesk = window.LifeDesk || {});
