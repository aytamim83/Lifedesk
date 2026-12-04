/* ==========================================================================
   LifeDesk — Task Manager Module (js/tasks.js)
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;

  const dom = {};

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  function init() {
    dom.form = document.getElementById('task-form');
    dom.formTitle = document.getElementById('task-form-title');
    dom.editId = document.getElementById('task-edit-id');
    dom.title = document.getElementById('task-title');
    dom.priority = document.getElementById('task-priority');
    dom.category = document.getElementById('task-category');
    dom.deadline = document.getElementById('task-deadline');
    dom.submitBtn = document.getElementById('task-submit-btn');
    dom.cancelBtn = document.getElementById('task-cancel-edit-btn');
    dom.clearCompletedBtn = document.getElementById('tasks-clear-completed-btn');

    dom.filterSearch = document.getElementById('task-filter-search');
    dom.filterStatus = document.getElementById('task-filter-status');
    dom.filterPriority = document.getElementById('task-filter-priority');

    dom.list = document.getElementById('tasks-list');
    dom.progressText = document.getElementById('tasks-progress-text');
    dom.progressFill = document.getElementById('tasks-progress-fill');
    dom.progressTrack = document.getElementById('tasks-progress-track');
    dom.navBadge = document.getElementById('nav-badge-tasks');

    if (!dom.form) return;

    dom.form.addEventListener('submit', handleSubmit);
    dom.cancelBtn.addEventListener('click', resetForm);
    dom.clearCompletedBtn.addEventListener('click', handleClearCompleted);

    dom.filterSearch.addEventListener('input', render);
    dom.filterStatus.addEventListener('change', render);
    dom.filterPriority.addEventListener('change', render);

    dom.list.addEventListener('click', handleListClick);
    dom.list.addEventListener('change', handleListChange);

    render();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const title = dom.title.value.trim();
    if (!title) {
      LifeDesk.toast('Please enter a task title.', 'warning');
      return;
    }

    const state = Storage.getState();
    const editId = dom.editId.value;
    const priority = dom.priority.value || 'Medium';
    const category = dom.category.value.trim() || 'General';
    const deadline = dom.deadline.value || '';

    if (editId) {
      const task = state.tasks.find((t) => t.id === editId);
      if (task) {
        task.title = title;
        task.priority = priority;
        task.category = category;
        task.deadline = deadline;
        task.updatedAt = new Date().toISOString();
        Storage.logActivity('Tasks', `Updated task "${title}"`);
        LifeDesk.toast('Task updated.', 'success');
      }
    } else {
      state.tasks.unshift({
        id: Storage.uid('tsk'),
        title,
        priority,
        category,
        deadline,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      Storage.logActivity('Tasks', `Added task "${title}"`);
      LifeDesk.toast('Task added.', 'success');
    }

    Storage.save();
    resetForm();
    render();
  }

  function resetForm() {
    dom.form.reset();
    dom.editId.value = '';
    dom.priority.value = 'Medium';
    dom.category.value = 'General';
    dom.formTitle.textContent = 'Add New Task';
    dom.submitBtn.textContent = 'Add Task';
    dom.cancelBtn.hidden = true;
  }

  function startEdit(id) {
    const task = Storage.getState().tasks.find((t) => t.id === id);
    if (!task) return;
    dom.editId.value = task.id;
    dom.title.value = task.title;
    dom.priority.value = task.priority;
    dom.category.value = task.category || 'General';
    dom.deadline.value = task.deadline || '';
    dom.formTitle.textContent = 'Edit Task';
    dom.submitBtn.textContent = 'Save Changes';
    dom.cancelBtn.hidden = false;
    dom.title.focus();
  }

  function handleListChange(e) {
    const checkbox = e.target.closest('.task-toggle-cb');
    if (!checkbox) return;
    const id = checkbox.dataset.id;
    const task = Storage.getState().tasks.find((t) => t.id === id);
    if (!task) return;

    task.completed = checkbox.checked;
    task.updatedAt = new Date().toISOString();
    Storage.logActivity('Tasks', `${task.completed ? 'Completed' : 'Reopened'} "${task.title}"`);
    Storage.save();
    render();
  }

  function handleListClick(e) {
    const emptyAction = e.target.closest('[data-empty-action="task"]');
    if (emptyAction) {
      dom.title.scrollIntoView({ behavior: 'smooth', block: 'center' });
      dom.title.focus();
      return;
    }

    const editBtn = e.target.closest('[data-task-edit]');
    if (editBtn) {
      startEdit(editBtn.dataset.taskEdit);
      return;
    }

    const delBtn = e.target.closest('[data-task-delete]');
    if (delBtn) {
      const id = delBtn.dataset.taskDelete;
      const state = Storage.getState();
      const target = state.tasks.find((t) => t.id === id);
      state.tasks = state.tasks.filter((t) => t.id !== id);
      if (dom.editId.value === id) resetForm();
      if (target) Storage.logActivity('Tasks', `Deleted task "${target.title}"`);
      Storage.save();
      render();
      LifeDesk.toast('Task deleted.', 'info');
    }
  }

  function handleClearCompleted() {
    const state = Storage.getState();
    const completedCount = state.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      LifeDesk.toast('No completed tasks to clear.', 'info');
      return;
    }
    state.tasks = state.tasks.filter((t) => !t.completed);
    Storage.logActivity('Tasks', `Cleared ${completedCount} completed task(s)`);
    Storage.save();
    render();
    LifeDesk.toast(`Cleared ${completedCount} completed task(s).`, 'success');
  }

  function render() {
    if (!dom.list) return;
    const tasks = Storage.getState().tasks;
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

    dom.progressText.textContent = `${pct}% (${completed} / ${total} completed)`;
    dom.progressFill.style.width = `${pct}%`;
    dom.progressTrack.setAttribute('aria-valuenow', String(pct));
    dom.progressFill.classList.toggle('is-success', pct === 100 && total > 0);
    if (dom.navBadge) dom.navBadge.textContent = String(pending);

    const query = dom.filterSearch.value.trim().toLowerCase();
    const statusFilter = dom.filterStatus.value;
    const priorityFilter = dom.filterPriority.value;
    const today = Storage.todayISO();

    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    const filtered = tasks
      .filter((t) => {
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (query) {
          const hay = `${t.title} ${t.category}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9);
      });

    if (filtered.length === 0) {
      dom.list.innerHTML =
        total === 0
          ? `<li class="empty-state"><p>${Storage.escapeHtml(t('task_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-empty-action="task">${Storage.escapeHtml(t('task_empty_cta'))}</button></li>`
          : `<li class="empty-state">${Storage.escapeHtml(t('task_empty_filtered'))}</li>`;
      return;
    }

    dom.list.innerHTML = filtered
      .map((t) => {
        const priClass =
          t.priority === 'High' ? 'badge-high' : t.priority === 'Medium' ? 'badge-medium' : 'badge-low';
        const isOverdue = Boolean(t.deadline && !t.completed && t.deadline < today);
        const deadlineBadge = t.deadline
          ? `<span class="badge ${isOverdue ? 'badge-overdue' : ''}">${isOverdue ? 'Overdue · ' : 'Due '}${Storage.escapeHtml(t.deadline)}</span>`
          : '';

        return `
          <li class="list-row ${t.completed ? 'is-completed' : ''}">
            <div class="row-main">
              <input type="checkbox" class="row-checkbox task-toggle-cb" data-id="${Storage.escapeHtml(t.id)}" ${t.completed ? 'checked' : ''} aria-label="Mark ${Storage.escapeHtml(t.title)} as completed" />
              <div class="row-content">
                <div class="row-title">${Storage.escapeHtml(t.title)}</div>
                <div class="row-meta">
                  <span class="badge ${priClass}">${Storage.escapeHtml(t.priority)}</span>
                  <span class="badge">${Storage.escapeHtml(t.category || 'General')}</span>
                  ${deadlineBadge}
                </div>
              </div>
            </div>
            <div class="row-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-task-edit="${Storage.escapeHtml(t.id)}">Edit</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-task-delete="${Storage.escapeHtml(t.id)}">Delete</button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  LifeDesk.Tasks = { init, render };
})(window.LifeDesk = window.LifeDesk || {});
