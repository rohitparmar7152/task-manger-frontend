// ══════════════════════════════════════════
//  timer.js  —  Live Countdown Timers
//
//  Shows two live ticking timers on each task:
//  1. Time until task STARTS  (green)
//  2. Time until task ENDS    (amber/red)


function msToCountdown(ms) {
  if (ms <= 0) return null;

  const totalSeconds = Math.floor(ms / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (days > 0)    return `${days}d ${hh}h ${mm}m ${ss}s`;
  if (hours > 0)   return `${hh}h ${mm}m ${ss}s`;
  if (minutes > 0) return `${mm}m ${ss}s`;
  return `${ss}s`;
}


// ══════════════════════════════════════════
//  INJECT TIMER BLOCKS INTO EVERY TASK ITEM
//
//  Called once after render() builds the list.
//  Finds each .todo-item, reads its task data,
//  and appends a .task-timer-block div.
// ══════════════════════════════════════════

function injectTimers() {
  // Remove any old timer blocks first (prevents duplicates after re-render)
  document.querySelectorAll('.task-timer-block').forEach(el => el.remove());

  document.querySelectorAll('.todo-item').forEach(item => {

    // Get task ID from the checkbox data-id attribute
    const checkbox = item.querySelector('[data-id]');
    if (!checkbox) return;

    const taskId = +checkbox.dataset.id;
    const task   = todos.find(t => t.id === taskId);
    if (!task) return;

    // Skip completed tasks
    if (task.done) return;

    // Skip tasks with no times set
    if (!task.startTime && !task.deadline) return;

    // ── Build timer block HTML ──────────────
    let timerHTML = '<div class="task-timer-block">';

    // ── START countdown ──
    if (task.startTime) {
      const startMs = new Date(task.startTime).getTime() - Date.now();

      if (startMs > 0) {
        timerHTML += `
          <div class="timer-row">
            <span class="timer-label">
              <i class="bi bi-play-circle-fill"></i> Starts in
            </span>
            <span class="timer-value timer-normal" data-start="${task.startTime}">
              ${msToCountdown(startMs)}
            </span>
          </div>`;
      } else {
        timerHTML += `
          <div class="timer-row">
            <span class="timer-label">
              <i class="bi bi-play-circle-fill"></i> Started
            </span>
            <span class="timer-value timer-started">
              <i class="bi bi-check2"></i> In progress
            </span>
          </div>`;
      }
    }

    // ── DEADLINE countdown ──
    if (task.deadline) {
      const deadlineMs = new Date(task.deadline).getTime() - Date.now();

      if (deadlineMs > 0) {
        const hours = deadlineMs / (1000 * 60 * 60);
        const urgency = hours <= 1  ? 'timer-critical'
                      : hours <= 6  ? 'timer-urgent'
                      : hours <= 24 ? 'timer-warning'
                      :               'timer-normal';

        timerHTML += `
          <div class="timer-row">
            <span class="timer-label">
              <i class="bi bi-alarm-fill"></i> Ends in
            </span>
            <span class="timer-value ${urgency}" data-deadline="${task.deadline}">
              ${msToCountdown(deadlineMs)}
            </span>
          </div>`;
      } else {
        timerHTML += `
          <div class="timer-row">
            <span class="timer-label">
              <i class="bi bi-alarm-fill"></i> Deadline
            </span>
            <span class="timer-value timer-overdue">
              <i class="bi bi-exclamation-circle-fill"></i> Overdue
            </span>
          </div>`;
      }
    }

    timerHTML += '</div>';

    // Append inside .todo-content
    const content = item.querySelector('.todo-content');
    if (content) content.insertAdjacentHTML('beforeend', timerHTML);
  });
}


// ══════════════════════════════════════════
//  TICK — runs every second
//
//  Updates ONLY timer text values in the DOM.
//  Does NOT rebuild the full list.
//  This prevents any flicker or performance issues.
// ══════════════════════════════════════════

function tickTimers() {
  const now = Date.now();

  // ── Tick START timers ──
  document.querySelectorAll('[data-start]').forEach(el => {
    const ms = new Date(el.getAttribute('data-start')).getTime() - now;

    if (ms <= 0) {
      // Just started — swap to "In progress"
      const row = el.closest('.timer-row');
      if (row) {
        row.innerHTML = `
          <span class="timer-label">
            <i class="bi bi-play-circle-fill"></i> Started
          </span>
          <span class="timer-value timer-started">
            <i class="bi bi-check2"></i> In progress
          </span>`;
      }
    } else {
      el.textContent = msToCountdown(ms);
    }
  });

  // ── Tick DEADLINE timers ──
  document.querySelectorAll('[data-deadline]').forEach(el => {
    const ms    = new Date(el.getAttribute('data-deadline')).getTime() - now;
    const hours = ms / (1000 * 60 * 60);

    if (ms <= 0) {
      // Just became overdue
      const row = el.closest('.timer-row');
      if (row) {
        row.innerHTML = `
          <span class="timer-label">
            <i class="bi bi-alarm-fill"></i> Deadline
          </span>
          <span class="timer-value timer-overdue">
            <i class="bi bi-exclamation-circle-fill"></i> Overdue
          </span>`;
        // Mark the parent task item overdue
        const taskItem = row.closest('.todo-item');
        if (taskItem) taskItem.classList.add('overdue');
      }
    } else {
      // Update text + colour based on urgency
      el.textContent = msToCountdown(ms);
      el.className   = 'timer-value '
        + (hours <= 1  ? 'timer-critical'
         : hours <= 6  ? 'timer-urgent'
         : hours <= 24 ? 'timer-warning'
         :               'timer-normal');
    }
  });
}


// ══════════════════════════════════════════
//  HOOK INTO render()
//
//  Wraps the original render() so injectTimers()
//  runs automatically every time the task list
//  is rebuilt — no changes needed in app.js.
// ══════════════════════════════════════════

window.addEventListener('load', function () {
  const originalRender = window.render;

  window.render = function () {
    originalRender();   // build the list first
    injectTimers();     // then attach timers
  };

  // Run once immediately on first load
  injectTimers();

  // Tick every second
  setInterval(tickTimers, 1000);
});
