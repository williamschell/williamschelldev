// Every Supabase call lives here. The client library loads on demand, so it adds nothing to the
// first load, and the planner works without it.
//
// Accounts are shared with Streakle (gametracker/): the same Supabase project, the same
// username and password, and the same schema (gametracker/supabase/schema.sql). Each browser has
// an anonymous Supabase session that's only a device id, and signing in links it to an account.
// Because both apps are on the same origin they share that session and the marker below, so
// signing in to either one signs this browser in to both.

import { SUPABASE, BACKEND_CONFIGURED } from './config.js';

/** Whether a backend is set up for this environment. */
export const isConfigured = BACKEND_CONFIGURED;

// Streakle's key, on purpose: it's the one record of which account this browser is signed in to,
// for every app on the site. Signed-out visits never download the 250 KB client because of it.
const ACCOUNT_KEY = 'gametracker:account';

let clientPromise = null;

function getClient() {
  if (!isConfigured) return Promise.reject(new Error('Backend is not configured'));
  if (!clientPromise) {
    clientPromise = import('../vendor/supabase.js')
      .then(({ createClient }) => createClient(SUPABASE.url, SUPABASE.anonKey))
      .catch((err) => {
        clientPromise = null;
        throw err;
      });
  }
  return clientPromise;
}

async function rpc(name, args = {}) {
  const client = await getClient();
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return data;
}

/** @returns {{ username: string }|null} the account this browser is signed in to, as far as it knows */
export function signedInAs() {
  if (!isConfigured) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    return typeof saved?.username === 'string' ? saved : null;
  } catch {
    return null;
  }
}

function remember(username) {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ username }));
  } catch { /* the session still works for this visit */ }
}

function forget() {
  try {
    localStorage.removeItem(ACCOUNT_KEY);
  } catch { /* nothing to do */ }
}

/** Gets this browser's device session, making one the first time. */
async function deviceSession() {
  const client = await getClient();
  const { data } = await client.auth.getSession();
  if (data.session) return;
  const { error } = await client.auth.signInAnonymously();
  if (error) throw error;
}

/**
 * Checks a username's shape. The server applies the same rule, plus the name blocklist.
 * @param {string} username
 * @returns {string|null} an error message, or null if it's fine
 */
export function usernameError(username) {
  if (username.length < 3 || username.length > 20) return 'Usernames are 3 to 20 characters.';
  if (!/^[a-z0-9_]+$/i.test(username)) return 'Use letters, numbers and _ only in a username.';
  return null;
}

/**
 * @param {string} password
 * @returns {string|null} an error message, or null if it's fine
 */
export function passwordError(password) {
  if (password.length < 8) return 'Passwords need at least 8 characters.';
  if (new TextEncoder().encode(password).length > 72) return 'That password is too long.';
  return null;
}

/**
 * The signed-in account. If the server no longer recognizes this browser, for example after
 * the password was changed on another device, it counts as signed out.
 * @returns {Promise<{ username: string }|null>}
 */
export async function getAccount() {
  if (!signedInAs()) return null;
  const client = await getClient();
  const { data } = await client.auth.getSession();
  if (!data.session) {
    forget();
    return null;
  }
  const rows = await rpc('my_account');
  if (rows.length === 0) {
    forget();
    return null;
  }
  if (rows[0].username !== signedInAs()?.username) remember(rows[0].username);
  return { username: rows[0].username };
}

/**
 * @param {string} username
 * @param {string} password
 * @returns {Promise<void>}
 */
export async function signUp(username, password) {
  await deviceSession();
  // The last argument is Streakle's "show me on Everyone boards", which is on by default there too.
  await rpc('sign_up', { p_username: username, p_password: password, p_public: true });
  remember(username.trim().toLowerCase());
}

/**
 * @param {string} username
 * @param {string} password
 * @returns {Promise<void>}
 */
export async function signIn(username, password) {
  await deviceSession();
  const outcome = await rpc('sign_in', { p_username: username, p_password: password });
  if (outcome === 'locked') throw Object.assign(new Error('Locked'), { code: 'LOCKED' });
  if (outcome !== 'ok') throw Object.assign(new Error('Bad login'), { code: 'BAD_LOGIN' });
  remember(username.trim().toLowerCase());
}

