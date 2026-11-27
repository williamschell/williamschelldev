// Everything is kept in this browser's localStorage, under the prefix gameplanner:, except
// concept art pictures, which are in IndexedDB (images.js).
// Changes are saved a moment after they happen, and right away when the page is hidden.
//
// Signed in, the account is the lasting copy and this browser is a cache of it (see the sync
// section at the bottom). Signed out, this browser is the only copy.

import {
  LIMITS, cleanArt, cleanCard, cleanData, cleanName, cleanProject, cleanSection, imagesUsed, isSafeId, makeId, newProject,
  placeCard, shiftCard,
} from './model.js';
import {
  base64ToBlob, blobToBase64, clearImages, deleteImages, getImage, imageIds, isKeepableType, prepareImage, putImage,
} from './images.js';

const PREFIX = 'gameplanner:';
const DATA_KEY = 'data';
const SYNC_KEY = 'sync';

/** @type {{ projects: object[], currentId: string|null }} */
let data = { projects: [], currentId: null };
let saveTimer = null;
let reportError = () => {};
let externalChange = () => {};

/** @param {(message: string) => void} fn */
export function onStorageError(fn) { reportError = fn; }

/**
 * Called when the games change from outside this tab: another tab, or another device through
 * the account. @param {() => void} fn
 */
export function onExternalChange(fn) { externalChange = fn; }

/**
 * Reads a saved value. Never throws.
 * @param {string} key
 * @param {any} fallback
 * @returns {any}
 */
export function readSetting(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Saves a value. Never throws; reports a failure instead.
 * @param {string} key
 * @param {any} value
 * @returns {boolean}
 */
export function writeSetting(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    reportError('Couldn\'t save in this browser. It may be full or in private mode, so save a backup from Export.');
    return false;
  }
}

/**
 * Makes sure there's always a game to work on. The stand-in game isn't marked as changed, so an
 * untouched one never goes to the account.
 */
function ensureProject() {
  if (data.projects.length === 0) {
    const project = newProject('My game');
    data.projects.push(project);
    data.currentId = project.id;
    scheduleSave();
  }
  if (!data.projects.some((p) => p.id === data.currentId)) data.currentId = data.projects[0].id;
}

/** Saves whatever is waiting to be saved. */
export function flush() {
  if (saveTimer === null) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  writeSetting(DATA_KEY, data);
  saveSyncState();
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 300);
}

/** Records that a game changed: it saves soon, and goes to the account soon. */
function touch(project = currentProject()) {
  project.updatedAt = Date.now();
  markDirty(project.id);
  scheduleSave();
}

/**
 * Removes pictures from this browser that no game uses any more. Only at startup, so a removed
 * picture can still come back with Undo.
 */
async function forgetUnusedImages() {
  try {
    const used = imagesUsed(data.projects);
    await deleteImages((await imageIds()).filter((id) => !used.has(id)));
  } catch (err) {
    console.warn('Game Planner pictures:', err);
  }
}

