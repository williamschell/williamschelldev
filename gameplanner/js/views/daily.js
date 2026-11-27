// Daily tasks: a few to-dos from the open game picked for today, like a daily puzzle but with
// work. Tick them off, add another, or shuffle the ones that don't feel right today.
// Which ones were picked is kept in this browser only (setting `daily`), one entry per game.
// Ticking one off really does move it to Done on the board.

import {
  COLUMNS, DAILY_COUNT, DISCIPLINES, PRIORITIES, dailyStreak, isOverdue, labelOf, pickDaily, seededRandom,
} from '../model.js';
import {
  currentProject, moveCard, projects, readSetting, writeSetting,
} from '../store.js';
import {
  el, formatDate, icon, iconButton, redrawKeepingFocus, toast, today,
} from '../ui.js';

const PEP_TALKS = [
  'Three small quests. You\'ve got this.',
  'Today\'s puzzle: get these done.',
  'No pressure. Well, a little pressure.',
  'Pick one and start. The rest follows.',
  'Small steps still ship games.',
  'The dice have spoken.',
  'Fresh from the pile, just for you.',
  'Future you says thanks.',
];

const DONE_CHEERS = [
  'All done! Go play something.',
  'Clean sweep. Take a bow.',
  'Every one ticked off. Nice!',
  'That\'s today handled. Roll for more if you\'re on a roll.',
];

/** How many days of history to keep for the streak. */
const KEEP_DAYS = 400;

/**
 * Today's picks for a game, starting a new day's if the date changed.
 * @returns {{ date: string, picks: string[], from: Record<string, string>, rolls: number, days: string[] }}
 */
function loadDay(project, date) {
  const all = readSetting('daily', {});
  const saved = all && typeof all === 'object' ? all[project.id] : null;
  const days = Array.isArray(saved?.days) ? saved.days.filter((d) => typeof d === 'string').slice(-KEEP_DAYS) : [];
  const ids = new Set(project.cards.map((c) => c.id));
  if (saved?.date === date && Array.isArray(saved.picks)) {
    const picks = [...new Set(saved.picks)].filter((id) => ids.has(id));
    const from = saved.from && typeof saved.from === 'object' ? saved.from : {};
    const day = {
      date, picks, from, rolls: Number.isInteger(saved.rolls) ? saved.rolls : 0, days,
    };
    // Nothing was there to pick earlier today, but there is now.
    if (picks.length === 0) day.picks = pickDaily(project.cards, DAILY_COUNT, `${project.id}:${date}:${day.rolls}`, date);
    return day;
  }
  return {
    date, picks: pickDaily(project.cards, DAILY_COUNT, `${project.id}:${date}`, date), from: {}, rolls: 0, days,
  };
}

function saveDay(projectId, day) {
  const all = readSetting('daily', {});
  const live = new Set(projects().map((p) => p.id));
  const next = {};
  // Games that were deleted lose their daily tasks too.
  for (const [id, value] of Object.entries(all && typeof all === 'object' ? all : {})) if (live.has(id)) next[id] = value;
  next[projectId] = day;
  writeSetting('daily', next);
}

/**
 * @param {HTMLElement} host
 */
