// Entry point: routes, theme, the top bar, and keeping the account in step.

import { BACKEND_CONFIGURED } from './js/config.js';
import { startRouter } from './js/router.js';
import {
  currentProject, initStore, onExternalChange, onStorageError, syncNow, writeSetting,
} from './js/store.js';
import { icon, toast } from './js/ui.js';
import { renderAccount } from './js/views/account.js';
import { renderArt } from './js/views/art.js';
import { renderBoard } from './js/views/board.js';
import { renderDaily } from './js/views/daily.js';
import { renderExport } from './js/views/export.js';
import { renderGames } from './js/views/games.js';
import { renderGdd } from './js/views/gdd.js';

const VIEWS = {
  gdd: renderGdd,
  todos: renderBoard,
  daily: renderDaily,
  art: renderArt,
  export: renderExport,
  games: renderGames,
  account: renderAccount,
};

const TITLES = {
  gdd: 'Design doc', todos: 'To-dos', daily: 'Daily tasks', art: 'Concept art', export: 'Export', games: 'Games', account: 'Account',
};

// Streakle's key, shared by every app on the site: which account this browser is signed in to.
const ACCOUNT_KEY = 'gametracker:account';

const host = document.getElementById('view');
let currentRoute = { name: 'gdd', params: {} };
let renderId = 0;

/** Who's signed in, from what this browser remembers, without a request. */
function signedInName() {
  try {
    const name = JSON.parse(localStorage.getItem(ACCOUNT_KEY))?.username;
    return typeof name === 'string' ? name : null;
  } catch {
    return null;
  }
}

/** The tabs, the open game's name and the page title. */
function drawChrome() {
  const { name } = currentProject();
  for (const tab of document.querySelectorAll('.tab')) {
    if (tab.dataset.route === currentRoute.name) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  const link = document.getElementById('project-link');
  document.getElementById('project-label').textContent = name;
  link.setAttribute('aria-label', `Open game: ${name}. Switch games`);
  if (currentRoute.name === 'games') link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
  document.title = `${TITLES[currentRoute.name]} · ${name} · Game Planner`;

  const account = document.getElementById('account-link');
  const username = BACKEND_CONFIGURED ? signedInName() : null;
  account.hidden = !BACKEND_CONFIGURED;
  document.getElementById('account-label').textContent = username ?? 'Sign in';
  account.setAttribute('aria-label', username ? `Account, signed in as ${username}` : 'Sign in to save your games to an account');
  if (currentRoute.name === 'account') account.setAttribute('aria-current', 'page');
  else account.removeAttribute('aria-current');
}

function render() {
  renderId += 1;
  const id = renderId;
  document.body.dataset.view = currentRoute.name;
  drawChrome();
  VIEWS[currentRoute.name](host, { params: currentRoute.params, chrome: drawChrome, isCurrent: () => id === renderId });
}

/** Redraws after the games changed elsewhere, unless someone is typing or in a dialog here. */
function redrawIfSafe() {
  const active = document.activeElement;
  const typing = host.contains(active) && active.matches('input, textarea');
  if (typing || document.querySelector('dialog[open]') || currentRoute.name === 'account') drawChrome();
  else render();
}

function setupTheme() {
  const button = document.getElementById('theme-toggle');
  const isDark = () => {
    const theme = document.documentElement.dataset.theme;
    if (theme) return theme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  };
  const draw = () => button.replaceChildren(icon(isDark() ? 'sun' : 'moon'));
  button.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    writeSetting('theme', next);
    draw();
  });
  draw();
}

function start() {
  onStorageError((message) => toast(message));
  setupTheme();
  initStore();
  // Another tab saved, or another device's changes came in through the account.
  onExternalChange(redrawIfSafe);
  startRouter((route) => {
    const changed = route.name !== currentRoute.name;
    currentRoute = route;
    render();
    if (changed) window.scrollTo(0, 0);
  });

  // Signed in, other devices' changes come down when the page opens and when it's come back to.
  // This also notices signing in or out in Streakle, which shares the account.
  syncNow({ pull: true, force: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncNow({ pull: true });
  });
  window.addEventListener('focus', () => syncNow({ pull: true }));
  window.addEventListener('online', () => syncNow());
  window.addEventListener('storage', (e) => {
    if (e.key !== ACCOUNT_KEY) return;
    drawChrome();
    syncNow({ pull: true, force: true });
  });
}

start();
