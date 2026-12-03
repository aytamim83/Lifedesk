/* ==========================================================================
   LifeDesk — Expense Tracker Module (js/expense.js)
   Income & expense tracking, currency selector (BDT, USD, EUR),
   monthly budget bar, and filterable transaction history.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;
  const dom = {};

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

    if (!dom.form) return;

    dom.date.value = Storage.todayISO();
    dom.filterMonth.value = Storage.currentMonthISO();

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

    dom.list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-exp-delete]');
      if (!btn) return;
      const id = btn.dataset.expDelete;
      const state = Storage.getState();
      const tx = state.expenses.transactions.find((t) => t.id === id);
      state.expenses.transactions = state.expenses.transactions.filter((t) => t.id !== id);
      if (tx) Storage.logActivity('Expenses', `Removed "${tx.title}"`);
      Storage.save();
      render();
      LifeDesk.toast('Transaction removed.', 'info');
    });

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
    LifeDesk.toast(`${type === 'income' ? 'Income' : 'Expense'} recorded.`, 'success');
  }

  function getMonthlyTotals(monthStr) {
    const targetMonth = monthStr || Storage.currentMonthISO();
    const txs = Storage.getState().expenses.transactions;
    let income = 0;
    let expense = 0;

    txs.forEach((t) => {
      if ((t.date || '').slice(0, 7) === targetMonth) {
        if (t.type === 'income') income += Number(t.amount) || 0;
        else expense += Number(t.amount) || 0;
      }
    });

    return { income, expense, balance: income - expense, month: targetMonth };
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

  function renderList() {
    const state = Storage.getState();
    const txs = state.expenses.transactions;
    const query = dom.filterSearch.value.trim().toLowerCase();
    const typeFilter = dom.filterType.value;
    const monthFilter = dom.filterMonth.value;

    const filtered = [...txs]
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (monthFilter && (t.date || '').slice(0, 7) !== monthFilter) return false;
        if (query && !`${t.title} ${t.category}`.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    if (filtered.length === 0) {
      dom.list.innerHTML = `<li class="empty-state">${
        txs.length === 0
          ? 'No transactions yet. Record your first income or expense!'
          : 'No transactions match this month or filter.'
      }</li>`;
      return;
    }

    dom.list.innerHTML = filtered
      .map((t) => {
        const isIncome = t.type === 'income';
        const sign = isIncome ? '+' : '-';
        const colorClass = isIncome ? 'text-success' : 'text-danger';
        return `
          <li class="list-row">
            <div class="row-main">
              <div class="row-content">
                <div class="row-title">${Storage.escapeHtml(t.title)}</div>
                <div class="row-meta">
                  <span class="badge">${Storage.escapeHtml(t.category)}</span>
                  <span>${Storage.escapeHtml(t.date)}</span>
                </div>
              </div>
            </div>
            <div class="row-actions">
              <span class="amount-cell ${colorClass}">${sign}${Storage.formatCurrency(t.amount)}</span>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-exp-delete="${Storage.escapeHtml(t.id)}">Delete</button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function render() {
    if (!dom.list) return;
    renderSummary();
    renderList();
  }

  LifeDesk.Expense = { init, render, getMonthlyTotals };
})(window.LifeDesk = window.LifeDesk || {});
