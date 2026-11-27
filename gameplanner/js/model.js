// The planner's data: games, their design docs and their to-do cards.
// Pure: no DOM, no storage and no network.

export const DISCIPLINES = [
  { id: 'art', label: 'Art' },
  { id: 'programming', label: 'Programming' },
  { id: 'design', label: 'Design' },
  { id: 'audio', label: 'Audio' },
];

export const COLUMNS = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo', label: 'To do' },
  { id: 'doing', label: 'Doing' },
  { id: 'done', label: 'Done' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low' },
  { id: 'normal', label: 'Normal' },
  { id: 'high', label: 'High' },
];

export const STAGES = ['Idea', 'Prototype', 'Vertical slice', 'Production', 'Polish', 'Released'];

/** The sections every new design doc starts with. Hints show as placeholder text. */
export const GDD_TEMPLATE = [
  { title: 'Concept', hint: 'What is the game, in a paragraph? Why is it worth making?' },
  { title: 'Core loop', hint: 'What does the player do over and over? Second to second, minute to minute, session to session.' },
  { title: 'Mechanics', hint: 'The rules and systems: movement, combat, crafting, scoring, failure…' },
  { title: 'Controls', hint: 'Which inputs do what, on each platform.' },
  { title: 'Story & setting', hint: 'Where and when it takes place, and what happens.' },
  { title: 'Characters', hint: 'Who the player is, and who they meet.' },
  { title: 'Levels & world', hint: 'How the world is laid out and how the player moves through it.' },
  { title: 'Progression', hint: 'How the player grows, unlocks things and is rewarded. The difficulty curve.' },
  { title: 'Art direction', hint: 'Style, palette, references, resolution, animation.' },
  { title: 'Audio direction', hint: 'Music style, sound effects, voice, references.' },
  { title: 'UI & UX', hint: 'Menus, HUD, onboarding, accessibility.' },
  { title: 'Scope & milestones', hint: 'What\'s in the first playable, the vertical slice and 1.0. What gets cut.' },
  { title: 'Notes', hint: 'Anything else: inspirations, open questions, ideas for later.' },
];

export const META_FIELDS = [
  { id: 'pitch', label: 'One-line pitch', placeholder: 'A cozy farming game where the crops fight back' },
  { id: 'genre', label: 'Genre', placeholder: 'Roguelite, puzzle, platformer…' },
  { id: 'platforms', label: 'Platforms', placeholder: 'PC, web, Switch…' },
  { id: 'audience', label: 'Who it\'s for', placeholder: 'Players who like…' },
  { id: 'engine', label: 'Engine & tools', placeholder: 'Godot, Unity, Aseprite, FMOD…' },
];

export const LIMITS = {
  name: 60, title: 140, notes: 4000, sectionTitle: 80, sectionBody: 100000, meta: 300, cards: 2000, sections: 100,
  art: 200, caption: 1000,
};

/**
 * True for an id the server accepts for a game or a picture.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isSafeId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(value);
}

/**
 * A fresh id. Random, so two devices never hand out the same one.
 * @returns {string}
 */
export function makeId() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * The label for an id from one of the lists above.
 * @param {{ id: string, label: string }[]} list
 * @param {string} id
 * @returns {string}
 */
export function labelOf(list, id) {
  return list.find((item) => item.id === id)?.label ?? id;
}

/**
 * True for a real calendar date written YYYY-MM-DD.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
const oneOf = (value, list, fallback) => (list.some((item) => item.id === value) ? value : fallback);
const time = (value) => (Number.isFinite(value) && value > 0 ? value : 0);
const idOr = (value) => (typeof value === 'string' && value.length > 0 && value.length <= 64 ? value : makeId());

/**
 * Tidies a game's name. Empty means no usable name.
 * @param {unknown} name
 * @returns {string}
 */
export function cleanName(name) {
  return text(name, 200).replace(/\s+/g, ' ').trim().slice(0, LIMITS.name);
}

/**
 * A card from anywhere (the editor, a backup file), made safe. Null if it has no title.
 * @param {any} raw
 * @returns {object|null}
 */
export function cleanCard(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = text(raw.title, 1000).replace(/\s+/g, ' ').trim().slice(0, LIMITS.title);
  if (!title) return null;
  return {
    id: idOr(raw.id),
    title,
    notes: text(raw.notes, LIMITS.notes),
    discipline: oneOf(raw.discipline, DISCIPLINES, 'design'),
    column: oneOf(raw.column, COLUMNS, 'todo'),
    priority: oneOf(raw.priority, PRIORITIES, 'normal'),
    due: isDateString(raw.due) ? raw.due : '',
    createdAt: time(raw.createdAt),
    updatedAt: time(raw.updatedAt),
  };
}