/**
 * Signs this browser out of every app. If the server can't be told, for example when offline,
 * the browser drops its session instead, so nobody using it afterwards can act as the account.
 */
export async function signOut() {
  forget();
  try {
    await rpc('sign_out');
  } catch (err) {
    const client = await getClient();
    await client.auth.signOut({ scope: 'local' });
    throw err;
  }
}

/**
 * Also signs out every other device.
 * @param {string} oldPassword
 * @param {string} newPassword
 * @returns {Promise<void>}
 */
export async function changePassword(oldPassword, newPassword) {
  const ok = await rpc('change_password', { p_old: oldPassword, p_new: newPassword });
  if (!ok) throw Object.assign(new Error('Bad login'), { code: 'BAD_PASSWORD' });
}

/** Deletes the account and everything in it, in every app, from the server. */
export async function deleteAccount() {
  await rpc('delete_my_account');
  forget();
}

/**
 * Saves games. Each one carries the version this device last saw, and a game another device
 * has saved since comes back as a conflict with the server's copy instead of being overwritten.
 * @param {{ id: string, data: object|null, deleted: boolean, base: string|null }[]} rows
 * @returns {Promise<{ project_id: string, version: string, conflict: boolean, project: object|null, is_deleted: boolean }[]>}
 */
export function saveProjects(rows) {
  return rpc('save_planner_projects', { p_rows: rows });
}

/**
 * This account's games changed after a point in time, oldest change first, 20 at a time.
 * @param {string|null} after a server timestamp, or null for everything
 * @returns {Promise<{ id: string, data: object|null, deleted: boolean, updated_at: string }[]>}
 */
export function myProjects(after) {
  return rpc('my_planner_projects', { p_after: after });
}

/** How many rows myProjects returns at most. */
export const PAGE_SIZE = 20;

/**
 * Saves a concept art picture. Saving one the account already has does nothing.
 * @param {string} id
 * @param {string} mime
 * @param {string} base64
 * @returns {Promise<void>}
 */
export async function saveImage(id, mime, base64) {
  await rpc('save_planner_image', { p_id: id, p_mime: mime, p_data: base64 });
}

/**
 * @param {string} id
 * @returns {Promise<{ mime: string, data: string }|null>} the picture as base64, or null if the account doesn't have it
 */
export async function getImage(id) {
  const rows = await rpc('planner_image', { p_id: id });
  return rows?.[0] ?? null;
}

/** Removes pictures no game uses any more. @returns {Promise<string[]>} the ids removed */
export async function tidyImages() {
  return (await rpc('tidy_planner_images')) ?? [];
}

const MESSAGES = {
  P0429: 'Slow down a little and try again in a minute.',
  P0409: 'That username is taken. Try another one.',
  23505: 'That username is taken. Try another one.',
  P0422: 'Usernames are 3 to 20 letters, numbers or _.',
  P0423: 'Passwords need at least 8 characters.',
  P0401: 'You\'re signed out. Sign in again on the Account page.',
  P0414: 'One of your games is too big to save to your account (over 1 MB). It\'s still saved in this browser.',
  P0415: 'Your account is full (100 games or 10 MB). Delete a game to make room. Everything is still saved in this browser.',
  P0416: 'A picture is too big to save to your account. It\'s still saved in this browser.',
  P0417: 'Your account has no room for more concept art (200 pictures or 50 MB). Remove some to make room. Everything is still saved in this browser.',
  BAD_LOGIN: 'That username and password don\'t match.',
  BAD_PASSWORD: 'Your current password isn\'t right.',
  LOCKED: 'Too many wrong passwords. That account is locked for 15 minutes.',
  23514: 'That username isn\'t allowed. Try a different one.',
};

/**
 * @param {unknown} err
 * @returns {string} something a person can read
 */
export function friendlyError(err) {
  return MESSAGES[err?.code] ?? 'Couldn\'t reach the server. Check your connection and try again.';
}