export function renderDaily(host) {
  const draw = (focus) => redrawKeepingFocus(host, build, focus);

  /** Everything the actions below need, read fresh each time. */
  function current() {
    const project = currentProject();
    const date = today();
    const day = loadDay(project, date);
    const byId = new Map(project.cards.map((c) => [c.id, c]));
    const cards = day.picks.map((id) => byId.get(id));
    return {
      project, date, day, cards,
    };
  }

  /** Records whether today counts toward the streak, then saves. */
  function commit(project, day, cards) {
    const anyDone = cards.some((c) => c.column === 'done');
    const days = day.days.filter((d) => d !== day.date);
    if (anyDone) days.push(day.date);
    day.days = days.slice(-KEEP_DAYS);
    saveDay(project.id, day);
  }

  function toggle(id, checked) {
    const { project, day } = current();
    const card = project.cards.find((c) => c.id === id);
    if (!card) return;
    if (checked && card.column !== 'done') {
      day.from[id] = card.column;
      moveCard(id, 'done');
    } else if (!checked && card.column === 'done') {
      moveCard(id, COLUMNS.some((c) => c.id === day.from[id] && c.id !== 'done') ? day.from[id] : 'doing');
      delete day.from[id];
    }
    const after = current();
    commit(after.project, day, after.cards);
    draw(`check:${id}`);
    if (checked && after.cards.every((c) => c.column === 'done')) {
      toast(DONE_CHEERS[Math.floor(Math.random() * DONE_CHEERS.length)]);
    }
  }

  function swap(id) {
    const { project, date, day } = current();
    day.rolls += 1;
    const [fresh] = pickDaily(project.cards, 1, `${project.id}:${date}:swap:${day.rolls}`, date, day.picks);
    if (!fresh) {
      toast('Nothing else on the board to swap in.');
      return;
    }
    day.picks = day.picks.map((p) => (p === id ? fresh : p));
    saveDay(project.id, day);
    draw(`swap:${fresh}`);
  }

  function shuffle() {
    const { project, date, day, cards } = current();
    const open = cards.filter((c) => c.column !== 'done').map((c) => c.id);
    day.rolls += 1;
    const seed = `${project.id}:${date}:shuffle:${day.rolls}`;
    // New faces first; if the board runs short, old ones can come back.
    let fresh = pickDaily(project.cards, open.length, seed, date, day.picks);
    if (fresh.length < open.length) {
      const doneIds = day.picks.filter((id) => !open.includes(id));
      fresh = fresh.concat(pickDaily(project.cards, open.length - fresh.length, `${seed}:again`, date, [...doneIds, ...fresh]));
    }
    if (fresh.every((id) => open.includes(id))) {
      toast('Those are the only ones left on the board.');
      return;
    }
    let i = 0;
    day.picks = day.picks.map((id) => (open.includes(id) ? fresh[i++] ?? id : id));
    day.picks = [...new Set(day.picks)];
    saveDay(project.id, day);
    draw('shuffle');
  }

  function more() {
    const { project, date, day } = current();
    day.rolls += 1;
    const [fresh] = pickDaily(project.cards, 1, `${project.id}:${date}:more:${day.rolls}`, date, day.picks);
    if (!fresh) return;
    day.picks.push(fresh);
    saveDay(project.id, day);
    draw(`check:${fresh}`);
  }

  function task(card, date, day) {
    const done = card.column === 'done';
    const overdue = isOverdue(card, date);
    const where = done ? day.from[card.id] : card.column;
    const checkbox = el('input', {
      type: 'checkbox',
      checked: done,
      'data-focus': `check:${card.id}`,
      onchange: (e) => toggle(card.id, e.target.checked),
    });
    return el('li', {
      class: `task daily-task task-${card.discipline} priority-${card.priority}${done ? ' done' : ''}`,
      'data-focus-home': 'input',
    },
    el('label', { class: 'daily-check' },
      checkbox,
      el('span', { class: 'daily-box', 'aria-hidden': 'true' }, icon('check')),
      el('span', { class: 'daily-text' },
        el('span', { class: 'task-kind' }, labelOf(DISCIPLINES, card.discipline)),
        el('span', { class: 'task-title' }, card.title),
        el('span', { class: 'task-meta' },
          where ? el('span', {}, done ? `was in ${labelOf(COLUMNS, where)}` : `in ${labelOf(COLUMNS, where)}`) : el('span', {}, 'on the board'),
          card.priority !== 'normal' ? el('span', { class: 'tag' }, `${labelOf(PRIORITIES, card.priority).toLowerCase()} priority`) : null,
          card.due ? el('span', { class: overdue ? 'due overdue' : 'due' }, icon('calendar'), overdue ? `overdue, ${formatDate(card.due)}` : formatDate(card.due)) : null))),
    done ? null : el('div', { class: 'daily-actions' },
      iconButton('dice', `Swap “${card.title}” for a different to-do`, () => swap(card.id), { 'data-focus': `swap:${card.id}` })));
  }

  function build() {
    const { project, date, day, cards } = current();
    // Save straight away so a new day's picks stay put, even before anything is ticked.
    saveDay(project.id, day);

    const done = cards.filter((c) => c.column === 'done').length;
    const pct = cards.length ? Math.round((done / cards.length) * 100) : 0;
    const streak = dailyStreak(day.days, date);
    const leftToAdd = project.cards.some((c) => c.column !== 'done' && !day.picks.includes(c.id));
    const random = seededRandom(`${project.id}:${date}:pep`);
    const pep = PEP_TALKS[Math.floor(random() * PEP_TALKS.length)];
    const allDone = cards.length > 0 && done === cards.length;

    const head = el('section', { class: 'card board-head' },
      el('div', { class: 'view-head' },
        el('h1', {}, 'Daily tasks'),
        el('span', { class: 'head-stats' }, cards.length ? `${done} of ${cards.length} done` : formatDate(date))),
      cards.length ? el('div', {
        class: 'progress', role: 'progressbar', 'aria-label': 'Done today', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct,
      }, el('span', { style: `width: ${pct}%` })) : null,
      el('p', { class: 'daily-sub' },
        el('span', { class: 'muted' }, cards.length ? `${formatDate(date)} · ${pep}` : 'A few to-dos picked for you each day, for when you don\'t know where to start.'),
        streak > 0 ? el('span', { class: 'tag daily-streak' }, `${streak} day${streak === 1 ? '' : 's'} in a row`) : null));

    if (!cards.length) {
      return [head, el('p', { class: 'notice' },
        'There\'s nothing left on the board to pick from. ',
        el('a', { href: '#/todos' }, 'Add some to-dos'),
        ' and come back for today\'s picks.')];
    }

    return [
      head,
      el('ul', { class: 'daily-list', 'aria-label': 'Today\'s tasks' }, ...cards.map((card) => task(card, date, day))),
      allDone ? el('p', { class: 'notice daily-cheer' }, DONE_CHEERS[Math.floor(random() * DONE_CHEERS.length)]) : null,
      el('div', { class: 'row daily-controls' },
        el('button', {
          type: 'button', class: 'sticky-button', 'data-focus': 'more', disabled: !leftToAdd, onclick: more,
        }, icon('plus'), leftToAdd ? 'Add one more' : 'Nothing left to add'),
        allDone ? null : el('button', {
          type: 'button', class: 'button', 'data-focus': 'shuffle', onclick: shuffle,
        }, icon('dice'), 'Not feeling these? Shuffle'),
        el('a', { class: 'button small daily-board-link', href: '#/todos' }, 'See the board')),
      el('p', { class: 'muted small' }, 'Ticking one off moves it to Done on the board. Unticking puts it back.'),
    ].filter(Boolean);
  }

  draw();
}
