/* ============================================================
   auth.js — User registration, login, logout
   ============================================================ */

const SESSION_KEY = 'inkwell_user';

const AVATAR_COLORS = [
  '#4a5e4a', '#c0583a', '#5a4e7a', '#2a6a7a', '#7a5a2a'
];

function getSessionUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSessionUser(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * Attempt to log in with username + password.
 * Returns the user object on success, null on failure.
 */
function login(username, password) {
  const users = getUsers();
  const match = users.find(u => u.username === username && u.password === password);
  if (!match) return null;
  const user = {
    id: match.id,
    username: match.username,
    initials: match.initials,
    color: match.color
  };
  setSessionUser(user);
  return user;
}

/**
 * Register a new user.
 * Returns the new user object on success, null if username is taken.
 */
function register(username, password) {
  const users = getUsers();
  if (users.find(u => u.username === username)) return null;

  const randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const newUser = {
    id: Date.now().toString(),
    username,
    password,
    initials: username.slice(0, 2).toUpperCase(),
    color: randomColor
  };
  saveUser(newUser);

  const sessionUser = {
    id: newUser.id,
    username: newUser.username,
    initials: newUser.initials,
    color: newUser.color
  };
  setSessionUser(sessionUser);
  return sessionUser;
}

/**
 * Log out the current user.
 */
function logout() {
  clearSession();
}
