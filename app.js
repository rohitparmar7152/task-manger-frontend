// ══════════════════════════════════════════
//  app.js — Core Todo Logic
// ══════════════════════════════════════════

let todos  = [];
let filter = 'all';
let editId = null;

// save() is overridden in auth.js (stores per-user)
function save() {
  const user = getCurrentUser ? getCurrentUser() : null;
  if (!user) return;
  localStorage.setItem('todos_' + user.email, JSON.stringify(todos));
}

// ── ADD TASK ──────────────────────────────
function addTodo() {
  const input    = document.getElementById('todoInput');
  const text     = input.value.trim();
  if (!text) return;

  const priority  = document.getElementById('prioritySelect').value;
  const startTime = document.getElementById('taskStart').value;     // NEW
  const deadline  = document.getElementById('taskDeadline').value;  // NEW

  todos.unshift({
    id:        Date.now(),
    text,
    done:      false,
    priority,
    startTime: startTime || null,   // "2026-04-22T14:30" or null
    deadline:  deadline  || null,
    notified:  false
  });

  // Clear inputs
  input.value = '';
  document.getElementById('taskStart').value    = '';
  document.getElementById('taskDeadline').value = '';

  save();
  render();
}

// ── TOGGLE DONE ───────────────────────────
function toggleDone(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; save(); render(); }
}

// ── DELETE ────────────────────────────────
function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

// ── SAVE EDIT ─────────────────────────────
function saveEdit() {
  const input = document.getElementById('editInput');
  const todo  = todos.find(t => t.id === editId);
  if (todo && input && input.value.trim()) todo.text = input.value.trim();
  editId = null;
  save();
  render();
}

// ── RENDER ────────────────────────────────
function render() {
  const list     = document.getElementById('todoList');
  const emptyMsg = document.getElementById('emptyState');
  if (!list) return;

  const now = Date.now();

  const visible = todos.filter(t => {
    if (filter === 'active')  return !t.done;
    if (filter === 'done')    return  t.done;
    if (filter === 'high')    return  t.priority === 'high';
    if (filter === 'overdue') return  isOverdue(t);   // NEW filter
    return true;
  });

  list.innerHTML = '';

  visible.forEach(t => {
    const div    = document.createElement('div');
    const pClass = t.priority === 'high' ? 'p-high' : t.priority === 'mid' ? 'p-mid' : 'p-low';
    const overdue = isOverdue(t);

    div.className = 'todo-item'
      + (t.done    ? ' done'    : '')
      + (overdue   ? ' overdue' : '');

    if (editId === t.id) {
      div.innerHTML = `
        <div class="priority-dot ${pClass}"></div>
        <input class="edit-input" id="editInput"
          value="${t.text.replace(/"/g,'&quot;')}" maxlength="120"/>
        <div class="todo-actions">
          <button class="btn-icon" id="saveEdit" title="Save"><i class="bi bi-check-lg"></i></button>
          <button class="btn-icon" id="cancelEdit" title="Cancel"><i class="bi bi-x-lg"></i></button>
        </div>`;
    } else {

      // ── Build time badges ────────────────────────
      let timeBadges = '';

      if (t.startTime) {
        timeBadges += `
          <span class="time-badge start-badge">
            <i class="bi bi-play-circle"></i> ${formatDateTime(t.startTime)}
          </span>`;
      }

      if (t.deadline) {
        const badgeClass = overdue ? 'deadline-badge overdue-badge' : 'deadline-badge';
        const icon       = overdue ? 'bi-exclamation-circle' : 'bi-alarm';
        timeBadges += `
          <span class="time-badge ${badgeClass}">
            <i class="bi ${icon}"></i> ${formatDateTime(t.deadline)}
          </span>`;
      }

      // ── Countdown label ──────────────────────────
      let countdown = '';
      if (t.deadline && !t.done) {
        const diff = new Date(t.deadline).getTime() - now;
        if (diff > 0) {
          countdown = `<span class="countdown">${formatCountdown(diff)}</span>`;
        } else {
          countdown = `<span class="countdown overdue-text">Overdue</span>`;
        }
      }

      div.innerHTML = `
        <div class="todo-check" data-id="${t.id}"></div>
        <div class="priority-dot ${pClass}"></div>
        <div class="todo-content">
          <span class="todo-text">${t.text}</span>
          <div class="time-badges">${timeBadges}${countdown}</div>
        </div>
        <div class="todo-actions">
          <button class="btn-icon" data-edit="${t.id}" title="Edit"><i class="bi bi-pencil"></i></button>
          <button class="btn-icon del" data-del="${t.id}" title="Delete"><i class="bi bi-trash3"></i></button>
        </div>`;
    }

    list.appendChild(div);
  });

  // ── Stats ───────────────────────────────
  const total   = todos.length;
  const done    = todos.filter(t => t.done).length;
  const overdue = todos.filter(t => isOverdue(t)).length;

  document.getElementById('statTotal').textContent   = total;
  document.getElementById('statDone').textContent    = done;
  document.getElementById('statLeft').textContent    = total - done;
  document.getElementById('statOverdue').textContent = overdue;
  document.getElementById('progressBar').style.width =
    total ? Math.round(done / total * 100) + '%' : '0%';

  emptyMsg.style.display = visible.length === 0 ? 'block' : 'none';

  if (editId) {
    const ei = document.getElementById('editInput');
    if (ei) { ei.focus(); ei.setSelectionRange(ei.value.length, ei.value.length); }
  }
}

// ── FORMAT COUNTDOWN ──────────────────────
// Converts milliseconds into "2h 30m" or "45m" etc.
function formatCountdown(ms) {
  const totalMins  = Math.floor(ms / 60000);
  const totalHours = Math.floor(totalMins / 60);
  const totalDays  = Math.floor(totalHours / 24);

  if (totalDays > 0) {
    const hrs = totalHours % 24;
    return `${totalDays}d ${hrs}h left`;
  }
  if (totalHours > 0) {
    const mins = totalMins % 60;
    return `${totalHours}h ${mins}m left`;
  }
  return `${totalMins}m left`;
}

// ── EVENT LISTENERS ───────────────────────
document.getElementById('addBtn').addEventListener('click', addTodo);
document.getElementById('todoInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

document.getElementById('todoList').addEventListener('click', function (e) {
  const check  = e.target.closest('[data-id]');
  const del    = e.target.closest('[data-del]');
  const edit   = e.target.closest('[data-edit]');
  const save_  = e.target.closest('#saveEdit');
  const cancel = e.target.closest('#cancelEdit');
  if (check)  toggleDone(+check.dataset.id);
  if (del)    deleteTodo(+del.dataset.del);
  if (edit)   { editId = +edit.dataset.edit; render(); }
  if (save_)  saveEdit();
  if (cancel) { editId = null; render(); }
});

document.getElementById('clearDone').addEventListener('click', function () {
  todos = todos.filter(t => !t.done);
  save();
  render();
});

// Re-render every 60 seconds to refresh countdowns
setInterval(render, 60000);
