(function () {
  'use strict';

  const ITERATIONS = 150000;
  const SESSION_KEY = 'iuswdmp.access.v1';
  const SESSION_MS = 12 * 60 * 60 * 1000;

  // PBKDF2-SHA256 password hashes. Plain-text passwords are never stored here.
  const ENTRIES = [
    { role: 'admin', label: 'Super admin', cities: ['*'], salt: 'lxOzvg6Ca52vW5F/afpXAQ==', hash: 'JNDzBQUhbhh4UonnR0iAfSUe+WWabpbnfVnHOxDL20w=' },
    { role: 'city', label: 'Shahjahanpur', cities: ['shahjahanpur'], salt: 'pbOZJspKGNTzmpWyat0o8Q==', hash: 'gnLJJXUvJi9yy2Q0vcfGkZ5kwHpugQf3mQGVoWOEE80=' },
    { role: 'city', label: 'Meerut & Ghaziabad', cities: ['meerut', 'ghaziabad'], salt: 'rXA2WCmXxNZqOeMAEZq25g==', hash: 'FQMFUiKU5fZjUp1ePlmeQGdOUpxEjv7XL+5OKXqn5e8=' },
    { role: 'city', label: 'Meerut & Ghaziabad', cities: ['meerut', 'ghaziabad'], salt: 'o9x6cR0/7bmFCZVmTu3UFw==', hash: 'Y7B/VVqfYP7w7ZdfdSHbrrKxGBhaYtYWl0Lbya/VuCM=' },
    { role: 'city', label: 'Saharanpur', cities: ['saharanpur'], salt: 'pICK1jSctq62yG2RbF9RXw==', hash: 'OgL1Q+9u69sc444PKfyA8RePN81mrvsajc/89CSiRCc=' },
    { role: 'city', label: 'Firozabad', cities: ['firozabad'], salt: 'v/k8S9sUlHXda+lmpYgwxA==', hash: '3gRAmXfqnV1SQXkf11K1/5ZrMlYMP/vr37lY6a7y7Y0=' },
    { role: 'city', label: 'Moradabad', cities: ['moradabad'], salt: 'doO766SEwMpgRxSEvsBzOw==', hash: 'ht7+9eqmV2EpzKeWlQFvf+ANo7jl4AjSnh/xVVeWQwY=' },
    { role: 'city', label: 'Moradabad', cities: ['moradabad'], salt: 'Y4o+Kc9YHCevbAXH6/23dQ==', hash: 'aRLFATCFi9apP4rC/zujRSn+oeXbArzw0e+4/pEEt5M=' }
  ];

  let failedAttempts = 0;

  function bytesToBase64(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return window.btoa(binary);
  }

  function base64ToBytes(value) {
    const binary = window.atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function equalHash(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  async function deriveHash(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Secure password checking is unavailable. Open the dashboard over HTTPS.');
    }
    const key = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await window.crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: base64ToBytes(salt), iterations: ITERATIONS, hash: 'SHA-256' },
      key,
      256
    );
    return bytesToBase64(new Uint8Array(bits));
  }

  function delay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function login(password) {
    const value = String(password == null ? '' : password).trim();
    if (!value) return null;
    let matched = null;
    for (const entry of ENTRIES) {
      const candidate = await deriveHash(value, entry.salt);
      if (equalHash(candidate, entry.hash)) {
        matched = entry;
        break;
      }
    }
    if (!matched) {
      failedAttempts += 1;
      await delay(Math.min(3500, failedAttempts * 350));
      return null;
    }
    failedAttempts = 0;
    const session = {
      role: matched.role,
      label: matched.label,
      cities: matched.cities.slice(),
      expires: Date.now() + SESSION_MS
    };
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function getSession() {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.role || !Array.isArray(session.cities) || !session.expires) {
        window.sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      if (Number(session.expires) <= Date.now()) {
        window.sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch (error) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }

  function logout() {
    window.sessionStorage.removeItem(SESSION_KEY);
  }

  function canAccess(session, cityId) {
    if (!session) return false;
    if (session.role === 'admin' || session.cities.includes('*')) return true;
    return session.cities.includes(cityId);
  }

  window.IUSWDMP_AUTH = {
    login: login,
    getSession: getSession,
    logout: logout,
    canAccess: canAccess,
    sessionMs: SESSION_MS
  };
})();
