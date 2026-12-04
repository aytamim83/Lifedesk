/* ==========================================================================
   LifeDesk — Shopping List Module (js/shopping.js)
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;
  const dom = {};

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  function init() {
    dom.form = document.getElementById('shopping-form');
    dom.name = document.getElementById('shop-item-name');
    dom.qty = document.getElementById('shop-item-qty');
    dom.price = document.getElementById('shop-item-price');
    dom.category = document.getElementById('shop-item-category');

    dom.totalEst = document.getElementById('shop-total-estimated');
    dom.itemsCount = document.getElementById('shop-items-count');
    dom.purchasedCost = document.getElementById('shop-purchased-cost');
    dom.purchasedCount = document.getElementById('shop-purchased-count');
    dom.remainingCost = document.getElementById('shop-remaining-cost');
    dom.remainingCount = document.getElementById('shop-remaining-count');

    dom.filterSearch = document.getElementById('shop-filter-search');
    dom.filterStatus = document.getElementById('shop-filter-status');
    dom.list = document.getElementById('shopping-list');
    dom.archiveBtn = document.getElementById('shopping-archive-btn');
    dom.historyList = document.getElementById('shopping-history-list');
    dom.clearHistoryBtn = document.getElementById('shop-clear-history-btn');
    dom.navBadge = document.getElementById('nav-badge-shopping');

    if (!dom.form) return;

    dom.form.addEventListener('submit', handleAdd);
    dom.filterSearch.addEventListener('input', renderList);
    dom.filterStatus.addEventListener('change', renderList);
    dom.archiveBtn.addEventListener('click', archivePurchased);
    dom.clearHistoryBtn.addEventListener('click', clearHistory);

    dom.list.addEventListener('change', (e) => {
      const cb = e.target.closest('.shop-toggle-cb');
      if (!cb) return;
      const item = Storage.getState().shopping.items.find((i) => i.id === cb.dataset.id);
      if (!item) return;
      item.purchased = cb.checked;
      Storage.logActivity('Shopping', `${item.purchased ? 'Purchased' : 'Unchecked'} "${item.name}"`);
      Storage.save();
      render();
    });

    dom.list.addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-action="shopping"]')) {
        dom.name.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.name.focus();
        return;
      }
      const del = e.target.closest('[data-shop-delete]');
      if (!del) return;
      const state = Storage.getState();
      const target = state.shopping.items.find((i) => i.id === del.dataset.shopDelete);
      state.shopping.items = state.shopping.items.filter((i) => i.id !== del.dataset.shopDelete);
      if (target) Storage.logActivity('Shopping', `Removed "${target.name}"`);
      Storage.save();
      render();
      LifeDesk.toast('Item removed.', 'info');
    });

    dom.historyList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-history-delete]');
      if (!del) return;
      const state = Storage.getState();
      state.shopping.history = state.shopping.history.filter((h) => h.id !== del.dataset.historyDelete);
      Storage.save();
      renderHistory();
      LifeDesk.toast('History record removed.', 'info');
    });

    render();
  }

  function handleAdd(e) {
    e.preventDefault();
    const name = dom.name.value.trim();
    const qty = parseFloat(dom.qty.value);
    const estPrice = Math.max(0, parseFloat(dom.price.value) || 0);
    const category = dom.category.value || 'Groceries';

    if (!name || !Number.isFinite(qty) || qty <= 0) {
      LifeDesk.toast('Enter an item name and valid quantity.', 'warning');
      return;
    }

    const state = Storage.getState();
    state.shopping.items.unshift({
      id: Storage.uid('shp'),
      name,
      quantity: qty,
      estimatedPrice: estPrice,
      category,
      purchased: false,
      createdAt: new Date().toISOString()
    });

    Storage.logActivity('Shopping', `Added "${name}" (×${qty})`);
    Storage.save();

    dom.name.value = '';
    dom.qty.value = '1';
    dom.price.value = '0';
    render();
    LifeDesk.toast('Item added to shopping list.', 'success');
  }

  function archivePurchased() {
    const state = Storage.getState();
    const purchased = state.shopping.items.filter((i) => i.purchased);
    if (purchased.length === 0) {
      LifeDesk.toast('Mark items as purchased before archiving.', 'info');
      return;
    }

    const totalCost = purchased.reduce(
      (sum, i) => sum + (Number(i.quantity) || 1) * (Number(i.estimatedPrice) || 0),
      0
    );

    state.shopping.history.unshift({
      id: Storage.uid('shh'),
      date: Storage.todayISO(),
      archivedAt: new Date().toISOString(),
      itemCount: purchased.length,
      totalCost,
      items: purchased.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        estimatedPrice: i.estimatedPrice
      }))
    });

    state.shopping.items = state.shopping.items.filter((i) => !i.purchased);
    Storage.logActivity(
      'Shopping',
      `Archived ${purchased.length} purchased item(s) (${Storage.formatCurrency(totalCost)})`
    );
    Storage.save();
    render();
    LifeDesk.toast('Purchased items saved to history.', 'success');
  }

  function clearHistory() {
    const state = Storage.getState();
    if (!state.shopping.history.length) return;
    state.shopping.history = [];
    Storage.save();
    renderHistory();
    LifeDesk.toast('Shopping history cleared.', 'info');
  }

  function renderSummary() {
    const items = Storage.getState().shopping.items;
    let totalEst = 0;
    let purchasedSum = 0;
    let purchasedCount = 0;

    items.forEach((i) => {
      const lineTotal = (Number(i.quantity) || 0) * (Number(i.estimatedPrice) || 0);
      totalEst += lineTotal;
      if (i.purchased) {
        purchasedSum += lineTotal;
        purchasedCount += 1;
      }
    });

    const remainingSum = totalEst - purchasedSum;
    const remainingCount = items.length - purchasedCount;

    dom.totalEst.textContent = Storage.formatCurrency(totalEst);
    dom.itemsCount.textContent = `${items.length} item(s) in list`;
    dom.purchasedCost.textContent = Storage.formatCurrency(purchasedSum);
    dom.purchasedCount.textContent = `${purchasedCount} purchased`;
    dom.remainingCost.textContent = Storage.formatCurrency(remainingSum);
    dom.remainingCount.textContent = `${remainingCount} left to buy`;
    if (dom.navBadge) dom.navBadge.textContent = String(remainingCount);
  }

  function renderList() {
    const items = Storage.getState().shopping.items;
    const query = dom.filterSearch.value.trim().toLowerCase();
    const status = dom.filterStatus.value;

    const filtered = [...items]
      .filter((i) => {
        if (status === 'pending' && i.purchased) return false;
        if (status === 'purchased' && !i.purchased) return false;
        if (query && !`${i.name} ${i.category}`.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => Number(a.purchased) - Number(b.purchased));

    if (filtered.length === 0) {
      dom.list.innerHTML =
        items.length === 0
          ? `<li class="empty-state"><p>${Storage.escapeHtml(t('shopping_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-empty-action="shopping">${Storage.escapeHtml(t('shopping_empty_cta'))}</button></li>`
          : `<li class="empty-state">${Storage.escapeHtml(t('shopping_empty_filtered'))}</li>`;
      return;
    }

    dom.list.innerHTML = filtered
      .map((i) => {
        const lineTotal = (Number(i.quantity) || 0) * (Number(i.estimatedPrice) || 0);
        return `
          <li class="list-row ${i.purchased ? 'is-completed' : ''}">
            <div class="row-main">
              <input type="checkbox" class="row-checkbox shop-toggle-cb" data-id="${Storage.escapeHtml(i.id)}" ${i.purchased ? 'checked' : ''} aria-label="Mark ${Storage.escapeHtml(i.name)} as purchased" />
              <div class="row-content">
                <div class="row-title">${Storage.escapeHtml(i.name)}</div>
                <div class="row-meta">
                  <span class="badge">${Storage.escapeHtml(i.category)}</span>
                  <span class="mono">Qty: ${i.quantity} × ${Storage.formatCurrency(i.estimatedPrice)}</span>
                </div>
              </div>
            </div>
            <div class="row-actions">
              <span class="amount-cell">${Storage.formatCurrency(lineTotal)}</span>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-shop-delete="${Storage.escapeHtml(i.id)}">Delete</button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderHistory() {
    const history = Storage.getState().shopping.history;
    if (!history.length) {
      dom.historyList.innerHTML =
        '<li class="muted">No archived shopping trips yet. Mark items purchased and click "Archive Purchased".</li>';
      return;
    }

    dom.historyList.innerHTML = history
      .map((h) => {
        const names = (h.items || []).map((it) => `${it.name} (×${it.quantity})`).join(', ');
        return `
          <li class="history-item">
            <div>
              <strong>${Storage.escapeHtml(h.date)}</strong>
              <span class="badge">${h.itemCount} item(s)</span>
              <div class="muted">${Storage.escapeHtml(names)}</div>
            </div>
            <div class="row-actions">
              <span class="amount-cell text-success">${Storage.formatCurrency(h.totalCost)}</span>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-history-delete="${Storage.escapeHtml(h.id)}">Remove</button>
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
    renderHistory();
  }

  LifeDesk.Shopping = { init, render };
})(window.LifeDesk = window.LifeDesk || {});