/** Loads saved data. Call once at startup. */
export function initStore() {
  data = cleanData(readSetting(DATA_KEY, null));
  loadSyncState();
  ensureProject();
  setTimeout(forgetUnusedImages, 5000);
  window.addEventListener('pagehide', () => {
    flush();
    if (sync.dirty.size > 0 || sync.tombstones.size > 0) syncNow();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  window.addEventListener('storage', (e) => {
    // Another tab saved. Its copy wins, unless this tab has a change of its own waiting.
    if (e.key === PREFIX + DATA_KEY && saveTimer === null) {
      data = cleanData(readSetting(DATA_KEY, null));
      loadSyncState();
      ensureProject();
      externalChange();
    } else if (e.key === PREFIX + SYNC_KEY) {
      loadSyncState({ keepDirty: saveTimer !== null });
    }
  });
}

// Games

/** @returns {object[]} */
export function projects() { return data.projects; }

/** @returns {object} */
export function currentProject() {
  return data.projects.find((p) => p.id === data.currentId) ?? data.projects[0];
}

/** @param {string} id */
export function openProject(id) {
  if (!data.projects.some((p) => p.id === id)) return;
  data.currentId = id;
  scheduleSave();
}

/**
 * Starts a new game and opens it.
 * @param {string} name
 * @returns {object|string} the game, or an error to show
 */
export function createProject(name) {
  if (!cleanName(name)) return 'Give it a name first.';
  const project = newProject(name);
  data.projects.unshift(project);
  data.currentId = project.id;
  markDirty(project.id);
  scheduleSave();
  return project;
}

/** @param {string} id @param {string} name @returns {string|null} an error, or null */
export function renameProject(id, name) {
  const project = data.projects.find((p) => p.id === id);
  const clean = cleanName(name);
  if (!project) return 'That game is gone.';
  if (!clean) return 'Give it a name first.';
  project.name = clean;
  touch(project);
  return null;
}

/** Deletes a game. If it was the last one, a fresh one takes its place. @param {string} id */
export function deleteProject(id) {
  if (data.projects.find((p) => p.id === id)?.art.length) sync.tidy = true;
  data.projects = data.projects.filter((p) => p.id !== id);
  sync.dirty.delete(id);
  // Only a game the account has needs telling the account about.
  if (sync.versions[id]) sync.tombstones.add(id);
  ensureProject();
  scheduleSave();
  scheduleSync();
}

// The design doc

/** @param {string} key @param {string} value */
export function setMeta(key, value) {
  const project = currentProject();
  project.meta[key] = String(value);
  touch(project);
}

/** @param {string} id @param {{ title?: string, body?: string }} changes */
export function setSection(id, changes) {
  const section = currentProject().sections.find((s) => s.id === id);
  if (!section) return;
  Object.assign(section, cleanSection({ ...section, ...changes }), { id });
  touch();
}

/** @param {string} title @returns {object} the new section */
export function addSection(title = 'New section') {
  const section = cleanSection({ id: makeId(), title, body: '' });
  currentProject().sections.push(section);
  touch();
  return section;
}

/** @param {string} id @returns {{ section: object, index: number }|null} what's needed to undo */
export function removeSection(id) {
  const project = currentProject();
  const index = project.sections.findIndex((s) => s.id === id);
  if (index === -1) return null;
  const [section] = project.sections.splice(index, 1);
  touch(project);
  return { section, index };
}

/** @param {{ section: object, index: number }} removed */
export function restoreSection({ section, index }) {
  const project = currentProject();
  project.sections.splice(Math.min(index, project.sections.length), 0, section);
  touch(project);
}

/** @param {string} id @param {-1|1} dir */
export function moveSection(id, dir) {
  const { sections } = currentProject();
  const i = sections.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= sections.length) return;
  [sections[i], sections[j]] = [sections[j], sections[i]];
  touch();
}

// To-dos

/** @param {object} fields @returns {object|string} the card, or an error to show */
export function addCard(fields) {
  const now = Date.now();
  const card = cleanCard({
    ...fields, id: makeId(), createdAt: now, updatedAt: now,
  });
  if (!card) return 'Give the to-do a title.';
  const project = currentProject();
  project.cards = placeCard([...project.cards, card], card.id, card.column);
  touch(project);
  return card;
}

/** @param {string} id @param {object} fields @returns {string|null} an error, or null */
export function updateCard(id, fields) {
  const project = currentProject();
  const old = project.cards.find((c) => c.id === id);
  if (!old) return 'That to-do is gone.';
  const card = cleanCard({ ...old, ...fields, id, updatedAt: Date.now() });
  if (!card) return 'Give the to-do a title.';
  // A card that changes column goes to the end of its new one.
  project.cards = old.column === card.column
    ? project.cards.map((c) => (c.id === id ? card : c))
    : placeCard(project.cards.map((c) => (c.id === id ? card : c)), id, card.column);
  touch(project);
  return null;
}

/** @param {string} id @returns {{ card: object, index: number }|null} what's needed to undo */
export function deleteCard(id) {
  const project = currentProject();
  const index = project.cards.findIndex((c) => c.id === id);
  if (index === -1) return null;
  const card = project.cards[index];
  project.cards = project.cards.filter((c) => c.id !== id);
  touch(project);
  return { card, index };
}

/** @param {{ card: object, index: number }} removed */
export function restoreCard({ card, index }) {
  const project = currentProject();
  const cards = [...project.cards];
  cards.splice(Math.min(index, cards.length), 0, card);
  project.cards = cards;
  touch(project);
}

/** @param {string} id @param {string} column @param {string|null} [beforeId] */
export function moveCard(id, column, beforeId = null) {
  const project = currentProject();
  project.cards = placeCard(project.cards, id, column, beforeId)
    .map((c) => (c.id === id ? { ...c, updatedAt: Date.now() } : c));
  touch(project);
}

/** @param {string} id @param {-1|1} dir @param {(card: object) => boolean} isShown */
export function shiftCardInColumn(id, dir, isShown) {
  const project = currentProject();
  project.cards = shiftCard(project.cards, id, dir, isShown);
  touch(project);
}

// Concept art

/**
 * Adds a picture to the open game's concept art. It's shrunk if it's big, and kept in this
 * browser (and the account, when signed in).
 * @param {File} file
 * @returns {Promise<object|string>} the new piece, or an error to show
 */
export async function addArt(file) {
  const projectId = currentProject().id;
  const name = file.name || 'That picture';
  if (currentProject().art.length >= LIMITS.art) return `A game holds up to ${LIMITS.art} pictures.`;
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return `${name} isn't a picture this can keep. Use PNG, JPEG, WebP or GIF.`;
  let prepared;
  try {
    prepared = await prepareImage(file);
  } catch {
    return `Couldn't read ${name}. Try saving it as PNG or JPEG first.`;
  }
  const image = makeId();
  try {
    await putImage(image, prepared.blob);
  } catch {
    return 'Couldn\'t save the picture in this browser. It may be full or in private mode.';
  }
  const project = data.projects.find((p) => p.id === projectId);
  if (!project) return 'That game is gone.';
  const piece = cleanArt({
    id: makeId(), image, caption: '', width: prepared.width, height: prepared.height, createdAt: Date.now(),
  });
  project.art.push(piece);
  touch(project);
  return piece;
}

/** @param {string} id @param {string} caption */
export function setArtCaption(id, caption) {
  const project = currentProject();
  const piece = project.art.find((a) => a.id === id);
  if (!piece) return;
  piece.caption = String(caption).slice(0, LIMITS.caption);
  touch(project);
}

/** @param {string} id @returns {{ piece: object, index: number }|null} what's needed to undo */
export function removeArt(id) {
  const project = currentProject();
  const index = project.art.findIndex((a) => a.id === id);
  if (index === -1) return null;
  const [piece] = project.art.splice(index, 1);
  sync.tidy = true;
  touch(project);
  return { piece, index };
}

/** @param {{ piece: object, index: number }} removed */
export function restoreArt({ piece, index }) {
  const project = currentProject();
  project.art.splice(Math.min(index, project.art.length), 0, piece);
  // If the account already let the picture go, it goes up again with the game.
  touch(project);
}

/** @param {string} id @param {-1|1} dir */
export function moveArt(id, dir) {
  const { art } = currentProject();
  const i = art.findIndex((a) => a.id === id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= art.length) return;
  [art[i], art[j]] = [art[j], art[i]];
  touch();
}

// Backups

/** @returns {Promise<object>} everything, pictures included, ready to save as JSON */
export async function makeBackup() {
  flush();
  const images = {};
  for (const id of imagesUsed(data.projects)) {
    const blob = await getImage(id).catch(() => null);
    if (blob) images[id] = `data:${blob.type};base64,${await blobToBase64(blob)}`;
  }
  return {
    app: 'gameplanner', version: 1, savedAt: new Date().toISOString(), projects: data.projects, images,
  };
}

/** The pictures in a backup file, checked. @param {any} raw @returns {Record<string, Blob>} */
function backupImages(raw) {
  const images = {};
  if (!raw || typeof raw !== 'object') return images;
  for (const [id, url] of Object.entries(raw)) {
    const match = typeof url === 'string' && /^data:([a-z/]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(url);
    if (!isSafeId(id) || !match || !isKeepableType(match[1])) continue;
    try {
      images[id] = base64ToBlob(match[2], match[1]);
    } catch { /* a damaged picture is left out */ }
  }
  return images;
}

/**
 * Reads a backup file's games.
 * @param {any} raw parsed JSON
 * @returns {{ incoming: object[], clashes: number }|{ error: string }}
 */
export function readBackup(raw) {
  if (!raw || raw.app !== 'gameplanner' || !Array.isArray(raw.projects)) return { error: 'That isn\'t a Game Planner backup file.' };
  const incoming = raw.projects.map(cleanProject).filter(Boolean);
  if (incoming.length === 0) return { error: 'That backup has no games in it.' };
  const clashes = incoming.filter((p) => data.projects.some((q) => q.id === p.id)).length;
  return { incoming, clashes, images: backupImages(raw.images) };
}

/**
 * Adds games from a backup. Ones already here are replaced, or kept alongside as copies.
 * @param {object[]} incoming from readBackup
 * @param {boolean} replace
 * @param {Record<string, Blob>} [images] from readBackup
 * @returns {Promise<number>} how many games came in
 */
export async function restoreBackup(incoming, replace, images = {}) {
  // Pictures never change once saved, so one with the same id is the same picture.
  const have = new Set(await imageIds().catch(() => []));
  for (const [id, blob] of Object.entries(images)) {
    if (have.has(id)) continue;
    try {
      await putImage(id, blob);
    } catch (err) {
      reportError('Couldn\'t save some pictures from the backup in this browser. It may be full.');
      console.warn('Game Planner pictures:', err);
      break;
    }
  }
  for (const project of incoming) {
    const at = data.projects.findIndex((p) => p.id === project.id);
    let added = project;
    if (at === -1) data.projects.push(project);
    else if (replace) data.projects[at] = project;
    else {
      added = { ...project, id: makeId(), name: cleanName(`${project.name} (restored)`) };
      data.projects.push(added);
    }
    markDirty(added.id);
  }
  scheduleSave();
  return incoming.length;
}

/* ---------------------------- sync ---------------------------- */

// When signed in, every game goes to the account and comes back down on other devices. A game
// is one document, saved whole. Each save says which version of it this device last saw, so if
// another device saved it in between, nothing is overwritten: this device's edits are kept as a
// copy next to the other device's version.
//
// The account is shared with Streakle (and later other apps on the site). Signing in or out in
// any of them is noticed here through api.signedInAs(), which reads a key they all share.

/** Checking the account for other devices' changes, at most this often. */
const PULL_EVERY_MS = 20000;
/** How long after a change it goes up. A throttle, not a debounce, so typing still saves. */
const PUSH_AFTER_MS = 1500;

/**
 * What this browser knows about the account's copy. Saved under gameplanner:sync.
 * syncedAs: the username these games belong to, or null for games only in this browser.
 * pulledAt: the newest server change seen. versions: each game's version on the server.
 * dirty: games changed here and not yet sent. tombstones: games deleted here and not yet sent.
 * onServer: pictures the account is known to have. tidy: art was removed, so the account should
 * let go of pictures nothing uses.
 */
const sync = {
  syncedAs: null,
  pulledAt: null,
  /** @type {Record<string, string>} */
  versions: {},
  /** @type {Set<string>} */
  dirty: new Set(),
  /** @type {Set<string>} */
  tombstones: new Set(),
  /** @type {Set<string>} */
  onServer: new Set(),
  tidy: false,
};

/** Pictures fetched from the account at most this many per sync, so one sync never runs long. */
const IMAGES_PER_SYNC = 30;
/** Pictures the account didn't have when asked, so they aren't asked for again this visit. */
const notOnServer = new Set();

let syncTimer = null;
let syncing = null;
/** Something asked to sync while one was running, so another runs straight after. */
let syncAgain = false;
let lastPull = 0;
/** Games the server turned down for size, until they change again. */
const tooBig = new Set();
let lastSyncError = '';

function loadSyncState({ keepDirty = false } = {}) {
  const saved = readSetting(SYNC_KEY, null) ?? {};
  sync.syncedAs = typeof saved.syncedAs === 'string' ? saved.syncedAs : null;
  sync.pulledAt = typeof saved.pulledAt === 'string' ? saved.pulledAt : null;
  sync.versions = saved.versions && typeof saved.versions === 'object' ? { ...saved.versions } : {};
  const dirty = new Set(Array.isArray(saved.dirty) ? saved.dirty.filter((id) => typeof id === 'string') : []);
  sync.dirty = keepDirty ? new Set([...sync.dirty, ...dirty]) : dirty;
  sync.tombstones = new Set(Array.isArray(saved.tombstones) ? saved.tombstones.filter((id) => typeof id === 'string') : []);
  sync.onServer = new Set(Array.isArray(saved.onServer) ? saved.onServer.filter((id) => typeof id === 'string') : []);
  sync.tidy = saved.tidy === true || (keepDirty && sync.tidy);
}

function saveSyncState() {
  writeSetting(SYNC_KEY, {
    syncedAs: sync.syncedAs,
    pulledAt: sync.pulledAt,
    versions: sync.versions,
    dirty: [...sync.dirty],
    tombstones: [...sync.tombstones],
    onServer: [...sync.onServer],
    tidy: sync.tidy,
  });
}

function markDirty(id) {
  sync.dirty.add(id);
  tooBig.delete(id);
  scheduleSync();
}

function scheduleSync() {
  if (syncTimer !== null) return;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    syncNow();
  }, PUSH_AFTER_MS);
}