/**
 * A design doc section, made safe. Null if it isn't one.
 * @param {any} raw
 * @returns {object|null}
 */
export function cleanSection(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: idOr(raw.id),
    title: text(raw.title, LIMITS.sectionTitle),
    hint: text(raw.hint, 300),
    body: text(raw.body, LIMITS.sectionBody),
  };
}

/**
 * A piece of concept art: a caption, and the id of its picture, which is stored separately
 * (in this browser, and in the account when signed in). Null if it has no usable picture id.
 * @param {any} raw
 * @returns {object|null}
 */
export function cleanArt(raw) {
  if (!raw || typeof raw !== 'object' || !isSafeId(raw.image)) return null;
  const size = (value) => (Number.isInteger(value) && value > 0 && value <= 20000 ? value : 0);
  return {
    id: idOr(raw.id),
    image: raw.image,
    caption: text(raw.caption, LIMITS.caption),
    width: size(raw.width),
    height: size(raw.height),
    createdAt: time(raw.createdAt),
  };
}

/**
 * Every picture id the games use.
 * @param {object[]} projects
 * @returns {Set<string>}
 */
export function imagesUsed(projects) {
  return new Set(projects.flatMap((p) => (p.art ?? []).map((a) => a.image)));
}

/**
 * A whole game, made safe. Null if it isn't one.
 * @param {any} raw
 * @returns {object|null}
 */
export function cleanProject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = cleanName(raw.name) || 'Untitled game';
  const meta = { stage: STAGES.includes(raw.meta?.stage) ? raw.meta.stage : STAGES[0] };
  for (const field of META_FIELDS) meta[field.id] = text(raw.meta?.[field.id], LIMITS.meta);
  const seen = new Set();
  const unique = (item) => {
    if (!item) return false;
    if (seen.has(item.id)) item.id = makeId();
    seen.add(item.id);
    return true;
  };
  return {
    id: idOr(raw.id),
    name,
    createdAt: time(raw.createdAt),
    updatedAt: time(raw.updatedAt),
    meta,
    sections: (Array.isArray(raw.sections) ? raw.sections : []).slice(0, LIMITS.sections).map(cleanSection).filter(unique),
    cards: (Array.isArray(raw.cards) ? raw.cards : []).slice(0, LIMITS.cards).map(cleanCard).filter(unique),
    art: (Array.isArray(raw.art) ? raw.art : []).slice(0, LIMITS.art).map(cleanArt).filter(unique),
  };
}

/**
 * Everything the planner keeps, made safe. Always returns a usable shape.
 * @param {any} raw
 * @returns {{ projects: object[], currentId: string|null }}
 */
export function cleanData(raw) {
  const seen = new Set();
  const projects = (Array.isArray(raw?.projects) ? raw.projects : []).map(cleanProject).filter((project) => {
    if (!project) return false;
    if (seen.has(project.id)) project.id = makeId();
    seen.add(project.id);
    return true;
  });
  const currentId = projects.some((p) => p.id === raw?.currentId) ? raw.currentId : (projects[0]?.id ?? null);
  return { projects, currentId };
}

/**
 * A new game with the design doc template filled in and no cards.
 * @param {string} name
 * @param {number} [now]
 * @returns {object}
 */
export function newProject(name, now = Date.now()) {
  return cleanProject({
    id: makeId(),
    name,
    createdAt: now,
    updatedAt: now,
    meta: {},
    sections: GDD_TEMPLATE.map((s) => ({ id: makeId(), title: s.title, hint: s.hint, body: '' })),
    cards: [],
    art: [],
  });
}

/**
 * Moves a card to a column, just before another card, or to the end of the column.
 * The order of the array is the order on the board. Returns a new array.
 * @param {object[]} cards
 * @param {string} id
 * @param {string} column
 * @param {string|null} [beforeId]
 * @returns {object[]}
 */
export function placeCard(cards, id, column, beforeId = null) {
  const card = cards.find((c) => c.id === id);
  if (!card || beforeId === id) return cards;
  const rest = cards.filter((c) => c.id !== id);
  const moved = { ...card, column: oneOf(column, COLUMNS, card.column) };
  const at = beforeId ? rest.findIndex((c) => c.id === beforeId) : -1;
  if (at === -1) rest.push(moved);
  else rest.splice(at, 0, moved);
  return rest;
}

