// Drives the real Game Planner, and Streakle beside it, in Chrome, with the real api.js and
// supabase-js talking to the real shared schema (gametracker/supabase/schema.sql) in PGlite.
// It reuses Streakle's stand-in for Supabase, since it's the same database. Run it like
// Streakle's (see gametracker/CLAUDE.md §9):
//
//   $env:GT_TEST_DEPS = '<folder with playwright-core and @electric-sql/pglite>'
//   node gameplanner/tests/e2e.mjs

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createDatabase, supabaseShim } from '../../gametracker/tests/schema.mjs';

const DEPS = process.env.GT_TEST_DEPS;
if (!DEPS) throw new Error('Set GT_TEST_DEPS to a folder with playwright-core and @electric-sql/pglite installed');

const ROOT = resolve(import.meta.dirname, '../..');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2',
};

const { chromium } = await import(pathToFileURL(join(DEPS, 'node_modules/playwright-core/index.mjs')).href);
const database = await createDatabase(DEPS, join(ROOT, 'gametracker/supabase/schema.sql'));
const shim = supabaseShim(database);
const { admin } = database;

const requestLog = [];
const server = createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', async () => {
    const url = new URL(req.url, 'http://x');
    requestLog.push(url.pathname);
    if (url.pathname.startsWith('/sb/')) {
      await shim(req, res, url.pathname.slice(3), Buffer.concat(chunks).toString());
      return;
    }
    let file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
    if (file.startsWith(ROOT) && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!file.startsWith(ROOT) || !existsSync(file)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(file));
  });
});
await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
const BASE = `http://127.0.0.1:${server.address().port}`;
const PLANNER = `${BASE}/gameplanner/`;
const TRACKER = `${BASE}/gametracker/`;

let passed = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) {
    passed += 1;
  } else {
    failures.push(name);
    console.log(`FAIL: ${name}${detail ? ` (${detail})` : ''}`);
  }
}
const same = (name, actual, expected) => check(name, JSON.stringify(actual) === JSON.stringify(expected), `got ${JSON.stringify(actual)}, wanted ${JSON.stringify(expected)}`);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const consoleErrors = [];

/** A fresh browser profile, which is one device. Both apps point at the test database. */
async function device() {
  const context = await browser.newContext({ viewport: { width: 1100, height: 800 } });
  const config = `export const SUPABASE = { url: '${BASE}/sb', anonKey: 'test-anon' };\nexport const BACKEND_CONFIGURED = true;`;
  for (const app of ['gameplanner', 'gametracker']) {
    await context.route(`**/${app}/js/config.js`, (route) => route.fulfill({ contentType: 'text/javascript', body: config }));
  }
  const page = await context.newPage();
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !/status of 4\d\d|net::ERR_/.test(msg.text())) consoleErrors.push(msg.text());
  });
  return { context, page };
}

const open = async (page, hash = '#/gdd') => {
  await page.goto(`${PLANNER}${hash}`);
  await page.waitForSelector('#view > *');
};
const go = async (page, hash) => {
  await page.evaluate((h) => { window.location.hash = h; }, hash);
  await page.waitForTimeout(80);
};
/** Waits until sync has had time to send (it throttles at 1.5 s) and finish. */
const settle = (page) => page.waitForTimeout(2200);
/** What this device has, from its own storage. */
const localNames = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('gameplanner:data')).projects.map((p) => p.name).sort());
const serverNames = async (username) => (await admin(`
  select p.data->>'name' as name from public.planner_projects p join public.accounts a on a.id = p.user_id
  where a.username = '${username}' and not p.deleted order by 1`)).map((r) => r.name);
const accountLabel = (page) => page.locator('#account-label').innerText();
const toastText = async (page) => {
  await page.waitForSelector('#toast.show');
  return page.locator('#toast').innerText();
};

async function signUpHere(page, username) {
  await go(page, '#/account');
  await page.waitForSelector('.segmented');
  await page.click('.segmented button:has-text("Create account")');
  await page.fill('input[autocomplete=username]', username);
  const passwords = page.locator('input[type=password]');
  await passwords.nth(0).fill('password123');
  await passwords.nth(1).fill('password123');
  await page.click('form.account-form button[type=submit]');
  await page.waitForFunction(() => window.location.hash === '#/games');
}

async function signInHere(page, username) {
  await go(page, '#/account');
  await page.waitForSelector('form.account-form');
  await page.fill('input[autocomplete=username]', username);
  await page.fill('input[type=password]', 'password123');
  await page.click('form.account-form button[type=submit]');
  await page.waitForFunction(() => window.location.hash === '#/games');
}