/** An untouched stand-in game, which isn't worth keeping once the account has games. */
function isStandIn(project) {
  return project.name === 'My game' && project.updatedAt === project.createdAt && project.cards.length === 0
    && project.art.length === 0 && !sync.dirty.has(project.id) && !sync.versions[project.id];
}

/** @returns {number} games changed here that the account doesn't have yet */
export function pendingCount() {
  return [...sync.dirty].filter((id) => data.projects.some((p) => p.id === id)).length + sync.tombstones.size;
}

/** @returns {string|null} the account these games are kept in, or null */
export function syncedAccount() {
  return sync.syncedAs;
}

/** Copies a game the server wouldn't take, so the edits made here aren't lost. */
function keepAsCopy(project) {
  const copy = {
    ...structuredClone(project), id: makeId(), name: cleanName(`${project.name} (this device)`), updatedAt: Date.now(),
  };
  const at = data.projects.findIndex((p) => p.id === project.id);
  data.projects.splice(at + 1, 0, copy);
  sync.dirty.add(copy.id);
  return copy;
}

/**
 * Takes the server's copy of a game. Returns whether anything here changed.
 * @param {string} id
 * @param {object|null} remote the game, or null if it was deleted
 * @param {string} version
 */
function takeRemote(id, remote, version) {
  const at = data.projects.findIndex((p) => p.id === id);
  sync.tombstones.delete(id);
  if (!remote) {
    delete sync.versions[id];
    if (at === -1) return false;
    data.projects.splice(at, 1);
    return true;
  }
  sync.versions[id] = version;
  const clean = cleanProject(remote);
  if (!clean) return false;
  clean.id = id;
  if (at === -1) data.projects.push(clean);
  else data.projects[at] = clean;
  return true;
}

