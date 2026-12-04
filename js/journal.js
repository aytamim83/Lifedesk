/* ==========================================================================
   LifeDesk — Daily Journal Module (js/journal.js)
   Daily reflections with date, mood selector, search, and localStorage save.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;
  const dom = {};

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  const MOOD_EMOJI = {
    Happy: '😊',
    Productive: '⚡',
    Neutral: '😐',
    Tired: '😴',
    Stressed: '😓'
  };

  function init() {
    dom.form = document.getElementById('journal-form');
    dom.formTitle = document.getElementById('journal-form-title');
    dom.editId = document.getElementById('journal-edit-id');
    dom.date = document.getElementById('journal-date');
    dom.title = document.getElementById('journal-title');
    dom.content = document.getElementById('journal-content');
    dom.submitBtn = document.getElementById('journal-submit-btn');
    dom.cancelBtn = document.getElementById('journal-cancel-btn');

    dom.searchInput = document.getElementById('journal-search-input');
    dom.moodFilter = document.getElementById('journal-mood-filter');
    dom.entriesList = document.getElementById('journal-entries-list');

    if (!dom.form) return;

    dom.date.value = Storage.todayISO();

    dom.form.addEventListener('submit', handleSubmit);
    dom.cancelBtn.addEventListener('click', resetForm);
    dom.searchInput.addEventListener('input', render);
    dom.moodFilter.addEventListener('change', render);

    dom.entriesList.addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-action="journal"]')) {
        dom.content.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.content.focus();
        return;
      }
      const editBtn = e.target.closest('[data-journal-edit]');
      if (editBtn) {
        startEdit(editBtn.dataset.journalEdit);
        return;
      }

      const delBtn = e.target.closest('[data-journal-delete]');
      if (delBtn) {
        const id = delBtn.dataset.journalDelete;
        const state = Storage.getState();
        state.journal = state.journal.filter((entry) => entry.id !== id);
        if (dom.editId.value === id) resetForm();
        Storage.logActivity('Journal', 'Deleted a journal entry');
        Storage.save();
        render();
        LifeDesk.toast('Journal entry deleted.', 'info');
      }
    });

    render();
  }

  function selectedMood() {
    const checked = dom.form.querySelector('input[name="journal-mood"]:checked');
    return checked ? checked.value : 'Productive';
  }

  function setMood(mood) {
    const radio = dom.form.querySelector(`input[name="journal-mood"][value="${CSS.escape(mood)}"]`);
    if (radio) radio.checked = true;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const date = dom.date.value || Storage.todayISO();
    const title = dom.title.value.trim();
    const mood = selectedMood();
    const content = dom.content.value.trim();

    if (!content) {
      LifeDesk.toast('Write a reflection before saving.', 'warning');
      return;
    }

    const state = Storage.getState();
    const editId = dom.editId.value;
    const now = new Date().toISOString();

    if (editId) {
      const entry = state.journal.find((j) => j.id === editId);
      if (entry) {
        entry.date = date;
        entry.title = title;
        entry.mood = mood;
        entry.content = content;
        entry.updatedAt = now;
        Storage.logActivity('Journal', `Updated entry (${date} · ${mood})`);
        LifeDesk.toast('Journal entry updated.', 'success');
      }
    } else {
      state.journal.unshift({
        id: Storage.uid('jrn'),
        date,
        title,
        mood,
        content,
        createdAt: now,
        updatedAt: now
      });
      Storage.logActivity('Journal', `Logged ${mood} reflection for ${date}`);
      LifeDesk.toast('Journal entry saved.', 'success');
    }

    Storage.save();
    resetForm();
    render();
  }

  function startEdit(id) {
    const entry = Storage.getState().journal.find((j) => j.id === id);
    if (!entry) return;
    dom.editId.value = entry.id;
    dom.date.value = entry.date || Storage.todayISO();
    dom.title.value = entry.title || '';
    setMood(entry.mood || 'Neutral');
    dom.content.value = entry.content || '';
    dom.formTitle.textContent = 'Edit Journal Entry';
    dom.submitBtn.textContent = 'Update Entry';
    dom.cancelBtn.hidden = false;
    dom.content.focus();
  }

  function resetForm() {
    dom.form.reset();
    dom.editId.value = '';
    dom.date.value = Storage.todayISO();
    setMood('Productive');
    dom.formTitle.textContent = 'New Journal Entry';
    dom.submitBtn.textContent = 'Save Entry';
    dom.cancelBtn.hidden = true;
  }

  function render() {
    if (!dom.entriesList) return;
    const entries = Storage.getState().journal;
    const query = dom.searchInput.value.trim().toLowerCase();
    const moodFilter = dom.moodFilter.value;

    const filtered = [...entries]
      .filter((entry) => {
        if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
        if (query) {
          const hay = `${entry.title || ''} ${entry.content || ''} ${entry.date || ''}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''));

    if (filtered.length === 0) {
      dom.entriesList.innerHTML =
        entries.length === 0
          ? `<div class="empty-state"><p>${Storage.escapeHtml(t('journal_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-empty-action="journal">${Storage.escapeHtml(t('journal_empty_cta'))}</button></div>`
          : `<div class="empty-state">${Storage.escapeHtml(t('journal_empty_filtered'))}</div>`;
      return;
    }

    dom.entriesList.innerHTML = filtered
      .map((entry) => {
        const emoji = MOOD_EMOJI[entry.mood] || '📝';
        const heading = entry.title ? Storage.escapeHtml(entry.title) : `Reflection — ${Storage.escapeHtml(entry.date)}`;
        return `
          <article class="journal-card">
            <div class="journal-card-head">
              <div>
                <strong>${heading}</strong>
                <div class="row-meta">
                  <span class="mono">${Storage.escapeHtml(entry.date)}</span>
                  <span class="badge">${emoji} ${Storage.escapeHtml(entry.mood)}</span>
                </div>
              </div>
              <div class="row-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-journal-edit="${Storage.escapeHtml(entry.id)}">Edit</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-journal-delete="${Storage.escapeHtml(entry.id)}">Delete</button>
              </div>
            </div>
            <p class="journal-card-body">${Storage.escapeHtml(entry.content)}</p>
          </article>
        `;
      })
      .join('');
  }

  LifeDesk.Journal = { init, render };
})(window.LifeDesk = window.LifeDesk || {});