async function renameOpenGame(page, name) {
  await go(page, '#/gdd');
  await page.fill('[data-focus=name]', name);
}

/** A PNG made in the page: noisy ones are big, so they get shrunk; plain ones are kept as they are. */
async function picture(page, name, width, height, noisy) {
  const base64 = await page.evaluate(([w, h, n]) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (n) {
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 1) img.data[i] = (i % 4 === 3) ? 255 : Math.floor(Math.random() * 256);
      ctx.putImageData(img, 0, 0);
    } else {
      ctx.fillStyle = '#c33';
      ctx.fillRect(0, 0, w, h);
    }
    return canvas.toDataURL('image/png').split(',')[1];
  }, [width, height, noisy]);
  return { name, mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') };
}

/** Adds pictures on the Art page and waits until they show. */
async function addPictures(page, files) {
  await go(page, '#/art');
  await page.waitForSelector('.art-view');
  const before = await page.locator('.art-piece').count();
  await page.setInputFiles('.art-view input[type=file]', files);
  await page.waitForFunction((n) => document.querySelectorAll('.art-piece').length === n, before + files.length);
  // Pictures show once they're read back from storage, and the game saves 300 ms after a change.
  await page.waitForFunction(() => [...document.querySelectorAll('.art-piece img')].every((img) => img.complete && img.naturalWidth > 0));
  await page.waitForTimeout(400);
}

/** How many pictures are showing, fully loaded. */
const picturesShowing = (page) => page.evaluate(() => [...document.querySelectorAll('.art-piece img')]
  .filter((img) => img.complete && img.naturalWidth > 0).length);
const serverImages = async (username) => admin(`
  select i.id, i.mime, i.size from public.planner_images i join public.accounts a on a.id = i.user_id
  where a.username = '${username}' order by i.created_at`);