/**
 * Sends the pictures a game uses that the account doesn't have yet. A picture that can't go up
 * doesn't stop the game from going up: other devices show it as missing until it does.
 */
async function uploadImages(api, project, notes) {
  for (const { image } of project.art) {
    if (sync.onServer.has(image) || notes.imagesFull) continue;
    const blob = await getImage(image).catch(() => null);
    if (!blob) continue;
    try {
      await api.saveImage(image, blob.type, await blobToBase64(blob));
    } catch (err) {
      if (!['P0416', 'P0417', 'P0429'].includes(err?.code)) throw err;
      notes.error = err;
      // Out of room, or too many at once: the rest wait for a later sync.
      if (err.code !== 'P0416') notes.imagesFull = true;
      continue;
    }
    sync.onServer.add(image);
  }
}

/** Fetches pictures the games use that this browser doesn't have. */
async function downloadImages(api, notes) {
  const have = new Set(await imageIds());
  const wanted = [...imagesUsed(data.projects)].filter((id) => !have.has(id) && !notOnServer.has(id));
  for (const id of wanted.slice(0, IMAGES_PER_SYNC)) {
    const row = await api.getImage(id);
    if (!row || !isKeepableType(row.mime)) {
      notOnServer.add(id);
      continue;
    }
    await putImage(id, base64ToBlob(row.data, row.mime));
    sync.onServer.add(id);
    notes.changed = true;
  }
  if (wanted.length > IMAGES_PER_SYNC) notes.morePictures = true;
}

