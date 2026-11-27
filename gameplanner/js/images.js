// Concept art pictures. They're too big for localStorage (about 5 MB for everything), so they live
// in IndexedDB, keyed by picture id. A game only holds the id and the caption (model.js cleanArt).
// Pictures never change once saved: replacing one means a new id.

const DB_NAME = 'gameplanner';
const STORE = 'images';

/** Longest edge a picture is kept at. Bigger ones are shrunk before they're saved. */
const MAX_EDGE = 1600;
/** A picture already this small, in a format every browser shows, is kept exactly as it is. */
const KEEP_UNDER = 350000;
/** What a shrunk picture aims to fit in. The server takes up to 1.5 MB. */
const TARGET = 900000;
const KEEPABLE = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

let dbPromise = null;
/** @type {Map<string, string>} object URLs handed out, so each picture is decoded once */
const urls = new Map();

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Picture storage is blocked by another tab'));
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

/**
 * Runs one request in a transaction and resolves once it's committed.
 * @param {IDBTransactionMode} mode
 * @param {(store: IDBObjectStore) => IDBRequest|void} fn
 */
async function run(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Picture storage failed'));
  });
}

/** @param {string} id @param {Blob} blob */
export function putImage(id, blob) {
  return run('readwrite', (store) => store.put(blob, id));
}

/** @param {string} id @returns {Promise<Blob|null>} */
export async function getImage(id) {
  return (await run('readonly', (store) => store.get(id))) ?? null;
}

/** @returns {Promise<string[]>} every picture id kept in this browser */
export async function imageIds() {
  return (await run('readonly', (store) => store.getAllKeys())).map(String);
}

/** @param {string[]} ids */
export async function deleteImages(ids) {
  if (ids.length === 0) return;
  await run('readwrite', (store) => {
    for (const id of ids) store.delete(id);
  });
  for (const id of ids) {
    const url = urls.get(id);
    if (url) URL.revokeObjectURL(url);
    urls.delete(id);
  }
}

/** Removes every picture from this browser. */
export async function clearImages() {
  await run('readwrite', (store) => store.clear());
  for (const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear();
}

/**
 * A URL to show a picture with, or null if this browser doesn't have it (yet).
 * @param {string} id
 * @returns {Promise<string|null>}
 */
export async function imageUrl(id) {
  if (urls.has(id)) return urls.get(id);
  const blob = await getImage(id).catch(() => null);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urls.set(id, url);
  return url;
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => { canvas.toBlob(resolve, type, quality); });
}

/**
 * Reads a picture file and makes it a sensible size: at most 1600 px on the long edge and
 * usually under 900 KB, as WebP (or JPEG where the browser can't make WebP). Small pictures are
 * kept as they are, so a small GIF keeps its animation.
 * @param {File|Blob} file
 * @returns {Promise<{ blob: Blob, width: number, height: number }>}
 */
export async function prepareImage(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    if (!width || !height) throw new Error('Empty picture');
    let scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    if (scale === 1 && file.size <= KEEP_UNDER && KEEPABLE.includes(file.type)) return { blob: file, width, height };

    let quality = 0.85;
    let best = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, w, h);
      let blob = await toBlob(canvas, 'image/webp', quality);
      if (!blob || blob.type !== 'image/webp') {
        // JPEG has no transparency, so see-through parts go white instead of black.
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        blob = await toBlob(canvas, 'image/jpeg', quality);
      }
      if (!blob) throw new Error('Couldn\'t encode the picture');
      best = { blob, width: w, height: h };
      if (blob.size <= TARGET) break;
      scale *= 0.75;
      quality = Math.max(0.6, quality - 0.08);
    }
    return best;
  } finally {
    bitmap.close();
  }
}

/** @param {Blob} blob @returns {Promise<string>} the bytes as base64, without a data: prefix */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** @param {string} base64 @param {string} mime @returns {Blob} */
export function base64ToBlob(base64, mime) {
  const binary = atob(base64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** True for a picture type the server and every browser accept. @param {string} mime */
export function isKeepableType(mime) {
  return KEEPABLE.includes(mime);
}