/** How many pictures this browser keeps. */
const localImageCount = (page) => page.evaluate(() => new Promise((resolve) => {
  const req = indexedDB.open('gameplanner', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('images');
  req.onsuccess = () => {
    const count = req.result.transaction('images').objectStore('images').count();
    count.onsuccess = () => {
      resolve(count.result);
      req.result.close();
    };
  };
}));

async function newGame(page, name) {
  await go(page, '#/games');
  await page.fill('[data-focus=new-name]', name);
  await page.click('form.new-game button[type=submit]');
  await page.waitForFunction(() => window.location.hash === '#/gdd');
}

// --- Signed out ---------------------------------------------------------------------------

const a = await device();
await open(a.page);
check('account link shows when accounts are set up', await a.page.locator('#account-link').isVisible());
same('signed out, it says Sign in', await accountLabel(a.page), 'Sign in');
await a.page.waitForTimeout(500);
check('signed out, the Supabase client is never downloaded', !requestLog.some((p) => p.endsWith('/vendor/supabase.js')));

// --- Creating an account: the untouched stand-in game doesn't go up, real ones do -----------

await signUpHere(a.page, 'alice');
await settle(a.page);
same('account label shows the username', await accountLabel(a.page), 'alice');
same('an untouched stand-in game is not uploaded', await serverNames('alice'), []);
await renameOpenGame(a.page, 'Space Farm');
await a.page.fill('[data-focus="meta:pitch"]', 'Farming, in space');
await settle(a.page);
same('an edited game goes to the account', await serverNames('alice'), ['Space Farm']);
const pitch = (await admin(`select data->'meta'->>'pitch' as p from public.planner_projects where data->>'name' = 'Space Farm'`))[0]?.p;
same('the whole game is saved, not just its name', pitch, 'Farming, in space');

// --- A second device with its own game signs in: both sides end up with both games ----------

const b = await device();
await open(b.page);
await newGame(b.page, 'Dungeon Bakery');
await signInHere(b.page, 'alice');
await settle(b.page);
same('signing in brings the account\'s games down and keeps this device\'s', await localNames(b.page), ['Dungeon Bakery', 'Space Farm']);
same('this device\'s game went up', await serverNames('alice'), ['Dungeon Bakery', 'Space Farm']);

await a.page.reload();
await a.page.waitForSelector('#view > *');
await settle(a.page);
same('the first device gets the second device\'s game on open', await localNames(a.page), ['Dungeon Bakery', 'Space Farm']);

// --- Edits travel ----------------------------------------------------------------------------

// Open Space Farm on B and change its pitch.
await go(b.page, '#/games');
await b.page.locator('.game-card', { hasText: 'Space Farm' }).locator('button:has-text("Open")').click();
await b.page.waitForFunction(() => window.location.hash === '#/gdd');
await b.page.fill('[data-focus="meta:pitch"]', 'Farming, in deep space');
await settle(b.page);
await a.page.evaluate(() => window.dispatchEvent(new Event('focus')));
await a.page.waitForTimeout(300);
// Pulls are limited to every 20 s, so a reload is the quick way to ask again.
await a.page.reload();
await a.page.waitForSelector('#view > *');
await settle(a.page);
const aPitch = await a.page.evaluate(() => JSON.parse(localStorage.getItem('gameplanner:data')).projects.find((p) => p.name === 'Space Farm').meta.pitch);
same('an edit on one device reaches the other', aPitch, 'Farming, in deep space');

// --- Conflict: both devices edit the same game; nothing is lost -------------------------------

await a.context.setOffline(true);
await go(a.page, '#/games');
await a.page.locator('.game-card', { hasText: 'Space Farm' }).locator('button:has-text("Open"), a:has-text("Go to GDD")').first().click();
await a.page.waitForFunction(() => window.location.hash === '#/gdd');
await a.page.fill('[data-focus="meta:pitch"]', 'Edited offline on A');
await settle(a.page);
await b.page.fill('[data-focus="meta:pitch"]', 'Edited on B meanwhile');
await settle(b.page);
await a.context.setOffline(false);
await a.page.evaluate(() => window.dispatchEvent(new Event('online')));
const conflictToast = await toastText(a.page);
check('a conflict says the edits were kept as a copy', /kept as/.test(conflictToast), conflictToast);
await settle(a.page);
const aGames = await a.page.evaluate(() => JSON.parse(localStorage.getItem('gameplanner:data')).projects.map((p) => [p.name, p.meta.pitch]).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
same('after a conflict this device has both versions', aGames, [
  ['Dungeon Bakery', ''], ['Space Farm', 'Edited on B meanwhile'], ['Space Farm (this device)', 'Edited offline on A'],
]);
same('and so does the account', await serverNames('alice'), ['Dungeon Bakery', 'Space Farm', 'Space Farm (this device)']);

// --- Deleting travels ------------------------------------------------------------------------

await go(b.page, '#/games');
await b.page.locator('.game-card', { hasText: 'Dungeon Bakery' }).locator('button[aria-label^="Delete"]').click();
await b.page.click('dialog .button.danger');
await settle(b.page);
same('a deleted game leaves the account', await serverNames('alice'), ['Space Farm', 'Space Farm (this device)']);
await a.page.reload();
await a.page.waitForSelector('#view > *');
await settle(a.page);
same('and leaves the other device', await localNames(a.page), ['Space Farm', 'Space Farm (this device)']);

// --- Concept art: pictures go up once, captions travel with the game -------------------------

await a.page.reload();
await a.page.waitForSelector('#view > *');
await addPictures(a.page, [await picture(a.page, 'big.png', 2400, 1200, true), await picture(a.page, 'small.png', 300, 200, false)]);
same('both pictures show', await picturesShowing(a.page), 2);
const aArt = await a.page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem('gameplanner:data'));
  return data.projects.find((p) => p.id === data.currentId).art;
});
check('a big picture is shrunk to 1600 px', aArt[0]?.width === 1600 && aArt[0]?.height === 800, JSON.stringify(aArt[0]));
check('a small one keeps its size', aArt[1]?.width === 300 && aArt[1]?.height === 200, JSON.stringify(aArt[1]));
await a.page.fill('.art-piece >> nth=0 >> textarea.art-caption', 'Hero sketch, version 2');
await settle(a.page);
const aImages = await serverImages('alice');
same('both pictures go up to the account', aImages.map((r) => r.mime), ['image/webp', 'image/png']);
check('the shrunk one is a sensible size', aImages[0]?.size > 1000 && aImages[0]?.size < 1500000, String(aImages[0]?.size));
const serverCaption = (await admin(`select data->'art'->0->>'caption' as c from public.planner_projects where data->>'name' = 'Space Farm'`))[0]?.c;
same('the caption is saved with the game', serverCaption, 'Hero sketch, version 2');

await b.page.reload();
await b.page.waitForSelector('#view > *');
await settle(b.page);
await go(b.page, '#/art');
await b.page.waitForFunction(() => document.querySelectorAll('.art-piece img').length === 2);
await b.page.waitForTimeout(300);
same('the other device gets the pictures', await picturesShowing(b.page), 2);
same('and the caption', await b.page.locator('.art-piece >> nth=0 >> textarea.art-caption').inputValue(), 'Hero sketch, version 2');
await b.page.click('.art-piece >> nth=0 >> .art-open');
await b.page.waitForSelector('dialog .lightbox img');
same('a picture opens bigger, with its caption', await b.page.locator('dialog figcaption').innerText(), 'Hero sketch, version 2');
await b.page.keyboard.press('ArrowRight');
same('the arrow keys go to the next one', await b.page.locator('dialog .lightbox-actions .muted').innerText(), '2 of 2');
await b.page.keyboard.press('Escape');

