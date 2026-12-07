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
  let splitPeople = [];
  let splitSummaryText = '';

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
    dom.dailyLimitInput = document.getElementById('expense-daily-limit');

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

    dom.debtForm = document.getElementById('debt-form');
    dom.debtEditId = document.getElementById('debt-edit-id');
    dom.debtType = document.getElementById('debt-type');
    dom.debtPerson = document.getElementById('debt-person');
    dom.debtAmount = document.getElementById('debt-amount');
    dom.debtDate = document.getElementById('debt-date');
    dom.debtDueDate = document.getElementById('debt-due-date');
    dom.debtNote = document.getElementById('debt-note');
    dom.debtSubmit = document.getElementById('debt-submit');
    dom.debtCancelEdit = document.getElementById('debt-cancel-edit');
    dom.debtList = document.getElementById('debt-list');
    dom.debtTotalLent = document.getElementById('debt-total-lent');
    dom.debtTotalBorrowed = document.getElementById('debt-total-borrowed');

    dom.billForm = document.getElementById('bill-form');
    dom.billEditId = document.getElementById('bill-edit-id');
    dom.billTitle = document.getElementById('bill-title');
    dom.billAmount = document.getElementById('bill-amount');
    dom.billDueDay = document.getElementById('bill-due-day');
    dom.billSubmit = document.getElementById('bill-submit');
    dom.billCancelEdit = document.getElementById('bill-cancel-edit');
    dom.billList = document.getElementById('bill-list');
    dom.billPaidSummary = document.getElementById('bill-paid-summary');
    dom.billTotalAmount = document.getElementById('bill-total-amount');

    // 1st-of-Month / Full Summary Modal
    dom.modal = document.getElementById('monthly-summary-dialog');
    dom.modalBadge = document.getElementById('monthly-summary-badge');
    dom.modalTitle = document.getElementById('monthly-summary-title');
    dom.modalBody = document.getElementById('monthly-summary-body');
    dom.modalCopyBtn = document.getElementById('monthly-summary-copy-btn');
    dom.modalDismissBtn = document.getElementById('monthly-summary-dismiss-btn');
    dom.modalCloseBtn = document.getElementById('monthly-summary-close-btn');

    initSplitBill();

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

    if (dom.dailyLimitInput) {
      dom.dailyLimitInput.addEventListener('change', () => {
        const rawValue = dom.dailyLimitInput.value.trim();
        const state = Storage.getState();
        if (!rawValue) {
          state.settings.dailySpendingLimit = null;
        } else {
          const value = Number(rawValue);
          if (!Number.isFinite(value) || value < 0) {
            LifeDesk.toast(t('safe_spend_invalid_limit'), 'warning');
            dom.dailyLimitInput.value = state.settings.dailySpendingLimit ?? '';
            return;
          }
          state.settings.dailySpendingLimit = value;
        }
        Storage.save();
        render();
        LifeDesk.toast(t('safe_spend_limit_saved'), 'success');
      });
    }

    dom.form.addEventListener('submit', handleAddTransaction);
    dom.filterSearch.addEventListener('input', renderList);
    dom.filterType.addEventListener('change', renderList);
    dom.filterMonth.addEventListener('change', render);
    dom.debtDate.value = Storage.todayISO();
    dom.debtForm.addEventListener('submit', handleDebtSubmit);
    dom.debtCancelEdit.addEventListener('click', resetDebtForm);
    dom.billForm.addEventListener('submit', handleBillSubmit);
    dom.billCancelEdit.addEventListener('click', resetBillForm);

    [dom.debtList, dom.billList].forEach((list) => {
      list.addEventListener('click', handleFinanceAction);
    });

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
      const addFirst = e.target.closest('[data-expense-empty-add]');
      if (addFirst) {
        dom.title.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.title.focus();
        return;
      }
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

  function initSplitBill() {
    dom.splitTotal = document.getElementById('split-total');
    dom.splitExtra = document.getElementById('split-extra');
    dom.splitCount = document.getElementById('split-count');
    dom.splitParticipants = document.getElementById('split-participants');
    dom.splitAddPerson = document.getElementById('split-add-person');
    dom.splitPaidBy = document.getElementById('split-paid-by');
    dom.splitSelf = document.getElementById('split-self');
    dom.splitError = document.getElementById('split-bill-error');
    dom.splitResult = document.getElementById('split-result');
    dom.splitCopy = document.getElementById('split-copy-summary');
    dom.splitLogShare = document.getElementById('split-log-share');
    if (!dom.splitParticipants) return;

    splitPeople = [
      { name: t('split_person_default').replace('{n}', '1'), share: '' },
      { name: t('split_person_default').replace('{n}', '2'), share: '' }
    ];
    renderSplitParticipantRows();

    [dom.splitTotal, dom.splitExtra].forEach((input) => {
      input.addEventListener('input', renderSplitBill);
    });
    dom.splitCount.addEventListener('change', () => {
      resizeSplitPeople(Number(dom.splitCount.value));
      renderSplitParticipantRows();
      renderSplitBill();
    });
    dom.splitAddPerson.addEventListener('click', () => {
      if (splitPeople.length >= 30) return;
      splitPeople.push({ name: t('split_person_default').replace('{n}', String(splitPeople.length + 1)), share: '' });
      dom.splitCount.value = String(splitPeople.length);
      renderSplitParticipantRows();
      renderSplitBill();
    });
    dom.splitParticipants.addEventListener('input', (event) => {
      const row = event.target.closest('[data-split-person]');
      if (!row) return;
      const index = Number(row.dataset.splitPerson);
      if (event.target.matches('[data-split-name]')) {
        splitPeople[index].name = event.target.value;
        updateSplitSelectors();
      } else if (event.target.matches('[data-split-share]')) {
        splitPeople[index].share = event.target.value;
      }
      renderSplitBill();
    });
    dom.splitParticipants.addEventListener('click', (event) => {
      const removeButton = event.target.closest('[data-split-remove]');
      if (!removeButton || splitPeople.length <= 1) return;
      splitPeople.splice(Number(removeButton.dataset.splitRemove), 1);
      dom.splitCount.value = String(splitPeople.length);
      renderSplitParticipantRows();
      renderSplitBill();
    });
    [dom.splitPaidBy, dom.splitSelf].forEach((select) => {
      select.addEventListener('change', renderSplitBill);
    });
    dom.splitCopy.addEventListener('click', () => {
      if (!splitSummaryText) {
        LifeDesk.toast(t('split_invalid_total'), 'warning');
        return;
      }
      if (LifeDesk.TextSecurity && typeof LifeDesk.TextSecurity.copyText === 'function') {
        LifeDesk.TextSecurity.copyText(splitSummaryText, t('split_copied'));
      }
    });
    dom.splitLogShare.addEventListener('click', logSplitShare);
  }

  function resizeSplitPeople(requestedCount) {
    const count = Number.isFinite(requestedCount)
      ? Math.min(30, Math.max(1, Math.floor(requestedCount)))
      : splitPeople.length;
    while (splitPeople.length < count) {
      splitPeople.push({
        name: t('split_person_default').replace('{n}', String(splitPeople.length + 1)),
        share: ''
      });
    }
    splitPeople.length = count;
    dom.splitCount.value = String(count);
  }

  function renderSplitParticipantRows() {
    dom.splitParticipants.innerHTML = splitPeople.map((person, index) => `
      <div class="split-person-row" data-split-person="${index}">
        <input type="text" maxlength="60" data-split-name value="${Storage.escapeHtml(person.name)}" aria-label="${Storage.escapeHtml(t('split_person_name'))} ${index + 1}" />
        <input type="number" min="0" step="any" data-split-share value="${Storage.escapeHtml(person.share)}" placeholder="${Storage.escapeHtml(t('split_share_auto'))}" aria-label="${Storage.escapeHtml(t('split_custom_share'))} ${index + 1}" />
        <button type="button" class="btn btn-ghost btn-sm" data-split-remove="${index}" aria-label="${Storage.escapeHtml(t('split_remove_person'))}" ${splitPeople.length === 1 ? 'disabled' : ''}>×</button>
      </div>
    `).join('');
    updateSplitSelectors();
  }

  function updateSplitSelectors() {
    [dom.splitPaidBy, dom.splitSelf].forEach((select) => {
      const previous = select.value;
      select.innerHTML = splitPeople.map((person, index) =>
        `<option value="${index}">${Storage.escapeHtml(person.name.trim() || t('split_person_default').replace('{n}', String(index + 1)))}</option>`
      ).join('');
      select.value = splitPeople[Number(previous)] ? previous : '0';
    });
  }

  function renderSplitBill() {
    if (!dom.splitResult || !dom.splitTotal) return;
    splitSummaryText = '';
    dom.splitError.textContent = '';
    const baseTotal = Number(dom.splitTotal.value);
    const extra = Number(dom.splitExtra.value) || 0;
    if (!Number.isFinite(baseTotal) || baseTotal <= 0 || !Number.isFinite(extra) || extra < 0) {
      dom.splitError.textContent = t('split_enter_total');
      dom.splitResult.innerHTML = '';
      return;
    }

    const totalCents = Math.round((baseTotal + extra) * 100);
    const customShares = splitPeople.map((person) => {
      if (!person.share.trim()) return null;
      const amount = Number(person.share);
      return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : NaN;
    });
    if (customShares.some((amount) => Number.isNaN(amount))) {
      dom.splitError.textContent = t('split_invalid_share');
      dom.splitResult.innerHTML = '';
      return;
    }
    const customTotal = customShares.reduce((sum, amount) => sum + (amount === null ? 0 : amount), 0);
    const equalIndexes = customShares.reduce((indexes, amount, index) => {
      if (amount === null) indexes.push(index);
      return indexes;
    }, []);
    const remaining = totalCents - customTotal;
    if (remaining < 0 || (!equalIndexes.length && remaining !== 0)) {
      dom.splitError.textContent = t('split_shares_must_match');
      dom.splitResult.innerHTML = '';
      return;
    }

    const shares = customShares.map((amount) => amount === null ? 0 : amount);
    if (equalIndexes.length) {
      const baseShare = Math.floor(remaining / equalIndexes.length);
      let centsLeft = remaining - (baseShare * equalIndexes.length);
      equalIndexes.forEach((index) => {
        shares[index] = baseShare + (centsLeft > 0 ? 1 : 0);
        centsLeft -= centsLeft > 0 ? 1 : 0;
      });
    }
    const paidByIndex = Number(dom.splitPaidBy.value) || 0;
    const selfIndex = Number(dom.splitSelf.value) || 0;
    const payerName = splitPeople[paidByIndex].name.trim() || t('split_person_default').replace('{n}', String(paidByIndex + 1));
    const lines = splitPeople.map((person, index) => {
      const name = person.name.trim() || t('split_person_default').replace('{n}', String(index + 1));
      const balance = (index === paidByIndex ? totalCents : 0) - shares[index];
      return { index, name, share: shares[index], balance };
    });
    const settlements = lines.filter((line) => line.balance < 0).map((line) =>
      `${line.name} ${t('split_owes')} ${payerName} ${Storage.formatCurrency(Math.abs(line.balance) / 100)}`
    );
    const settlementText = settlements.length ? settlements.join('\n') : t('split_settled');
    splitSummaryText = [
      t('split_summary_title'),
      `${t('split_total_label')}: ${Storage.formatCurrency(totalCents / 100)}`,
      ...lines.map((line) => `${line.name}: ${Storage.formatCurrency(line.share / 100)}`),
      `${t('split_paid_by')}: ${payerName}`,
      ...settlements
    ].join('\n');
    dom.splitResult.innerHTML = `
      <div class="split-total-result">
        <span>${Storage.escapeHtml(t('split_total_with_extra'))}</span>
        <strong class="mono">${Storage.formatCurrency(totalCents / 100)}</strong>
      </div>
      <ul class="split-share-list">
        ${lines.map((line) => `
          <li><span>${Storage.escapeHtml(line.name)}</span><strong class="mono">${Storage.formatCurrency(line.share / 100)}</strong></li>
        `).join('')}
      </ul>
      <div class="split-settlement">
        <strong>${Storage.escapeHtml(t('split_who_owes'))}</strong>
        <p>${Storage.escapeHtml(settlementText).replace(/\n/g, '<br>')}</p>
      </div>
      <p class="muted">${Storage.escapeHtml(t('split_my_share_label'))}: ${Storage.formatCurrency(shares[selfIndex] / 100)}</p>
    `;
  }

  function logSplitShare() {
    if (!splitSummaryText) {
      LifeDesk.toast(t('split_invalid_total'), 'warning');
      return;
    }
    const calculation = getSplitShares();
    if (!calculation) return;
    const selfIndex = Number(dom.splitSelf.value) || 0;
    const amount = calculation[selfIndex] / 100;
    if (amount <= 0) {
      LifeDesk.toast(t('split_zero_share'), 'warning');
      return;
    }
    const name = splitPeople[selfIndex].name.trim() || t('split_person_default').replace('{n}', String(selfIndex + 1));
    const state = Storage.getState();
    state.expenses.transactions.unshift({
      id: Storage.uid('exp'),
      type: 'expense',
      title: `${t('split_expense_title')} — ${name}`,
      amount,
      category: 'Other',
      date: Storage.todayISO(),
      createdAt: new Date().toISOString()
    });
    Storage.logActivity('Expenses', `Logged split bill share for ${name} (${Storage.formatCurrency(amount)})`);
    Storage.save();
    render();
    LifeDesk.toast(t('split_share_logged'), 'success');
  }

  function getSplitShares() {
    const baseTotal = Number(dom.splitTotal.value);
    const extra = Number(dom.splitExtra.value) || 0;
    if (!Number.isFinite(baseTotal) || baseTotal <= 0) return null;
    const totalCents = Math.round((baseTotal + extra) * 100);
    const shares = splitPeople.map((person) => person.share.trim() ? Math.round(Number(person.share) * 100) : null);
    const customTotal = shares.reduce((sum, amount) => sum + (amount === null ? 0 : amount), 0);
    const equalIndexes = shares.reduce((indexes, amount, index) => {
      if (amount === null) indexes.push(index);
      return indexes;
    }, []);
    const remaining = totalCents - customTotal;
    if (remaining < 0 || (!equalIndexes.length && remaining !== 0)) return null;
    const equal = Math.floor(remaining / Math.max(1, equalIndexes.length));
    let remainder = remaining - (equal * equalIndexes.length);
    return shares.map((amount) => amount === null ? 0 : amount).map((amount, index) => {
      if (!equalIndexes.includes(index)) return amount;
      const splitAmount = equal + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
      return splitAmount;
    });
  }

  function handleDebtSubmit(e) {
    e.preventDefault();
    const person = dom.debtPerson.value.trim();
    const amount = Number(dom.debtAmount.value);
    const date = dom.debtDate.value;
    if (!person || !Number.isFinite(amount) || amount <= 0 || !date) {
      LifeDesk.toast(t('finance_invalid_amount'), 'warning');
      return;
    }

    const state = Storage.getState();
    const existing = state.expenses.debts.find((entry) => entry.id === dom.debtEditId.value);
    const values = {
      type: dom.debtType.value === 'borrowed' ? 'borrowed' : 'lent',
      person,
      amount,
      date,
      dueDate: dom.debtDueDate.value,
      note: dom.debtNote.value.trim()
    };
    if (existing) {
      Object.assign(existing, values);
    } else {
      state.expenses.debts.unshift({
        id: Storage.uid('debt'),
        ...values,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
    }
    Storage.logActivity('Expenses', `${existing ? 'Updated' : 'Added'} ${values.type} entry for ${person}`);
    Storage.save();
    resetDebtForm();
    render();
    LifeDesk.toast(t('debt_saved'), 'success');
  }

  function resetDebtForm() {
    dom.debtForm.reset();
    dom.debtEditId.value = '';
    dom.debtDate.value = Storage.todayISO();
    dom.debtSubmit.textContent = t('debt_add');
    dom.debtCancelEdit.hidden = true;
  }

  function handleBillSubmit(e) {
    e.preventDefault();
    const title = dom.billTitle.value.trim();
    const amount = Number(dom.billAmount.value);
    const dueDay = Number(dom.billDueDay.value);
    if (!title || !Number.isFinite(amount) || amount < 0) {
      LifeDesk.toast(t('finance_invalid_amount'), 'warning');
      return;
    }
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      LifeDesk.toast(t('bill_invalid_due_day'), 'warning');
      return;
    }

    const state = Storage.getState();
    const existing = state.expenses.bills.find((bill) => bill.id === dom.billEditId.value);
    if (existing) {
      Object.assign(existing, { title, amount, dueDay });
    } else {
      state.expenses.bills.unshift({
        id: Storage.uid('bill'),
        title,
        amount,
        dueDay,
        paidMonths: [],
        createdAt: new Date().toISOString()
      });
    }
    Storage.logActivity('Expenses', `${existing ? 'Updated' : 'Added'} monthly bill: ${title}`);
    Storage.save();
    resetBillForm();
    render();
    LifeDesk.toast(t('bill_saved'), 'success');
  }

  function resetBillForm() {
    dom.billForm.reset();
    dom.billEditId.value = '';
    dom.billSubmit.textContent = t('bill_add');
    dom.billCancelEdit.hidden = true;
  }

  function handleFinanceAction(e) {
    const button = e.target.closest('[data-finance-action]');
    if (!button) return;
    const action = button.dataset.financeAction;
    const id = button.dataset.id;
    const state = Storage.getState();

    if (button.dataset.kind === 'debt') {
      if (action === 'add') {
        dom.debtPerson.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.debtPerson.focus();
        return;
      }
      const entry = state.expenses.debts.find((item) => item.id === id);
      if (!entry) return;
      if (action === 'toggle') {
        entry.status = entry.status === 'settled' ? 'pending' : 'settled';
        Storage.logActivity('Expenses', `Updated debt status for ${entry.person}`);
        Storage.save();
        render();
        LifeDesk.toast(t('debt_status_updated'), 'success');
      } else if (action === 'edit') {
        dom.debtEditId.value = entry.id;
        dom.debtType.value = entry.type === 'borrowed' ? 'borrowed' : 'lent';
        dom.debtPerson.value = entry.person || '';
        dom.debtAmount.value = Number(entry.amount) || '';
        dom.debtDate.value = entry.date || Storage.todayISO();
        dom.debtDueDate.value = entry.dueDate || '';
        dom.debtNote.value = entry.note || '';
        dom.debtSubmit.textContent = t('debt_save');
        dom.debtCancelEdit.hidden = false;
        dom.debtPerson.focus();
      } else if (action === 'delete') {
        state.expenses.debts = state.expenses.debts.filter((item) => item.id !== id);
        Storage.logActivity('Expenses', `Removed debt entry for ${entry.person}`);
        Storage.save();
        if (dom.debtEditId.value === id) resetDebtForm();
        render();
        LifeDesk.toast(t('debt_deleted'), 'info');
      }
      return;
    }

    if (action === 'add') {
      dom.billTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
      dom.billTitle.focus();
      return;
    }

    const bill = state.expenses.bills.find((item) => item.id === id);
    if (!bill) return;
    if (action === 'toggle') {
      if (!Array.isArray(bill.paidMonths)) bill.paidMonths = [];
      const month = Storage.currentMonthISO();
      bill.paidMonths = bill.paidMonths.includes(month)
        ? bill.paidMonths.filter((paidMonth) => paidMonth !== month)
        : [...bill.paidMonths, month];
      Storage.logActivity('Expenses', `Updated monthly bill status: ${bill.title}`);
      Storage.save();
      render();
      LifeDesk.toast(t('bill_status_updated'), 'success');
    } else if (action === 'edit') {
      dom.billEditId.value = bill.id;
      dom.billTitle.value = bill.title || '';
      dom.billAmount.value = Number(bill.amount) || 0;
      dom.billDueDay.value = Number(bill.dueDay) || 1;
      dom.billSubmit.textContent = t('bill_save');
      dom.billCancelEdit.hidden = false;
      dom.billTitle.focus();
    } else if (action === 'delete') {
      state.expenses.bills = state.expenses.bills.filter((item) => item.id !== id);
      Storage.logActivity('Expenses', `Removed monthly bill: ${bill.title}`);
      Storage.save();
      if (dom.billEditId.value === id) resetBillForm();
      render();
      LifeDesk.toast(t('bill_deleted'), 'info');
    }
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

  function getSafeSpendSnapshot() {
      const state = Storage.getState();
      const today = Storage.todayISO();
      const currentMonth = today.slice(0, 7);
      const monthlyBudget = Number(state.settings.monthlyBudget) || 0;
      const spentBeforeToday = state.expenses.transactions.reduce((total, transaction) => {
        if (
          transaction.type !== 'income' &&
          (transaction.date || '').slice(0, 7) === currentMonth &&
          transaction.date < today
        ) {
          return total + (Number(transaction.amount) || 0);
        }
        return total;
      }, 0);
      const monthLength = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
      const daysRemaining = Math.max(1, monthLength - Number(today.slice(8, 10)) + 1);
      const storedLimit = state.settings.dailySpendingLimit;
      const manualLimit = typeof storedLimit === 'number' && Number.isFinite(storedLimit) && storedLimit >= 0;
      const target = manualLimit
        ? storedLimit
        : Math.max(0, monthlyBudget - spentBeforeToday) / daysRemaining;
      const spent = state.expenses.transactions.reduce((total, transaction) => {
        if (transaction.type !== 'income' && transaction.date === today) {
          return total + (Number(transaction.amount) || 0);
        }
        return total;
      }, 0);
      return { target, spent, manualLimit };
  }

  function renderSafeSpend() {
      const { target, spent, manualLimit } = getSafeSpendSnapshot();
      const state = Storage.getState();
      const remaining = Math.max(0, target - spent);
      const ratio = target > 0 ? spent / target : (spent > 0 ? 1 : 0);
      const status = spent > target ? 'danger' : (ratio >= 0.8 ? 'warning' : 'success');
      const statusText = t(`safe_spend_status_${status}`);
      const helperText = t(`safe_spend_helper_${status}`);
      const limitText = `${Storage.formatCurrency(spent, state.settings.currency)} ${t('safe_spend_of')} ${Storage.formatCurrency(target, state.settings.currency)}${manualLimit ? '' : ` · ${t('safe_spend_auto')}`}`;
      const progress = Math.min(100, Math.round(ratio * 100));

      ['dash-safe-spend', 'exp-safe-spend'].forEach((idPrefix) => {
        const value = document.getElementById(`${idPrefix}-value`);
        const limit = document.getElementById(`${idPrefix}-limit`);
        const helper = document.getElementById(`${idPrefix}-helper`);
        const badge = document.getElementById(`${idPrefix}-status`);
        const track = document.getElementById(`${idPrefix}-track`);
        const fill = document.getElementById(`${idPrefix}-fill`);
        if (!value || !limit || !helper || !badge || !track || !fill) return;
        value.textContent = Storage.formatCurrency(remaining, state.settings.currency);
        limit.textContent = limitText;
        helper.textContent = helperText;
        badge.textContent = statusText;
        badge.classList.remove('is-success', 'is-warning', 'is-danger');
        badge.classList.add(`is-${status}`);
        fill.classList.remove('is-success', 'is-warning', 'is-danger');
        fill.classList.add(`is-${status}`);
        fill.style.width = `${progress}%`;
        track.setAttribute('aria-valuenow', String(progress));
        track.setAttribute('aria-valuetext', `${progress}%`);
      });

      if (dom.dailyLimitInput && document.activeElement !== dom.dailyLimitInput) {
        dom.dailyLimitInput.value = manualLimit ? String(target) : '';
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
              <button type="button" class="btn btn-danger-ghost btn-sm" data-exp-delete="${Storage.escapeHtml(tx.id)}">${Storage.escapeHtml(t('common_delete'))}</button>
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
      dom.list.innerHTML =
        txs.length === 0
          ? `<li class="empty-state"><p>${Storage.escapeHtml(t('exp_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-expense-empty-add>${Storage.escapeHtml(t('expense_empty_cta'))}</button></li>`
          : `<li class="empty-state">${Storage.escapeHtml(t('exp_empty_filtered'))}</li>`;
      return;
    }

    if (ledgerViewMode === 'daily') {
      renderDailyLedger(filtered);
    } else {
      renderFlatList(filtered);
    }
  }

  function renderFinanceExtras() {
    const state = Storage.getState();
    const debts = state.expenses.debts;
    const bills = state.expenses.bills;
    const currency = state.settings.currency;
    const currentMonth = Storage.currentMonthISO();
    dom.debtSubmit.textContent = dom.debtEditId.value ? t('debt_save') : t('debt_add');
    dom.billSubmit.textContent = dom.billEditId.value ? t('bill_save') : t('bill_add');

    const pendingTotals = debts.reduce(
      (totals, entry) => {
        if (entry.status !== 'settled') {
          if (entry.type === 'borrowed') totals.borrowed += Number(entry.amount) || 0;
          else totals.lent += Number(entry.amount) || 0;
        }
        return totals;
      },
      { lent: 0, borrowed: 0 }
    );
    dom.debtTotalLent.textContent = Storage.formatCurrency(pendingTotals.lent, currency);
    dom.debtTotalBorrowed.textContent = Storage.formatCurrency(pendingTotals.borrowed, currency);

    const paidCount = bills.filter(
      (bill) => Array.isArray(bill.paidMonths) && bill.paidMonths.includes(currentMonth)
    ).length;
    dom.billPaidSummary.textContent = `${paidCount} / ${bills.length - paidCount}`;
    dom.billTotalAmount.textContent = Storage.formatCurrency(
      bills.reduce((total, bill) => total + (Number(bill.amount) || 0), 0),
      currency
    );

    dom.debtList.innerHTML = debts.length
      ? debts
          .map((entry) => {
            const settled = entry.status === 'settled';
            const typeLabel = entry.type === 'borrowed' ? t('debt_borrowed') : t('debt_lent');
            const statusLabel = settled ? t('debt_settled') : t('debt_pending');
            const dateLabel = LifeDesk.I18n
              ? LifeDesk.I18n.formatFullDate(entry.date, lang())
              : entry.date;
            const dueLabel = entry.dueDate
              ? `${Storage.escapeHtml(t('debt_due_date'))}: ${Storage.escapeHtml(
                  LifeDesk.I18n ? LifeDesk.I18n.formatFullDate(entry.dueDate, lang()) : entry.dueDate
                )}`
              : '';
            const noteLabel = entry.note
              ? `<span>${Storage.escapeHtml(entry.note)}</span>`
              : '';
            return `
              <li class="list-row finance-entry-row">
                <div class="row-main">
                  <div class="row-content">
                    <div class="row-title">${Storage.escapeHtml(entry.person || '')}</div>
                    <div class="row-meta">
                      <span class="badge">${Storage.escapeHtml(typeLabel)}</span>
                      <span class="badge ${settled ? 'badge-low' : 'badge-high'}">${Storage.escapeHtml(statusLabel)}</span>
                      <span>${Storage.escapeHtml(dateLabel || '')}</span>
                      ${dueLabel ? `<span>${dueLabel}</span>` : ''}
                      ${noteLabel}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <strong class="amount-cell">${Storage.formatCurrency(entry.amount, currency)}</strong>
                  <button type="button" class="btn btn-secondary btn-sm" data-finance-action="toggle" data-kind="debt" data-id="${Storage.escapeHtml(entry.id)}">${Storage.escapeHtml(settled ? t('debt_mark_pending') : t('debt_mark_settled'))}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-finance-action="edit" data-kind="debt" data-id="${Storage.escapeHtml(entry.id)}">${Storage.escapeHtml(t('common_edit'))}</button>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-finance-action="delete" data-kind="debt" data-id="${Storage.escapeHtml(entry.id)}">${Storage.escapeHtml(t('common_delete'))}</button>
                </div>
              </li>
            `;
          })
          .join('')
      : `<li class="empty-state"><p>${Storage.escapeHtml(t('debt_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-finance-action="add" data-kind="debt">${Storage.escapeHtml(t('debt_empty_cta'))}</button></li>`;

    dom.billList.innerHTML = bills.length
      ? [...bills]
          .sort((a, b) => (Number(a.dueDay) || 1) - (Number(b.dueDay) || 1))
          .map((bill) => {
            const paid = Array.isArray(bill.paidMonths) && bill.paidMonths.includes(currentMonth);
            return `
              <li class="list-row finance-entry-row">
                <div class="row-main">
                  <div class="row-content">
                    <div class="row-title">${Storage.escapeHtml(bill.title || '')}</div>
                    <div class="row-meta">
                      <span class="badge ${paid ? 'badge-low' : 'badge-high'}">${Storage.escapeHtml(paid ? t('bill_paid') : t('bill_pending'))}</span>
                      <span>${Storage.escapeHtml(t('bill_due'))} ${Storage.escapeHtml(bill.dueDay)}</span>
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <strong class="amount-cell">${Storage.formatCurrency(bill.amount, currency)}</strong>
                  <button type="button" class="btn btn-secondary btn-sm" data-finance-action="toggle" data-kind="bill" data-id="${Storage.escapeHtml(bill.id)}">${Storage.escapeHtml(paid ? t('bill_mark_unpaid') : t('bill_mark_paid'))}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-finance-action="edit" data-kind="bill" data-id="${Storage.escapeHtml(bill.id)}">${Storage.escapeHtml(t('common_edit'))}</button>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-finance-action="delete" data-kind="bill" data-id="${Storage.escapeHtml(bill.id)}">${Storage.escapeHtml(t('common_delete'))}</button>
                </div>
              </li>
            `;
          })
          .join('')
      : `<li class="empty-state"><p>${Storage.escapeHtml(t('bill_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-finance-action="add" data-kind="bill">${Storage.escapeHtml(t('bill_empty_cta'))}</button></li>`;
  }

  function render() {
    if (!dom.list) return;
    renderSummary();
    renderSafeSpend();
    renderSplitBill();
    renderList();
    renderPastMonthSummary();
    renderFinanceExtras();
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
