// Concept art: pictures pinned to the page like photos, each with a caption. Pictures come in
// with the button, by dropping files on the page, or by pasting.

import { LIMITS } from '../model.js';
import {
  addArt, currentProject, moveArt, removeArt, restoreArt, setArtCaption, syncedAccount,
} from '../store.js';
import { imageUrl } from '../images.js';
import {
  autoGrow, el, icon, iconButton, openDialog, redrawKeepingFocus, toast,
} from '../ui.js';

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp';

/** The paste handler for whichever art view is showing. One listener for the whole page. */
let onPaste = null;
document.addEventListener('paste', (e) => onPaste?.(e));

/** Files that are pictures, from a drop or a paste. @param {DataTransfer|null} transfer */
function picturesIn(transfer) {
  return [...(transfer?.files ?? [])].filter((f) => f.type.startsWith('image/'));
}

/**
 * Shows a picture as big as the screen allows, with its caption. The arrows go through the rest.
 * @param {object[]} art
 * @param {number} start
 */
function showLarge(art, start) {
  let at = start;
  const figure = el('figure', { class: 'lightbox' });
  const counter = el('span', { class: 'muted small' });
  const prev = el('button', { type: 'button', class: 'button small', onclick: () => go(-1) }, icon('left'), 'Previous');
  const next = el('button', { type: 'button', class: 'button small', onclick: () => go(1) }, 'Next', icon('right'));

  function draw() {
    const piece = art[at];
    const img = el('img', { alt: piece.caption || `Concept art ${at + 1}`, width: piece.width || null, height: piece.height || null });
    imageUrl(piece.image).then((url) => {
      if (url) img.src = url;
      else img.replaceWith(el('p', { class: 'art-missing' }, 'This picture isn\'t on this device yet.'));
    });
    figure.replaceChildren(img, piece.caption.trim() ? el('figcaption', {}, piece.caption) : null);
    counter.textContent = `${at + 1} of ${art.length}`;
    prev.disabled = at === 0;
    next.disabled = at === art.length - 1;
  }

  function go(dir) {
    at = Math.max(0, Math.min(art.length - 1, at + dir));
    draw();
  }

  draw();
  return openDialog((close) => {
    const keys = (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    queueMicrotask(() => figure.closest('dialog')?.addEventListener('keydown', keys));
    return [
      figure,
      el('div', { class: 'dialog-actions lightbox-actions' },
        art.length > 1 ? counter : null,
        art.length > 1 ? prev : null,
        art.length > 1 ? next : null,
        el('button', { type: 'button', class: 'button primary', onclick: () => close() }, 'Close')),
    ];
  }, { label: 'Concept art', wide: true });
}

/**
 * @param {HTMLElement} host
 * @param {{ chrome: () => void, isCurrent: () => boolean }} ctx
 */
export function renderArt(host, ctx) {
  const draw = (focus) => redrawKeepingFocus(host, build, focus);
  let busy = false;

  async function add(files) {
    if (files.length === 0) return;
    if (busy) {
      toast('Still adding the last pictures. Try again in a moment.');
      return;
    }
    busy = true;
    if (ctx.isCurrent()) draw();
    toast(files.length === 1 ? 'Adding the picture…' : `Adding ${files.length} pictures…`);
    let added = 0;
    let last = null;
    for (const file of files) {
      const result = await addArt(file);
      if (typeof result === 'string') toast(result);
      else {
        added += 1;
        last = result;
      }
    }
    busy = false;
    if (!ctx.isCurrent()) return;
    draw(last ? `caption:${last.id}` : 'add-art');
    if (added > 1) toast(`Added ${added} pictures.`);
    else if (added === 1) toast('Added. Write a caption under it.');
  }

  onPaste = (e) => {
    if (!ctx.isCurrent()) return;
    const files = picturesIn(e.clipboardData);
    if (files.length === 0) return;
    e.preventDefault();
    add(files);
  };

  function remove(piece) {
    const removed = removeArt(piece.id);
    if (!removed) return;
    draw('add-art');
    toast('Removed the picture.', {
      action: 'Undo',
      onAction: () => {
        restoreArt(removed);
        draw(`caption:${piece.id}`);
      },
    });
  }

  function pieceItem(piece, index, art) {
    const label = piece.caption.trim() || `Concept art ${index + 1}`;
    const img = el('img', {
      alt: piece.caption.trim() || `Concept art ${index + 1}, no caption yet`,
      width: piece.width || null,
      height: piece.height || null,
      loading: 'lazy',
      decoding: 'async',
    });
    const frame = el('button', {
      type: 'button',
      class: 'art-open',
      title: 'Show bigger',
      'aria-label': `Show bigger: ${label}`,
      'data-focus': `open:${piece.id}`,
      onclick: () => showLarge(art, index),
    }, img);
    imageUrl(piece.image).then((url) => {
      if (url) {
        img.src = url;
        return;
      }
      img.replaceWith(el('span', { class: 'art-missing' }, syncedAccount()
        ? 'This picture is still coming from your account.'
        : 'This picture isn\'t in this browser.'));
    });

    const caption = el('textarea', {
      class: 'art-caption',
      rows: 1,
      maxLength: LIMITS.caption,
      value: piece.caption,
      placeholder: 'Write a caption…',
      'aria-label': `Caption for concept art ${index + 1}`,
      'data-focus': `caption:${piece.id}`,
      oninput: (e) => setArtCaption(piece.id, e.target.value),
    });
    autoGrow(caption);

    return el('li', { class: 'art-piece', 'data-focus-home': '.art-caption' },
      frame,
      caption,
      el('div', { class: 'art-tools' },
        iconButton('left', 'Move earlier', () => {
          moveArt(piece.id, -1);
          draw(`left:${piece.id}`);
        }, { disabled: index === 0, 'data-focus': `left:${piece.id}` }),
        iconButton('trash', `Remove ${label}`, () => remove(piece)),
        iconButton('right', 'Move later', () => {
          moveArt(piece.id, 1);
          draw(`right:${piece.id}`);
        }, { disabled: index === art.length - 1, 'data-focus': `right:${piece.id}` })));
  }

  function build() {
    const project = currentProject();
    const { art } = project;
    const input = el('input', {
      type: 'file', accept: ACCEPT, multiple: true, hidden: true,
    });
    input.addEventListener('change', () => {
      const files = [...input.files];
      input.value = '';
      add(files);
    });

    const view = el('div', { class: 'art-view' },
      el('section', { class: 'card' },
        el('div', { class: 'view-head' },
          el('h1', {}, 'Concept art'),
          el('span', { class: 'head-stats' }, art.length === 1 ? '1 picture' : `${art.length} pictures`)),
        el('p', { class: 'muted small' }, 'Sketches, mood boards, references: anything that shows how the game should look. Add pictures with the button, drop them on the page, or paste them. Big ones are shrunk to 1600 px.'),
        el('div', { class: 'row' },
          el('button', {
            type: 'button',
            class: 'sticky-button add-art',
            'data-focus': 'add-art',
            disabled: busy,
            onclick: () => input.click(),
          }, icon('plus'), busy ? 'Adding…' : 'Add pictures'),
          input)),
      art.length === 0
        ? el('p', { class: 'notice' }, `No concept art for ${project.name} yet. Pictures you add are pinned here with a caption.`)
        : el('ul', { class: 'art-wall', 'aria-label': 'Concept art' }, ...art.map((piece, i) => pieceItem(piece, i, art))));

    // Dropping picture files anywhere on the page adds them.
    view.addEventListener('dragover', (e) => {
      if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      view.classList.add('drop-here');
    });
    view.addEventListener('dragleave', (e) => {
      if (!view.contains(e.relatedTarget)) view.classList.remove('drop-here');
    });
    view.addEventListener('drop', (e) => {
      if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
      // Without this, a dropped file the page can't use opens in the tab instead.
      e.preventDefault();
      view.classList.remove('drop-here');
      const files = picturesIn(e.dataTransfer);
      if (files.length === 0) toast('Only pictures can go here: PNG, JPEG, WebP or GIF.');
      else add(files);
    });
    return [view];
  }

  draw();
}
