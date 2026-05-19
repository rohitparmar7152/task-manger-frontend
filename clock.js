// ══════════════════════════════════════════
//  clock.js  —  Live Clock in Navbar
// ══════════════════════════════════════════

function updateClock() {
  const now = new Date();

  // ── Format time: HH:MM:SS ──
  const hours   = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}:${seconds}`;

  // ── Format date: Mon, 22 Apr ──
  const days   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`;

  // ── Write to DOM ──
  document.getElementById('clockTime').textContent = timeStr;
  document.getElementById('clockDate').textContent = dateStr;
}

// Run immediately so there's no blank flash on load
updateClock();

// Then update every second
setInterval(updateClock, 1000);