async function push(api, notes) {
  const sends = [
    ...[...sync.tombstones].map((id) => ({ id, data: null, deleted: true })),
    ...data.projects.filter((p) => sync.dirty.has(p.id) && !tooBig.has(p.id))
      .map((p) => ({ id: p.id, data: structuredClone(p), deleted: false })),
  ];
  // Ids changed here that no longer exist have nothing to send.
  for (const id of [...sync.dirty]) if (!data.projects.some((p) => p.id === id)) sync.dirty.delete(id);

  // One at a time, so a game that's too big doesn't hold the others back.
  for (const send of sends) {
    if (!send.deleted) await uploadImages(api, send.data, notes);
    let result;
    try {
      [result] = await api.saveProjects([{ ...send, base: sync.versions[send.id] ?? null }]);
    } catch (err) {
      if (err?.code === 'P0414') {
        tooBig.add(send.id);
        notes.error = err;
        continue;
      }
      throw err;
    }
    if (!result) continue;
    const local = data.projects.find((p) => p.id === send.id);
    if (!result.conflict) {
      if (send.deleted) {
        sync.tombstones.delete(send.id);
        delete sync.versions[send.id];
      } else {
        sync.versions[send.id] = result.version;
        // If it changed while the request was out, it stays marked for the next sync.
        if (local && local.updatedAt === send.data.updatedAt) sync.dirty.delete(send.id);
      }
      continue;
    }
    // Another device saved this game since this one last saw it.
    if (send.deleted) {
      if (!result.is_deleted) notes.undeleted.push(cleanName(result.project?.name) || 'A game');
      takeRemote(send.id, result.is_deleted ? null : result.project, result.version);
    } else {
      if (local) notes.copies.push(keepAsCopy(local).name);
      sync.dirty.delete(send.id);
      takeRemote(send.id, result.is_deleted ? null : result.project, result.version);
    }
    notes.changed = true;
  }
}

