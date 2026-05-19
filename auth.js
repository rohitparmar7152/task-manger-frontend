// ══════════════════════════════════════════
//  auth.js  —  Login & Sign Up System
// ══════════════════════════════════════════

function openModal(id) {
  document.getElementById(id).classList.add('open');
  clearErrors();
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  clearErrors();
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function (e) {
    if (e.target === this) closeModal(this.id);
  });
});

function clearErrors() {
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.form-error').forEach(el => {
    el.textContent = '';
    el.classList.remove('visible');
  });
}

function showFieldError(id, msg) { document.getElementById(id).textContent = msg; }
function showFormError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.add('visible');
}

function getUsers()          { return JSON.parse(localStorage.getItem('users') || '[]'); }
function saveUsers(users)    { localStorage.setItem('users', JSON.stringify(users)); }
function getCurrentUser()    { return JSON.parse(localStorage.getItem('currentUser') || 'null'); }
function saveCurrentUser(u)  { localStorage.setItem('currentUser', JSON.stringify(u)); }

function updateAuthUI() {
  const user        = getCurrentUser();
  const authButtons = document.getElementById('authButtons');
  const userInfo    = document.getElementById('userInfo');
  const appWrapper  = document.getElementById('appWrapper');
  const guestWall   = document.getElementById('guestWall');

  if (user) {
    authButtons.style.display = 'none';
    userInfo.style.display    = 'flex';
    appWrapper.style.display  = 'block';
    guestWall.style.display   = 'none';
    document.getElementById('userName').textContent   = user.name;
    document.getElementById('userAvatar').textContent = user.name.charAt(0).toUpperCase();
    loadUserTodos(user.email);
    // Show notification banner after login
    if (typeof showNotifBanner === 'function') showNotifBanner();
  } else {
    authButtons.style.display = 'flex';
    userInfo.style.display    = 'none';
    appWrapper.style.display  = 'none';
    guestWall.style.display   = 'block';
  }
}

function loadUserTodos(email) {
  const saved = localStorage.getItem('todos_' + email);
  todos = saved ? JSON.parse(saved) : [];
  render();
}

function save() {
  const user = getCurrentUser();
  if (!user) return;
  localStorage.setItem('todos_' + user.email, JSON.stringify(todos));
}

function isValidEmail(email)       { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function isValidPassword(password) { return password.length >= 6; }

// ── SIGN UP ──────────────────────────────
document.getElementById('signupBtn').addEventListener('click', function () {
  clearErrors();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  let hasError   = false;

  if (!name)                    { showFieldError('signupNameErr', 'Name is required.');                  hasError = true; }
  if (!email)                   { showFieldError('signupEmailErr', 'Email is required.');                hasError = true; }
  else if (!isValidEmail(email)){ showFieldError('signupEmailErr', 'Enter a valid email address.');      hasError = true; }
  if (!password)                { showFieldError('signupPassErr', 'Password is required.');              hasError = true; }
  else if (!isValidPassword(password)){ showFieldError('signupPassErr', 'Min. 6 characters.');          hasError = true; }
  if (hasError) return;

  const users  = getUsers();
  if (users.find(u => u.email === email)) {
    showFormError('signupError', 'An account with this email already exists.');
    return;
  }

  const newUser = { name, email, password };
  users.push(newUser);
  saveUsers(users);
  saveCurrentUser(newUser);
  closeModal('signupModal');
  updateAuthUI();
});

// ── LOGIN ─────────────────────────────────
document.getElementById('loginBtn').addEventListener('click', function () {
  clearErrors();
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  let hasError   = false;

  if (!email)                    { showFieldError('loginEmailErr', 'Email is required.');            hasError = true; }
  else if (!isValidEmail(email)) { showFieldError('loginEmailErr', 'Enter a valid email address.');  hasError = true; }
  if (!password)                 { showFieldError('loginPassErr',  'Password is required.');         hasError = true; }
  if (hasError) return;

  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) { showFormError('loginError', 'Incorrect email or password.'); return; }

  saveCurrentUser(user);
  closeModal('loginModal');
  updateAuthUI();
});

// ── LOGOUT ───────────────────────────────
document.getElementById('logoutBtn').addEventListener('click', function () {
  localStorage.removeItem('currentUser');
  todos = [];
  updateAuthUI();
});

// ── SHOW/HIDE PASSWORD ───────────────────
document.querySelectorAll('.toggle-pass').forEach(btn => {
  btn.addEventListener('click', function () {
    const input = document.getElementById(this.getAttribute('data-target'));
    const icon  = this.querySelector('i');
    if (input.type === 'password') { input.type = 'text';     icon.className = 'bi bi-eye-slash'; }
    else                           { input.type = 'password'; icon.className = 'bi bi-eye'; }
  });
});

// ── PASSWORD STRENGTH ────────────────────
document.getElementById('signupPassword').addEventListener('input', function () {
  const val = this.value;
  const bar = document.getElementById('strengthBar');
  const lbl = document.getElementById('strengthLabel');
  if (!val.length) { bar.style.width = '0%'; lbl.textContent = ''; return; }
  let score = 0;
  if (val.length >= 6)                         score++;
  if (val.length >= 10)                        score++;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
  if (/[0-9]/.test(val))                       score++;
  if (/[^A-Za-z0-9]/.test(val))               score++;
  const levels = [
    { pct:'20%', color:'#e24b4a', text:'Too weak' },
    { pct:'40%', color:'#ef9f27', text:'Weak' },
    { pct:'65%', color:'#c8f265', text:'Good' },
    { pct:'85%', color:'#5dcaa5', text:'Strong' },
    { pct:'100%',color:'#1d9e75', text:'Very strong' },
  ];
  const level          = levels[Math.min(score, 4)];
  bar.style.width      = level.pct;
  bar.style.background = level.color;
  lbl.textContent      = level.text;
  lbl.style.color      = level.color;
});

// ── MODAL BUTTONS ────────────────────────
document.getElementById('openLogin').addEventListener('click',    () => openModal('loginModal'));
document.getElementById('openSignup').addEventListener('click',   () => openModal('signupModal'));
document.getElementById('closeLogin').addEventListener('click',   () => closeModal('loginModal'));
document.getElementById('closeSignup').addEventListener('click',  () => closeModal('signupModal'));
document.getElementById('switchToSignup').addEventListener('click',() => { closeModal('loginModal');  openModal('signupModal'); });
document.getElementById('switchToLogin').addEventListener('click', () => { closeModal('signupModal'); openModal('loginModal');  });
document.getElementById('guestLogin').addEventListener('click',   () => openModal('loginModal'));
document.getElementById('guestSignup').addEventListener('click',  () => openModal('signupModal'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal('loginModal'); closeModal('signupModal'); }
});

updateAuthUI();