/**
 * Swaps a card with its neighbour above or below, counting only the cards that are showing.
 * Returns a new array, or the same one if there's nowhere to go.
 * @param {object[]} cards
 * @param {string} id
 * @param {-1|1} dir
 * @param {(card: object) => boolean} [isShown]
 * @returns {object[]}
 */
export function shiftCard(cards, id, dir, isShown = () => true) {
  const card = cards.find((c) => c.id === id);
  if (!card) return cards;
  const column = cards.filter((c) => c.column === card.column && (c.id === id || isShown(c)));
  const neighbour = column[column.findIndex((c) => c.id === id) + dir];
  if (!neighbour) return cards;
  const rest = cards.filter((c) => c.id !== id);
  const at = rest.findIndex((c) => c.id === neighbour.id);
  rest.splice(dir < 0 ? at : at + 1, 0, card);
  return rest;
}

/**
 * The column next to this one, or null at either end.
 * @param {string} column
 * @param {-1|1} dir
 * @returns {string|null}
 */
export function nextColumn(column, dir) {
  const i = COLUMNS.findIndex((c) => c.id === column);
  return COLUMNS[i + dir]?.id ?? null;
}

/**
 * How many cards are done.
 * @param {object[]} cards
 * @returns {{ done: number, total: number }}
 */
export function progressOf(cards) {
  return { done: cards.filter((c) => c.column === 'done').length, total: cards.length };
}

/**
 * True when a card that isn't done is past its due date.
 * @param {object} card
 * @param {string} today YYYY-MM-DD
 * @returns {boolean}
 */
export function isOverdue(card, today) {
  return Boolean(card.due) && card.column !== 'done' && card.due < today;
}

/**
 * Counts words, for the design doc's table of contents.
 * @param {string} body
 * @returns {number}
 */
export function wordCount(body) {
  const words = String(body).trim().match(/\S+/g);
  return words ? words.length : 0;
}

// Daily tasks: a few to-dos picked for today, like a daily puzzle but with work.

/** How many to-dos a new day starts with. */
export const DAILY_COUNT = 3;

/**
 * A date some days from another, both YYYY-MM-DD.
 * @param {string} date
 * @param {number} days
 * @returns {string}
 */
export function addDays(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * A repeatable random number source from a string, so a day's picks are the same in every tab.
 * @param {string} seed
 * @returns {() => number} numbers from 0 up to 1
 */
export function seededRandom(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * How likely a to-do is to be picked: what's in progress, important or due soon comes up more.
 * Done to-dos are never picked.
 * @param {object} card
 * @param {string} today YYYY-MM-DD
 * @returns {number}
 */
export function dailyWeight(card, today) {
  if (card.column === 'done') return 0;
  const column = { backlog: 1, todo: 2, doing: 3 }[card.column] ?? 1;
  const priority = { low: 0.6, normal: 1, high: 2 }[card.priority] ?? 1;
  const soon = card.due && card.due <= addDays(today, 3) ? 2 : 1;
  return column * priority * soon;
}

/**
 * Picks to-dos at random, weighted by dailyWeight, never the same one twice and never one
 * in `exclude`. Returns fewer if there aren't enough.
 * @param {object[]} cards
 * @param {number} count
 * @param {string} seed
 * @param {string} today YYYY-MM-DD
 * @param {string[]} [exclude] ids not to pick
 * @returns {string[]} card ids
 */
export function pickDaily(cards, count, seed, today, exclude = []) {
  const random = seededRandom(seed);
  const pool = cards
    .filter((c) => !exclude.includes(c.id))
    .map((c) => ({ id: c.id, weight: dailyWeight(c, today) }))
    .filter((c) => c.weight > 0);
  const picked = [];
  while (picked.length < count && pool.length) {
    let roll = random() * pool.reduce((sum, c) => sum + c.weight, 0);
    let i = 0;
    while (i < pool.length - 1 && roll >= pool[i].weight) {
      roll -= pool[i].weight;
      i += 1;
    }
    picked.push(pool.splice(i, 1)[0].id);
  }
  return picked;
}

/**
 * How many days in a row, ending today or yesterday, have a finished daily task.
 * @param {string[]} days YYYY-MM-DD dates with at least one done
 * @param {string} today YYYY-MM-DD
 * @returns {number}
 */
export function dailyStreak(days, today) {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (set.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}