async function pull(api, notes) {
  // Asks from two minutes before the newest change seen, to catch writes that committed out of
  // order. Seeing a change twice is harmless.
  let after = sync.pulledAt ? new Date(Date.parse(sync.pulledAt) - 120000).toISOString() : null;
  for (let page = 0; page < 50; page += 1) {
    const rows = await api.myProjects(after);
    for (const row of rows) {
      if (typeof row?.id !== 'string') continue;
      // A change made here that hasn't gone up yet beats the server. If the server's copy is
      // newer than what this device last saw, the push will find out and keep both.
      if (sync.dirty.has(row.id) || sync.tombstones.has(row.id)) continue;
      if (row.deleted) {
        notes.changed = takeRemote(row.id, null, row.updated_at) || notes.changed;
      } else if (sync.versions[row.id] !== row.updated_at) {
        notes.changed = takeRemote(row.id, row.data, row.updated_at) || notes.changed;
      }
    }
    if (rows.length > 0) {
      after = rows[rows.length - 1].updated_at;
      if (!sync.pulledAt || after > sync.pulledAt) sync.pulledAt = after;
    }
    if (rows.length < api.PAGE_SIZE) break;
  }
}

/** Starts keeping this browser's games in an account. */
function join(username) {
  // Games that belonged to a different account are safe in it, so only edits that never reached
  // it stay. Games that were only in this browser all join.
  if (sync.syncedAs) data.projects = data.projects.filter((p) => sync.dirty.has(p.id));
  else for (const p of data.projects) if (!isStandIn(p)) sync.dirty.add(p.id);
  sync.syncedAs = username;
  sync.pulledAt = null;
  sync.versions = {};
  sync.tombstones.clear();
  sync.onServer.clear();
  sync.tidy = false;
  notOnServer.clear();
}

/**
 * This browser was signed out, maybe by another app on the site. Games the account has are
 * safe there, so they go. Anything not yet sent stays, as games only in this browser.
 */
function leave() {
  data.projects = data.projects.filter((p) => sync.dirty.has(p.id));
  sync.syncedAs = null;
  sync.pulledAt = null;
  sync.versions = {};
  sync.tombstones.clear();
  sync.onServer.clear();
  sync.tidy = false;
}

