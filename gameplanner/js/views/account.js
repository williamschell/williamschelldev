// Account: signing in, creating an account, and managing it. The account is the same one
// Streakle uses, so signing in here signs in there too, and the other way round.

import {
  clearLocalData, joinAccount, leaveAccount, pendingCount, projects, syncNow,
} from '../store.js';
import {
  confirmDialog, el, segmented, toast,
} from '../ui.js';

/** Which form a signed-out person is looking at. Kept across redraws. */
let mode = 'signin';

function field(label, attrs) {
  const input = el('input', { type: 'text', autocomplete: 'off', ...attrs });
  return { input, field: el('label', { class: 'field' }, label, input) };
}

function signedOutView(api, ctx, redraw) {
  const isNew = mode === 'create';
  const username = field('Username', {
    maxLength: 20, autocomplete: 'username', autocapitalize: 'none', spellcheck: false,
  });
  const password = field('Password', {
    type: 'password', autocomplete: isNew ? 'new-password' : 'current-password',
  });
  const again = field('Password again', { type: 'password', autocomplete: 'new-password' });
  const submit = el('button', { type: 'submit', class: 'button primary' }, isNew ? 'Create account' : 'Sign in');

  const onSubmit = async (e) => {
    e.preventDefault();
    const name = username.input.value.trim();
    const problem = api.usernameError(name)
      ?? (isNew ? api.passwordError(password.input.value) : null)
      ?? (isNew && password.input.value !== again.input.value ? 'The two passwords don\'t match.' : null)
      ?? (!isNew && !password.input.value ? 'Enter your password.' : null);
    if (problem) {
      toast(problem);
      return;
    }
    submit.disabled = true;
    try {
      if (isNew) await api.signUp(name, password.input.value);
      else await api.signIn(name, password.input.value);
    } catch (err) {
      console.warn('Game Planner account:', err);
      toast(api.friendlyError(err));
      submit.disabled = false;
      return;
    }
    // Signed in. This browser's games join the account, and the account's games come down.
    submit.textContent = 'Loading your games…';
    await joinAccount();
    const clean = name.toLowerCase();
    toast(isNew ? `Welcome, ${clean}! Your games are saved to your account now.` : `Signed in as ${clean}.`);
    ctx.chrome();
    window.location.hash = '#/games';
  };

  return el('section', { class: 'card' },
    el('h1', {}, 'Your account'),
    el('p', {}, 'Sign in to keep your games in your account, so clearing your browser or switching devices loses nothing.'),
    el('p', { class: 'muted small' }, 'It\'s the same account as Streakle, the game tracker on this site. If you have one there, sign in with it here.'),
    segmented({
      label: 'Sign in or create an account',
      value: mode,
      focusKey: 'account-mode',
      options: [{ value: 'signin', label: 'Sign in' }, { value: 'create', label: 'Create account' }],
      onChange: (value) => {
        mode = value;
        redraw();
      },
    }),
    el('form', { class: 'stack account-form', onsubmit: onSubmit },
      username.field,
      password.field,
      isNew ? again.field : null,
      submit),
    el('p', { class: 'muted small' }, isNew
      ? 'Usernames are 3 to 20 letters, numbers or _. There\'s no email, so pick a password you\'ll remember. If you forget it, ask William to reset it.'
      : 'Forgot your password? There\'s no email, so ask William to reset it.'));
}

function passwordCard(api) {
  const current = el('input', { type: 'password', autocomplete: 'current-password' });
  const fresh = el('input', { type: 'password', autocomplete: 'new-password' });
  const submit = el('button', { type: 'submit', class: 'button small' }, 'Change password');
  return el('section', { class: 'card' },
    el('h2', {}, 'Change your password'),
    el('form', {
      class: 'stack account-form',
      onsubmit: async (e) => {
        e.preventDefault();
        const problem = api.passwordError(fresh.value);
        if (problem) {
          toast(problem);
          return;
        }
        submit.disabled = true;
        try {
          await api.changePassword(current.value, fresh.value);
          current.value = '';
          fresh.value = '';
          toast('Password changed. Any other devices are signed out.');
        } catch (err) {
          toast(api.friendlyError(err));
        }
        submit.disabled = false;
      },
    },
    el('label', { class: 'field' }, 'Current password', current),
    el('label', { class: 'field' }, 'New password', fresh),
    submit));
}

