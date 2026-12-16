/* Runs inside preview.html when it is shown in the editor (edit.html).
   It takes draft data from the editor, and in click-to-edit mode lets you type
   straight into the page, sending every change back to the editor.
   Opened on its own, preview.html just behaves like the normal site. */
(function () {
  "use strict";
  const parentWin = window.parent !== window ? window.parent : null;
  if (!parentWin) return;

  const app = document.getElementById("app");
  const post = m => parentWin.postMessage(Object.assign({ from: "portfolio-preview" }, m), "*");
  const PLAIN = (() => {
    const d = document.createElement("div");
    try { d.contentEditable = "plaintext-only"; } catch (e) { return "true"; }
    return d.contentEditable === "plaintext-only" ? "plaintext-only" : "true";
  })();
  let editing = false;

  /* ---------- talking to the editor ---------- */
  let sendTimer = null;
  // now = a structural change (move, delete, add): sent at once as its own Undo step.
  // Otherwise it's typing, sent after a short pause.
  function sendData(now) {
    clearTimeout(sendTimer);
    const go = step => post({ type: "update", step, data: { SITE: window.SITE, PROJECTS: window.PROJECTS, SOFTWARE: window.SOFTWARE, ART: window.ART || [], MUSIC: window.MUSIC || [] } });
    if (now) go(true); else sendTimer = setTimeout(() => go(false), 250);
  }
  function rerender(focusIndex, selectText) {
    sendData(true);
    window.SiteRender(true);
    if (focusIndex != null) focusBlock(focusIndex, selectText);
  }

  window.addEventListener("message", e => {
    if (e.source !== parentWin) return;
    const m = e.data || {};
    if (m.from !== "portfolio-editor") return;
    if (m.type === "hello") post({ type: "ready" });
    else if (m.type === "data") {
      window.SITE = m.data.SITE;
      window.PROJECTS = m.data.PROJECTS;
      window.SOFTWARE = m.data.SOFTWARE;
      window.ART = m.data.ART || [];
      window.MUSIC = m.data.MUSIC || [];
      window.SiteRender(true);
    } else if (m.type === "files") {
      // Files picked in the editor but not uploaded yet: show them from this computer.
      window.LOCAL_FILES = window.LOCAL_FILES || {};
      Object.entries(m.files || {}).forEach(([path, file]) => {
        if (window.LOCAL_FILES[path]) URL.revokeObjectURL(window.LOCAL_FILES[path]);
        window.LOCAL_FILES[path] = URL.createObjectURL(file);
      });
      window.SiteRender(true);
    } else if (m.type === "mode") {
      editing = !!m.edit;
      window.SHOW_HIDDEN = editing;
      document.body.classList.toggle("ed-editing", editing);
      hideTools(); hideItemTools(); closeMenu();
      window.SiteRender(true);
    } else if (m.type === "goto") {
      const hash = m.hash || "";
      if (decodeURIComponent(location.hash.slice(1)) === hash) window.SiteRender();
      else location.hash = hash;
    }
  });
  window.addEventListener("load", () => post({ type: "ready" }));

  window.addEventListener("site:render", () => {
    post({ type: "page", hash: decodeURIComponent(location.hash.replace(/^#\/?/, "")), list: app.dataset.list, index: app.dataset.index });
    hideTools(); hideItemTools(); closeMenu();
    if (editing) decorate();
  });

  /* ---------- making the page editable ---------- */
  const tidy = s => s.replace(/ /g, " ").replace(/\n+$/, "");
  const current = () => {
    const l = app.dataset.list;
    return (l === "PROJECTS" || l === "SOFTWARE") ? (window[l] || [])[+app.dataset.index] : null;
  };

  // A one-line field: obj[key] follows whatever is typed into el.
  function field(el, obj, key, opts) {
    opts = opts || {};
    el.contentEditable = PLAIN;
    el.classList.add("ed-field");
    el.spellcheck = true;
    if (opts.ph) el.dataset.ph = opts.ph;
    el.addEventListener("keydown", e => { if (e.key === "Enter") e.preventDefault(); });
    el.addEventListener("input", () => {
      const v = tidy(el.innerText).replace(/\s*\n\s*/g, " ");
      if (v.trim() || !opts.optional) obj[key] = v;
      else delete obj[key];
      if (!v) el.textContent = ""; // let the :empty placeholder show again
      el.closest(".ed-meta-row")?.classList.toggle("ed-empty", !v.trim());
      sendData();
    });
  }

  // A multi-paragraph area (text blocks) or bullet list: Enter makes a new paragraph / bullet.
  function rich(el, write) {
    el.contentEditable = "true";
    el.classList.add("ed-field", "ed-rich");
    el.spellcheck = true;
    el.addEventListener("input", () => {
      const parts = [];
      el.childNodes.forEach(n => {
        const t = tidy(n.nodeType === 3 ? n.textContent : (n.innerText || ""));
        if (t.trim()) parts.push(t);
      });
      write(parts);
      sendData();
    });
  }

  function caption(fig, b) {
    let cap = fig.querySelector("figcaption");
    if (!cap) { cap = document.createElement("figcaption"); fig.append(cap); }
    field(cap, b, "caption", { optional: true, ph: "Add a caption (optional)" });
  }

  const META = [
    ["summary", "Card summary: ", "optional, one line for the card"],
    ["genre", "Genre: ", "optional, e.g. Multiplayer Horror"],
    ["teamSize", "Team Size: ", "e.g. Solo"],
    ["roles", "Roles: ", "e.g. Game Design, Programming"],
    ["engine", "Engine: ", "e.g. Godot 4"],
    ["tech", "Built with: ", "optional, e.g. JavaScript"],
    ["dates", "", "Dates, e.g. July 2026"]
  ];

  function decorate() {
    const l = app.dataset.list;
    if (l === "ART" || l === "MUSIC") return decorateItems(l);
    const p = current();
    if (!p) {
      const h1 = app.querySelector(".masthead h1"), para = app.querySelector(".masthead p");
      if (h1) field(h1, window.SITE, "aboutTitle", { ph: "About Me" });
      if (para) field(para, window.SITE, "about", { ph: "A few sentences about you." });
      return;
    }
    const article = app.querySelector(".project");
    if (p.hidden) {
      const note = document.createElement("div");
      note.className = "ed-note";
      note.textContent = "Hidden: this project isn't on the live site. Untick “Hidden” in Project details to show it.";
      article.prepend(note);
    }
    field(app.querySelector(".project-header h1"), p, "title", { ph: "Project title" });

    const meta = app.querySelector(".project-meta");
    meta.innerHTML = "";
    META.forEach(([k, label, ph]) => {
      const row = document.createElement("div");
      row.className = "ed-meta-row" + (p[k] ? "" : " ed-empty");
      if (label) { const l = document.createElement("span"); l.textContent = label; row.append(l); }
      const v = document.createElement("span");
      v.textContent = p[k] || "";
      row.append(v);
      field(v, p, k, { optional: true, ph });
      meta.append(row);
    });

    app.querySelectorAll(".project-links .btn").forEach((a, i) => {
      a.title = "Change where buttons link in Project details";
      field(a, p.links[i], "label", { ph: "Button text" });
    });

    app.querySelectorAll("[data-block]").forEach(el => {
      const b = p.blocks[+el.dataset.block];
      if (!b) return;
      if (b.type === "heading" || b.type === "subheading") field(el, b, "text", { ph: "Heading" });
      else if (b.type === "text") rich(el, parts => { b.text = parts.join("\n\n"); });
      else if (b.type === "list") rich(el, parts => { b.items = parts; });
      else if (b.type === "image" || (b.type === "video" && !b.youtube)) caption(el, b);
    });

    const add = document.createElement("div");
    add.className = "ed-addend";
    add.innerHTML = '<button type="button">+ Add a block at the end</button>';
    add.firstChild.addEventListener("click", e => openMenu(p.blocks ? p.blocks.length : 0, e.currentTarget));
    app.querySelector(".project-blocks").after(add);
  }

  /* ---------- art and music pages ---------- */
  const ITEM_NAMES = { ART: ["art", "Add art (image or 3D model)"], MUSIC: ["track", "Add a track"] };

  function decorateItems(list) {
    const items = window[list] = window[list] || [];
    const introEl = app.querySelector("[data-intro]");
    if (introEl) field(introEl, window.SITE, introEl.dataset.intro, { optional: true, ph: "Optional: a line about this page" });

    app.querySelectorAll("[data-item]").forEach(el => {
      const it = items[+el.dataset.item];
      if (!it) return;
      const q = s => el.querySelector(s);
      const title = q(".art-title, .track-title"), cap = q(".art-caption, .track-caption"), date = q(".art-date, .track-date");
      if (title) field(title, it, "title", { ph: list === "ART" ? "Title" : "Track title" });
      if (cap) field(cap, it, "caption", { optional: true, ph: "Caption (optional)" });
      if (date) field(date, it, "date", { optional: true, ph: "Date (optional)" });
      if (it.hidden) {
        const tag = document.createElement("div");
        tag.className = "ed-hidden-tag";
        tag.textContent = "Hidden";
        el.prepend(tag);
      }
    });

    const add = document.createElement("div");
    add.className = "ed-addend ed-additem";
    add.innerHTML = `<button type="button">+ ${ITEM_NAMES[list][1]}</button>`;
    add.firstChild.addEventListener("click", () => post({ type: "add-item", list }));
    app.append(add);
  }

  const itemTools = document.createElement("div");
  itemTools.className = "ed-tools";
  itemTools.innerHTML =
    '<button data-act="up" title="Move earlier">← Earlier</button>' +
    '<button data-act="down" title="Move later">Later →</button>' +
    '<button data-act="edit" title="Change the file, type or hide it">Edit…</button>' +
    '<button data-act="del" title="Delete">Delete</button>';
  document.body.append(itemTools);
  let curItem = null, itemTimer = null;

  function showItemTools(el) {
    if (curItem !== el) { curItem?.classList.remove("ed-cur"); curItem = el; el.classList.add("ed-cur"); }
    itemTools.style.display = "flex";
    const r = el.getBoundingClientRect();
    itemTools.style.top = Math.max(4, r.top + scrollY - itemTools.offsetHeight - 6) + "px";
    itemTools.style.left = Math.max(4, r.right + scrollX - itemTools.offsetWidth) + "px";
  }
  function hideItemTools() {
    itemTools.style.display = "none";
    curItem?.classList.remove("ed-cur");
    curItem = null;
  }
  document.addEventListener("mouseover", e => {
    if (!editing) return;
    if (e.target.closest(".ed-tools")) { clearTimeout(itemTimer); return; }
    const el = e.target.closest("[data-item]");
    if (el) { clearTimeout(itemTimer); showItemTools(el); }
    else if (curItem && !curItem.contains(document.activeElement)) { clearTimeout(itemTimer); itemTimer = setTimeout(hideItemTools, 500); }
  });
  document.addEventListener("focusin", e => {
    const el = editing && e.target.closest?.("[data-item]");
    if (el) showItemTools(el);
  });
  itemTools.addEventListener("mousedown", e => e.preventDefault());
  itemTools.addEventListener("click", e => {
    const act = e.target.closest("button")?.dataset.act;
    const list = app.dataset.list;
    if (!act || !curItem || (list !== "ART" && list !== "MUSIC")) return;
    const items = window[list], i = +curItem.dataset.item, it = items[i];
    // Art shows models and 2D art in separate sections, so move past entries of the other kind.
    const same = x => list !== "ART" || (x.type === "model") === (it.type === "model");
    if (act === "up" || act === "down") {
      const step = act === "up" ? -1 : 1;
      let j = i + step;
      while (j >= 0 && j < items.length && !same(items[j])) j += step;
      if (j < 0 || j >= items.length) return;
      items.splice(i, 1);
      items.splice(j, 0, it);
      sendData(true); window.SiteRender(true);
      const moved = app.querySelector(`[data-item="${j}"]`);
      if (moved) { moved.scrollIntoView({ block: "nearest", behavior: "smooth" }); showItemTools(moved); }
    } else if (act === "edit") {
      post({ type: "edit-item", list, index: i });
    } else if (act === "del") {
      items.splice(i, 1);
      hideItemTools();
      sendData(true); window.SiteRender(true);
    }
  });

  // Formatting shortcuts would be lost on save, and links shouldn't open while editing.
  document.addEventListener("keydown", e => {
    if (!editing) return;
    if ((e.ctrlKey || e.metaKey) && /^[biu]$/i.test(e.key) && e.target.isContentEditable) e.preventDefault();
    if (e.key === "Escape") { closeMenu(); document.activeElement?.blur(); }
  });
  document.addEventListener("paste", e => {
    if (!editing || !e.target.closest?.("[contenteditable]")) return;
    e.preventDefault();
    let text = (e.clipboardData || window.clipboardData).getData("text/plain");
    if (!e.target.closest(".ed-rich")) text = text.replace(/\s*\n\s*/g, " ");
    document.execCommand("insertText", false, text);
  });
  document.addEventListener("click", e => {
    if (editing && e.target.closest(".project-links a")) e.preventDefault();
  }, true);

  /* ---------- block toolbar: move, delete, change media, add ---------- */
  const tools = document.createElement("div");
  tools.className = "ed-tools";
  tools.innerHTML =
    '<button data-act="up" title="Move up">↑</button>' +
    '<button data-act="down" title="Move down">↓</button>' +
    '<button data-act="media" title="Change the image or video">Change…</button>' +
    '<button data-act="add" title="Add a block below this one">+ Add below</button>' +
    '<button data-act="del" title="Delete this block">Delete</button>';
  const menu = document.createElement("div");
  menu.className = "ed-menu";
  menu.innerHTML = [
    ["heading", "Heading"], ["subheading", "Subheading"], ["text", "Paragraphs"], ["list", "Bullet list"],
    ["image", "Image"], ["gallery", "Gallery (several images)"], ["video", "Video (YouTube or file)"], ["embed", "Embed (itch.io etc.)"]
  ].map(([t, l]) => `<button type="button" data-type="${t}">${l}</button>`).join("");
  document.body.append(tools, menu);

  let curEl = null, hideTimer = null, menuIndex = 0;

  function showTools(el) {
    const p = current();
    const b = p && p.blocks[+el.dataset.block];
    if (!b) return;
    if (curEl !== el) { curEl?.classList.remove("ed-cur"); curEl = el; el.classList.add("ed-cur"); }
    tools.querySelector('[data-act="media"]').hidden = !["image", "gallery", "video", "embed"].includes(b.type);
    tools.style.display = "flex";
    const r = el.getBoundingClientRect();
    tools.style.top = Math.max(4, r.top + scrollY - tools.offsetHeight - 6) + "px";
    tools.style.left = Math.max(4, r.right + scrollX - tools.offsetWidth) + "px";
  }
  function hideTools() {
    tools.style.display = "none";
    curEl?.classList.remove("ed-cur");
    curEl = null;
  }

  document.addEventListener("mouseover", e => {
    if (!editing) return;
    if (e.target.closest(".ed-tools, .ed-menu")) { clearTimeout(hideTimer); return; }
    const blk = e.target.closest("[data-block]");
    if (blk) { clearTimeout(hideTimer); showTools(blk); }
    else if (curEl && !curEl.contains(document.activeElement)) { clearTimeout(hideTimer); hideTimer = setTimeout(hideTools, 500); }
  });
  document.addEventListener("focusin", e => {
    const blk = editing && e.target.closest?.("[data-block]");
    if (blk) showTools(blk);
  });

  function focusBlock(n, selectText) {
    const el = app.querySelector(`[data-block="${n}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    showTools(el);
    if (!selectText) return;
    const ed = el.matches("[contenteditable]") ? el : el.querySelector("[contenteditable]");
    if (!ed) return;
    ed.focus();
    const r = document.createRange();
    r.selectNodeContents(ed);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  tools.addEventListener("mousedown", e => e.preventDefault()); // keep the text cursor where it is
  tools.addEventListener("click", e => {
    const btn = e.target.closest("button");
    const p = current();
    if (!btn || !p || !curEl) return;
    const bl = p.blocks, n = +curEl.dataset.block;
    switch (btn.dataset.act) {
      case "up": if (n > 0) { [bl[n - 1], bl[n]] = [bl[n], bl[n - 1]]; rerender(n - 1); } break;
      case "down": if (n < bl.length - 1) { [bl[n + 1], bl[n]] = [bl[n], bl[n + 1]]; rerender(n + 1); } break;
      case "del": bl.splice(n, 1); hideTools(); rerender(); break;
      case "media": if (editMedia(bl[n])) rerender(n); break;
      case "add": openMenu(n + 1, btn); break;
    }
  });

  function openMenu(index, anchor) {
    menuIndex = index;
    menu.style.display = "flex";
    const r = anchor.getBoundingClientRect();
    menu.style.top = r.bottom + scrollY + 4 + "px";
    menu.style.left = Math.max(4, Math.min(r.left + scrollX, scrollX + innerWidth - menu.offsetWidth - 8)) + "px";
  }
  function closeMenu() { menu.style.display = "none"; }
  document.addEventListener("mousedown", e => {
    if (!e.target.closest(".ed-menu, .ed-tools, .ed-addend")) closeMenu();
  });
  menu.addEventListener("click", e => {
    const t = e.target.closest("button")?.dataset.type;
    const p = current();
    if (!t || !p) return;
    closeMenu();
    const b = newBlock(t);
    if (!b) return;
    p.blocks = p.blocks || [];
    p.blocks.splice(menuIndex, 0, b);
    rerender(menuIndex, true);
  });

  /* ---------- images, galleries, videos and embeds ---------- */
  const youtubeId = s => {
    const m = /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/.exec(s);
    return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : null);
  };
  const ask = (q, v) => { const a = prompt(q, v || ""); return a == null ? null : a.trim(); };
  const IMG_HINT = "Path to the image in your site, e.g. images/my-game/shot.png";

  function newBlock(type) {
    switch (type) {
      case "heading": return { type, text: "New heading" };
      case "subheading": return { type, text: "New subheading" };
      case "text": return { type, text: "Write here." };
      case "list": return { type, items: ["First point"] };
      case "image": { const src = ask(IMG_HINT); return src ? { type, src } : null; }
      case "gallery": {
        const s = ask("Image paths, separated by commas, e.g. images/my-game/a.png, images/my-game/b.png");
        return s ? { type, images: s.split(",").map(x => x.trim()).filter(Boolean) } : null;
      }
      case "video": {
        const s = ask("A YouTube link, or the path to a video file, e.g. images/my-game/clip.mp4");
        if (!s) return null;
        const id = youtubeId(s);
        return id ? { type, youtube: id } : { type, src: s };
      }
      case "embed": {
        const s = ask("Link to embed (for itch.io: the iframe src from your game's Embed page)");
        return s ? { type, src: s, height: 600 } : null;
      }
    }
    return null;
  }

  // Returns true if something changed.
  function editMedia(b) {
    if (b.type === "image") {
      const s = ask(IMG_HINT, b.src);
      if (s == null || s === b.src) return false;
      b.src = s; return true;
    }
    if (b.type === "gallery") {
      const s = ask("Image paths, separated by commas", (b.images || []).join(", "));
      if (s == null) return false;
      b.images = s.split(",").map(x => x.trim()).filter(Boolean); return true;
    }
    if (b.type === "video") {
      const s = ask("A YouTube link, or the path to a video file", b.youtube ? "https://youtu.be/" + b.youtube : b.src);
      if (s == null) return false;
      const id = youtubeId(s);
      if (id) { b.youtube = id; delete b.src; delete b.poster; return true; }
      b.src = s; delete b.youtube;
      const poster = ask("Still image shown before it plays (optional; leave empty for none)", b.poster);
      if (poster) b.poster = poster; else if (poster != null) delete b.poster;
      return true;
    }
    if (b.type === "embed") {
      const s = ask("Link to embed", b.src);
      if (s == null) return false;
      const h = ask("Height in pixels", String(b.height || 600));
      b.src = s;
      if (h && parseInt(h)) b.height = parseInt(h);
      return true;
    }
    return false;
  }
})();
