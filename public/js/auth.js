// Load analytics (Plausible — privacy-friendly, no cookies)
if (!document.querySelector('script[src*="analytics.js"]')) {
  const _a = document.createElement('script');
  _a.src = '/js/analytics.js';
  _a.defer = true;
  document.head.appendChild(_a);
}

const AUTH_TOKEN_KEY = 'hl_token';
const AUTH_USER_KEY = 'hl_user';

function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function getUser() {
  const raw = localStorage.getItem(AUTH_USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setAuth(token, user) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

function isLoggedIn() {
  return !!getToken();
}

function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = '/login';
    return false;
  }
  return true;
}

function requireAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    window.location.href = '/dashboard';
    return false;
  }
  return true;
}

async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    clearAuth();
    window.location.href = '/login';
    return null;
  }

  return res;
}

function logout() {
  clearAuth();
  window.location.href = '/login';
}

// HTML escape to prevent XSS when inserting user data
function esc(str) {
  if (str == null) return '';
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

function renderNav() {
  const user = getUser();
  const nav = document.getElementById('nav');
  if (!nav) return;

  if (!user) {
    nav.innerHTML = `
      <a href="/">Home</a>
      <a href="/login">Login</a>
      <a href="/signup">Sign Up</a>`;
    return;
  }

  let links = `
    <a href="/dashboard">Dashboard</a>
    <a href="/compose">Compose</a>
    <a href="/contacts">Contacts</a>
    <a href="/orders">Orders</a>
    <a href="/scheduled">Scheduled</a>
    <a href="/subscriptions">Subscription</a>
    <a href="/profile">Profile</a>`;

  if (user.role === 'admin') {
    links += `<a href="/admin">Admin</a>`;
  }

  links += `<a href="#" onclick="logout(); return false;">Logout</a>`;
  nav.innerHTML = links;
}