async function signOut(api) {
  await syncNow();
  const unsent = pendingCount();
  if (unsent > 0) {
    const sure = await confirmDialog({
      title: 'Sign out anyway?',
      body: `${unsent === 1 ? 'A change to a game hasn\'t' : `Changes to ${unsent} games haven't`} reached your account yet, probably because you're offline. Signing out removes ${unsent === 1 ? 'it' : 'them'} from this browser.`,
      confirm: 'Sign out',
      danger: true,
    });
    if (!sure) return;
  }
  try {
    await api.signOut();
  } catch (err) {
    console.warn('Game Planner sign out:', err);
  }
  await clearLocalData();
  window.location.hash = '#/gdd';
  window.location.reload();
}

function signedInView(api, account, ctx, redraw) {
  const count = projects().length;
  return [
    el('section', { class: 'card' },
      el('h1', {}, 'Your account'),
      el('p', {}, 'Signed in as ', el('strong', { class: 'username' }, account.username), '.'),
      el('p', { class: 'muted small' }, `Your ${count === 1 ? 'game is' : `${count} games are`} saved to your account. Sign in with the same username on any device to get them back. Nobody else can see them.`),
      el('p', { class: 'muted small' }, 'This is also your Streakle account, so signing out here signs you out there too. Your name on Streakle\'s boards and your friends are set ', el('a', { href: '../gametracker/#/account' }, 'in Streakle'), '.'),
      el('button', { type: 'button', class: 'button', onclick: () => signOut(api) }, 'Sign out')),
    passwordCard(api),
    el('section', { class: 'card' },
      el('h2', {}, 'Delete your account'),
      el('p', { class: 'muted small' }, 'Deletes your account from the server, with everything in it: your games here and your Streakle scores and friends. Your games stay in this browser until you clear it.'),
      el('button', {
        type: 'button',
        class: 'button danger small',
        onclick: async () => {
          const sure = await confirmDialog({
            title: 'Delete your account?',
            body: 'Your account, the games saved in it, and your Streakle scores and friendships will be gone for good, and your username will be free for someone else.',
            confirm: 'Delete',
            danger: true,
          });
          if (!sure) return;
          try {
            await api.deleteAccount();
            await leaveAccount();
            toast('Your account is deleted. Your games are still in this browser.');
            ctx.chrome();
            redraw();
          } catch (err) {
            toast(api.friendlyError(err));
          }
        },
      }, 'Delete my account')),
  ];
}

/**
 * @param {HTMLElement} host
 * @param {{ chrome: () => void, isCurrent: () => boolean }} ctx
 */
export async function renderAccount(host, ctx) {
  host.replaceChildren(el('p', { class: 'muted' }, 'Loading…'));
  const api = await import('../api.js');
  if (!ctx.isCurrent()) return;
  if (!api.isConfigured) {
    host.replaceChildren(el('section', { class: 'card' },
      el('h1', {}, 'Your account'),
      el('p', { class: 'notice' }, 'Accounts aren\'t set up here, so your games are kept in this browser only. Save a backup from Export now and then.')));
    return;
  }

  const redraw = async () => {
    try {
      const account = await api.getAccount();
      if (!ctx.isCurrent()) return;
      ctx.chrome();
      host.replaceChildren(...(account
        ? signedInView(api, account, ctx, redraw)
        : [signedOutView(api, ctx, redraw)]));
    } catch (err) {
      console.warn('Game Planner account:', err);
      if (ctx.isCurrent()) host.replaceChildren(el('p', { class: 'notice' }, api.friendlyError(err)));
    }
  };
  await redraw();
}