async function runSync(doPull) {
  const api = await import('./api.js');
  if (!api.isConfigured) return;
  flush();
  // Another tab may have synced since this one last looked.
  loadSyncState({ keepDirty: true });
  const notes = {
    changed: false, copies: [], undeleted: [], error: null, imagesFull: false, morePictures: false,
  };

  let username = api.signedInAs()?.username ?? null;
  // A pull also checks that the account still knows this browser. If it doesn't, for example
  // after a password change on another device, this counts as signed out.
  if (username && doPull) username = (await api.getAccount())?.username ?? null;

  if (username !== sync.syncedAs) {
    if (sync.syncedAs) leave();
    if (username) join(username);
    notes.changed = true;
    doPull = Boolean(username);
  }

  try {
    if (username) {
      await push(api, notes);
      // Copies made for conflicts go up straight away too.
      if (notes.copies.length > 0) await push(api, notes);
      if (doPull) await pull(api, notes);
      // The stand-in game goes once the account has brought real ones.
      if (data.projects.length > 1) data.projects = data.projects.filter((p) => !isStandIn(p));
      // Pictures nothing uses any more are let go, once every game has gone up.
      if (sync.tidy && sync.dirty.size === 0 && sync.tombstones.size === 0) {
        for (const id of await api.tidyImages()) sync.onServer.delete(id);
        sync.tidy = false;
      }
      if (doPull) await downloadImages(api, notes);
    }
  } catch (err) {
    notes.error = err;
  } finally {
    ensureProject();
    writeSetting(DATA_KEY, data);
    saveSyncState();
  }

  if (notes.changed) externalChange();
  if (notes.copies.length > 0) {
    reportError(`Another device changed ${notes.copies.length === 1 ? 'a game' : 'some games'} you were editing here, so your edits are kept as ${notes.copies.map((n) => `"${n}"`).join(', ')}.`);
  } else if (notes.undeleted.length > 0) {
    reportError(`${notes.undeleted.join(', ')} changed on another device, so it wasn't deleted.`);
  }
  if (notes.error) {
    const { friendlyError } = api;
    const message = friendlyError(notes.error);
    // Being offline is normal and everything retries, so only the problems a person can fix show.
    if (['P0414', 'P0415', 'P0416', 'P0417'].includes(notes.error?.code) && message !== lastSyncError) reportError(message);
    lastSyncError = message;
    console.warn('Game Planner sync:', notes.error);
  } else {
    lastSyncError = '';
  }
  // The server's rate limit was hit, or there are more pictures to fetch: carry on shortly.
  if (notes.error?.code === 'P0429' || notes.morePictures) setTimeout(() => syncNow({ pull: true, force: true }), 60000);
}

/**
 * Sends anything the account hasn't seen and, with pull, fetches what other devices changed.
 * Also notices signing in or out from another app. Does nothing when accounts aren't set up.
 * Failures are quiet, because everything stays marked and the next sync tries again.
 * @param {{ pull?: boolean, force?: boolean }} [options] force pulls even if it pulled recently
 * @returns {Promise<void>}
 */
export function syncNow({ pull: wantPull = false, force = false } = {}) {
  clearTimeout(syncTimer);
  syncTimer = null;
  const doPull = wantPull && (force || Date.now() - lastPull > PULL_EVERY_MS);
  if (syncing) {
    // One at a time. A pull that was asked for runs straight after the current one, and changes
    // made while one was running go up soon after it.
    if (doPull) return syncing.then(() => syncNow({ pull: true, force: true }));
    syncAgain = true;
    return syncing;
  }
  if (doPull) lastPull = Date.now();
  const run = () => runSync(doPull);
  // Only one tab syncs at a time, so two tabs never both send the same game.
  const locked = navigator.locks ? navigator.locks.request('gameplanner-sync', run) : run();
  syncing = locked
    .catch((err) => console.warn('Game Planner sync:', err))
    .finally(() => {
      syncing = null;
      if (syncAgain) {
        syncAgain = false;
        scheduleSync();
      }
    });
  return syncing;
}

/** Right after signing in or creating an account here: this browser's games join it. */
export async function joinAccount() {
  await syncNow({ pull: true, force: true });
}

/** After signing out here: the account has everything, so this browser starts fresh. */
export async function clearLocalData() {
  clearTimeout(syncTimer);
  syncTimer = null;
  await syncing;
  data = { projects: [], currentId: null };
  sync.syncedAs = null;
  sync.pulledAt = null;
  sync.versions = {};
  sync.dirty.clear();
  sync.tombstones.clear();
  sync.onServer.clear();
  sync.tidy = false;
  try {
    await clearImages();
  } catch (err) {
    console.warn('Game Planner pictures:', err);
  }
  ensureProject();
  writeSetting(DATA_KEY, data);
  saveSyncState();
}

/** After deleting the account: the games stay here, as if it had never been signed in. */
export async function leaveAccount() {
  await syncing;
  sync.syncedAs = null;
  sync.pulledAt = null;
  sync.versions = {};
  // Joining an account later sends every game that isn't an untouched stand-in.
  sync.dirty.clear();
  sync.tombstones.clear();
  sync.onServer.clear();
  sync.tidy = false;
  saveSyncState();
}
