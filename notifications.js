// ══════════════════════════════════════════
//  notifications.js
//  Handles:
//  1. Browser push notification permission
//  2. In-app toast notifications
//  3. Notification banner
//  4. Checking all tasks every minute for:
//     - Start time reached
//     - Deadline in 15 minutes
//     - Deadline passed (overdue)
// ══════════════════════════════════════════


// ── STEP 1: Show the permission banner ─────────────────
// Ask the user to allow notifications when they log in.
// The banner is shown from auth.js after login succeeds.

function showNotifBanner() {
  const banner = document.getElementById('notifBanner');
  // Only show if permission hasn't been decided yet
  if (Notification.permission === 'default') {
    banner.style.display = 'flex';
  }
}

// "Allow" button clicked
document.getElementById('allowNotif').addEventListener('click', function () {
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      showToast('Notifications enabled!', 'You will be reminded about your tasks.', 'success');
    }
    document.getElementById('notifBanner').style.display = 'none';
  });
});

// "×" dismiss button clicked
document.getElementById('dismissNotif').addEventListener('click', function () {
  document.getElementById('notifBanner').style.display = 'none';
});


// ══════════════════════════════════════════
//  IN-APP TOAST NOTIFICATIONS
//  These appear bottom-right even if the
//  user hasn't allowed browser notifications
// ══════════════════════════════════════════

// type = 'info' | 'success' | 'warning' | 'danger'
function showToast(title, message, type = 'info') {
  const container = document.getElementById('toastContainer');

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;

  // Icon map per type
  const icons = {
    info:    'bi-info-circle',
    success: 'bi-check-circle',
    warning: 'bi-exclamation-triangle',
    danger:  'bi-x-circle'
  };

  toast.innerHTML = `
    <div class="toast-icon"><i class="bi ${icons[type] || 'bi-bell'}"></i></div>
    <div class="toast-body">
      <p class="toast-title">${title}</p>
      <p class="toast-msg">${message}</p>
    </div>
    <button class="toast-close"><i class="bi bi-x"></i></button>
  `;

  // Close button on the toast
  toast.querySelector('.toast-close').addEventListener('click', () => {
    removeToast(toast);
  });

  container.appendChild(toast);

  // Auto-remove after 6 seconds
  setTimeout(() => removeToast(toast), 6000);
}

function removeToast(toast) {
  toast.classList.add('toast-hide');           // slide-out animation
  setTimeout(() => toast.remove(), 350);       // remove from DOM after animation
}


// ══════════════════════════════════════════
//  BROWSER PUSH NOTIFICATION
//  Only fires if user allowed permission
// ══════════════════════════════════════════

function sendBrowserNotif(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body:  body,
      icon:  'https://cdn-icons-png.flaticon.com/512/3388/3388853.png',
      badge: 'https://cdn-icons-png.flaticon.com/512/3388/3388853.png'
    });
  }
}


// ══════════════════════════════════════════
//  TASK CHECKER
//  Runs every 60 seconds.
//  Checks every task and fires notifications
//  at the right moments.
// ══════════════════════════════════════════

// Track which notifications have already been sent
// so we don't spam the user every minute
const notifiedStart    = new Set();
const notifiedWarning  = new Set();
const notifiedOverdue  = new Set();

function checkTaskNotifications() {
  const now = Date.now();   // current time in milliseconds

  todos.forEach(task => {
    // Skip completed tasks — no need to notify
    if (task.done) return;

    const taskId = task.id;

    // ── CHECK 1: Start time reached ──────────────────
    if (task.startTime) {
      const startMs = new Date(task.startTime).getTime();

      // If start time has just passed (within the last 2 minutes)
      // and we haven't notified yet
      if (now >= startMs && now <= startMs + 120000 && !notifiedStart.has(taskId)) {
        notifiedStart.add(taskId);

        const msg = `"${task.text}" is starting now!`;
        showToast('Task Starting', msg, 'info');
        sendBrowserNotif('Task Starting Now', msg);
      }
    }

    // ── CHECK 2: Deadline in 15 minutes ──────────────
    if (task.deadline) {
      const deadlineMs = new Date(task.deadline).getTime();
      const fifteenMin = 15 * 60 * 1000;

      // Deadline is between 14 and 16 minutes away
      const timeLeft = deadlineMs - now;
      if (timeLeft > 0 && timeLeft <= fifteenMin && !notifiedWarning.has(taskId)) {
        notifiedWarning.add(taskId);

        const mins = Math.round(timeLeft / 60000);
        const msg  = `"${task.text}" is due in ${mins} minutes!`;
        showToast('Deadline Soon', msg, 'warning');
        sendBrowserNotif('Deadline Approaching', msg);
      }

      // ── CHECK 3: Deadline just passed (overdue) ────
      if (now > deadlineMs && !notifiedOverdue.has(taskId)) {
        notifiedOverdue.add(taskId);

        const msg = `"${task.text}" is overdue!`;
        showToast('Task Overdue', msg, 'danger');
        sendBrowserNotif('Task Overdue', msg);

        // Re-render so the overdue badge appears immediately
        render();
      }
    }
  });
}

// Run every 60 seconds
setInterval(checkTaskNotifications, 60000);

// Also run once right away (catches tasks that were overdue before page loaded)
setTimeout(checkTaskNotifications, 2000);


// ══════════════════════════════════════════
//  HELPER: is a task overdue?
//  Used by app.js render() to show red badge
// ══════════════════════════════════════════
function isOverdue(task) {
  if (!task.deadline || task.done) return false;
  return Date.now() > new Date(task.deadline).getTime();
}

// Format a datetime-local string into readable text
// e.g. "2026-04-22T14:30" → "22 Apr, 02:30 PM"
function formatDateTime(dtStr) {
  if (!dtStr) return '';
  const d      = new Date(dtStr);
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  const day    = d.getDate();
  const month  = months[d.getMonth()];
  let   hours  = d.getHours();
  const mins   = String(d.getMinutes()).padStart(2, '0');
  const ampm   = hours >= 12 ? 'PM' : 'AM';
  hours        = hours % 12 || 12;
  return `${day} ${month}, ${String(hours).padStart(2,'0')}:${mins} ${ampm}`;
}
