/* ==========================================================================
   LifeDesk — Notes Manager Module (js/notes.js)
   Create, edit, delete, search, pin notes with color tags and auto-save.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;
  const dom = {};
  let activeNoteId = null;
  let autosaveTimer = null;

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  function init() {
    dom.newBtn = document.getElementById('notes-new-btn');
    dom.emptyCreateBtn = document.getElementById('notes-empty-create-btn');
    dom.searchInput = document.getElementById('notes-search-input');
    dom.list = document.getElementById('notes-list');

    dom.editorBody = document.getElementById('notes-editor-body');
    dom.emptyEditor = document.getElementById('notes-empty-editor');
    dom.titleInput = document.getElementById('note-title-input');
    dom.contentInput = document.getElementById('note-content-input');
    dom.pinBtn = document.getElementById('note-pin-btn');
    dom.deleteBtn = document.getElementById('note-delete-btn');
    dom.autosaveStatus = document.getElementById('notes-autosave-status');
    dom.colorDots = document.querySelectorAll('[data-note-color]');
    dom.navBadge = document.getElementById('nav-badge-notes');

    if (!dom.list) return;

    dom.newBtn.addEventListener('click', createNote);
    dom.emptyCreateBtn.addEventListener('click', createNote);
    dom.searchInput.addEventListener('input', renderList);

    dom.titleInput.addEventListener('input', scheduleAutosave);
    dom.contentInput.addEventListener('input', scheduleAutosave);
    dom.titleInput.addEventListener('blur', flushAutosave);
    dom.contentInput.addEventListener('blur', flushAutosave);

    dom.pinBtn.addEventListener('click', togglePinActive);
    dom.deleteBtn.addEventListener('click', deleteActiveNote);

    dom.colorDots.forEach((dot) => {
      dot.addEventListener('click', () => setColorActive(dot.dataset.noteColor));
    });

    dom.list.addEventListener('click', (e) => {
      if (e.target.closest('[data-notes-empty-create]')) {
        createNote();
        return;
      }
      const btn = e.target.closest('[data-note-select]');
      if (!btn) return;
      flushAutosave();
      selectNote(btn.dataset.noteSelect);
    });

    render();
  }

  function createNote() {
    flushAutosave();
    const state = Storage.getState();
    const now = new Date().toISOString();
    const note = {
      id: Storage.uid('nte'),
      title: 'Untitled Note',
      content: '',
      color: 'default',
      pinned: false,
      createdAt: now,
      updatedAt: now
    };
    state.notes.unshift(note);
    Storage.logActivity('Notes', 'Created a new note');
    Storage.save();
    activeNoteId = note.id;
    render();
    dom.titleInput.focus();
    dom.titleInput.select();
  }

  function selectNote(id) {
    activeNoteId = id;
    render();
  }

  function getActiveNote() {
    const notes = Storage.getState().notes;
    if (!notes.length) return null;
    return notes.find((n) => n.id === activeNoteId) || null;
  }

  function scheduleAutosave() {
    if (!activeNoteId) return;
    dom.autosaveStatus.textContent = 'Saving...';
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      flushAutosave();
    }, 320);
  }

  function flushAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
    const note = getActiveNote();
    if (!note) return;

    const newTitle = dom.titleInput.value.trim() || 'Untitled Note';
    const newContent = dom.contentInput.value;
    if (note.title !== newTitle || note.content !== newContent) {
      note.title = newTitle;
      note.content = newContent;
      note.updatedAt = new Date().toISOString();
      Storage.save();
      renderList();
      updateBadge();
    }
    dom.autosaveStatus.textContent = 'Saved';
  }

  function togglePinActive() {
    const note = getActiveNote();
    if (!note) return;
    flushAutosave();
    note.pinned = !note.pinned;
    note.updatedAt = new Date().toISOString();
    Storage.logActivity('Notes', `${note.pinned ? 'Pinned' : 'Unpinned'} "${note.title}"`);
    Storage.save();
    render();
    LifeDesk.toast(note.pinned ? 'Note pinned to top.' : 'Note unpinned.', 'info');
  }

  function setColorActive(color) {
    const note = getActiveNote();
    if (!note) return;
    note.color = color;
    note.updatedAt = new Date().toISOString();
    Storage.save();
    render();
  }

  function deleteActiveNote() {
    const note = getActiveNote();
    if (!note) return;
    const state = Storage.getState();
    state.notes = state.notes.filter((n) => n.id !== note.id);
    Storage.logActivity('Notes', `Deleted note "${note.title}"`);
    Storage.save();
    activeNoteId = state.notes[0]?.id || null;
    render();
    LifeDesk.toast('Note deleted.', 'info');
  }

  function updateBadge() {
    if (dom.navBadge) {
      dom.navBadge.textContent = String(Storage.getState().notes.length);
    }
  }

  function renderList() {
    const notes = Storage.getState().notes;
    const query = dom.searchInput.value.trim().toLowerCase();

    const sorted = [...notes]
      .filter((n) => {
        if (!query) return true;
        return `${n.title} ${n.content}`.toLowerCase().includes(query);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      });

    if (sorted.length === 0) {
      dom.list.innerHTML =
        notes.length === 0
          ? `<div class="empty-state"><p>${Storage.escapeHtml(t('notes_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-notes-empty-create>${Storage.escapeHtml(t('notes_empty_cta'))}</button></div>`
          : `<div class="empty-state">${Storage.escapeHtml(t('notes_empty_filtered'))}</div>`;
      return;
    }

    dom.list.innerHTML = sorted
      .map((n) => {
        const isSelected = n.id === activeNoteId;
        const snippet = (n.content || '').trim() || 'Empty note...';
        const colorClass = `note-color-${n.color || 'default'}`;
        return `
          <button type="button" class="note-card-item ${colorClass} ${isSelected ? 'is-selected' : ''}" data-note-select="${Storage.escapeHtml(n.id)}">
            <div class="note-card-top">
              <span class="note-card-title">${Storage.escapeHtml(n.title || 'Untitled Note')}</span>
              ${n.pinned ? '<span class="note-pin-flag">PINNED</span>' : ''}
            </div>
            <div class="note-card-snippet">${Storage.escapeHtml(snippet)}</div>
          </button>
        `;
      })
      .join('');
  }

  function renderEditor() {
    const notes = Storage.getState().notes;
    if (!activeNoteId && notes.length > 0) {
      activeNoteId = notes[0].id;
    }
    const note = getActiveNote();

    if (!note) {
      dom.editorBody.hidden = true;
      dom.emptyEditor.hidden = false;
      dom.pinBtn.disabled = true;
      dom.deleteBtn.disabled = true;
      dom.autosaveStatus.textContent = 'No note';
      dom.colorDots.forEach((d) => d.classList.remove('is-selected'));
      return;
    }

    dom.editorBody.hidden = false;
    dom.emptyEditor.hidden = true;
    dom.pinBtn.disabled = false;
    dom.deleteBtn.disabled = false;

    if (document.activeElement !== dom.titleInput) {
      dom.titleInput.value = note.title === 'Untitled Note' && !note.content ? 'Untitled Note' : note.title;
    }
    if (document.activeElement !== dom.contentInput) {
      dom.contentInput.value = note.content || '';
    }

    dom.pinBtn.textContent = note.pinned ? 'Unpin' : 'Pin';
    dom.autosaveStatus.textContent = 'Saved';

    const activeColor = note.color || 'default';
    dom.colorDots.forEach((dot) => {
      dot.classList.toggle('is-selected', dot.dataset.noteColor === activeColor);
    });
  }

  function render() {
    if (!dom.list) return;
    updateBadge();
    renderList();
    renderEditor();
  }

  LifeDesk.Notes = { init, render, selectNote };
})(window.LifeDesk = window.LifeDesk || {});