// Removing a picture lets the account forget it. (Brand-new uploads are kept for 10 minutes in
// case the game using them hasn't arrived yet, so the test makes them older.)
await admin(`update public.planner_images set created_at = now() - interval '1 hour'`);
await b.page.click('.art-piece >> nth=1 >> button[aria-label^="Remove"]');
same('removing a picture leaves one', await b.page.locator('.art-piece').count(), 1);
await settle(b.page);
same('the account lets go of the removed picture', (await serverImages('alice')).map((r) => r.mime), ['image/webp']);

const backup = await a.page.evaluate(async () => (await import('./js/store.js')).makeBackup());
const backupPictures = Object.values(backup.images ?? {});
check('a backup includes the pictures', backupPictures.length >= 1 && backupPictures.every((u) => u.startsWith('data:image/')), JSON.stringify(Object.keys(backup.images ?? {})));

// --- One account across apps, in one browser ---------------------------------------------

const c = await device();
await c.page.goto(`${TRACKER}#/account`);
await c.page.waitForSelector('form.account-form');
await c.page.fill('input[autocomplete=username]', 'alice');
await c.page.fill('input[type=password]', 'password123');
await c.page.click('form.account-form button[type=submit]');
await c.page.waitForFunction(() => window.location.hash === '#/today');
await open(c.page);
await settle(c.page);
same('signed in to Streakle means signed in to Game Planner', await accountLabel(c.page), 'alice');
same('and the games come down with no extra sign-in', await localNames(c.page), ['Space Farm', 'Space Farm (this device)']);

// Signing out in Game Planner signs out of Streakle too.
await go(c.page, '#/account');
await c.page.waitForSelector('button:has-text("Sign out")');
await c.page.click('button:has-text("Sign out")');
await c.page.waitForSelector('#account-label');
await c.page.waitForTimeout(500);
same('after signing out, Game Planner says Sign in', await accountLabel(c.page), 'Sign in');
same('and only a fresh stand-in game is left', await localNames(c.page), ['My game']);
same('and no pictures are left in the browser', await localImageCount(c.page), 0);
await c.page.goto(`${TRACKER}#/today`);
await c.page.waitForSelector('#view > *');
same('Streakle is signed out too', await c.page.locator('#account-label').innerText(), 'Sign in');

// Signing in to Streakle in another tab is noticed by an open Game Planner tab.
const plannerTab = await c.context.newPage();
await plannerTab.goto(`${PLANNER}#/games`);
await plannerTab.waitForSelector('#view > *');
await c.page.goto(`${TRACKER}#/account`);
await c.page.waitForSelector('form.account-form');
await c.page.fill('input[autocomplete=username]', 'alice');
await c.page.fill('input[type=password]', 'password123');
await c.page.click('form.account-form button[type=submit]');
await c.page.waitForFunction(() => window.location.hash === '#/today');
await plannerTab.waitForTimeout(1500);
same('an open Game Planner tab notices a Streakle sign-in', await plannerTab.locator('#account-label').innerText(), 'alice');
same('and its games come down', await localNames(plannerTab), ['Space Farm', 'Space Farm (this device)']);

// --- Game Planner's sign-up is a full Streakle account ---------------------------------------

const d = await device();
await open(d.page);
await addPictures(d.page, [await picture(d.page, 'mood.png', 400, 300, false)]);
await d.page.fill('.art-piece textarea.art-caption', 'Mood board');
await d.page.waitForTimeout(400);
await signUpHere(d.page, 'dana');
await settle(d.page);
same('art made before signing up goes up when the account is made', (await serverImages('dana')).length, 1);
await d.page.goto(`${TRACKER}#/account`);
await d.page.waitForSelector('#view h1');
await d.page.waitForTimeout(500);
check('a Game Planner account is signed in on Streakle', (await d.page.locator('#view').innerText()).includes('Signed in as'));
const friends = await d.page.goto(`${TRACKER}#/friends`).then(() => d.page.waitForTimeout(800)).then(() => d.page.locator('#view').innerText());
check('and has a friend code there', /[0-9A-F]{10}/.test(friends), friends.slice(0, 200));

same('no errors in the console', consoleErrors, []);

await browser.close();
server.close();
console.log(`\n${passed}/${passed + failures.length} passed`);
if (failures.length > 0) process.exit(1);
