/**
 * auth.js - Frontend-only authentication (localStorage demo)
 * No backend. Used by login.html, signup.html, and movies.html
 */

var Auth = (function () {
  var USERS_KEY = 'streamflix_users';
  var SESSION_KEY = 'streamflix_session';

  /**
   * Get all registered users from localStorage
   * @returns {Array} Array of { name, email, password }
   */
  function getUsers() {
    try {
      var data = localStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Save users array to localStorage
   * @param {Array} users
   */
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /**
   * Register a new user (store in localStorage)
   * @param {Object} user - { name, email, password }
   */
  function register(user) {
    var users = getUsers();
    users.push({
      name: user.name,
      email: user.email,
      password: user.password
    });
    saveUsers(users);
  }

  /**
   * Check if email/password match a stored user
   * @param {string} email
   * @param {string} password
   * @returns {boolean}
   */
  function validateCredentials(email, password) {
    var users = getUsers();
    return users.some(function (u) {
      return u.email.toLowerCase() === email.toLowerCase() && u.password === password;
    });
  }

  /**
   * Create login session (isLoggedIn = true, store email)
   * @param {string} email
   */
  function setSession(email) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      isLoggedIn: true,
      email: email
    }));
  }

  /**
   * Get current session or null
   * @returns {{ isLoggedIn: boolean, email: string }|null}
   */
  function getSession() {
    try {
      var data = localStorage.getItem(SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Check if user is logged in
   * @returns {boolean}
   */
  function isLoggedIn() {
    var session = getSession();
    return session && session.isLoggedIn === true;
  }

  /**
   * Clear session (logout)
   */
  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  /**
   * Redirect to login if not logged in (use on movies.html)
   */
  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  return {
    getUsers: getUsers,
    register: register,
    validateCredentials: validateCredentials,
    setSession: setSession,
    getSession: getSession,
    isLoggedIn: isLoggedIn,
    logout: logout,
    requireAuth: requireAuth
  };
})();
