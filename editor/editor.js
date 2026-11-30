/* The editor page (edit.html): a draft of js/projects.js on the left, the real
   site rendering that draft on the right (preview.html).

   Safety: everything happens in this browser. The draft is kept in localStorage,
   and the only way it reaches the live site is you saving the file on GitHub. */
(function () {
  "use strict";
  const F = window.PortfolioFormat;
  const REPO = "https://github.com/williamschell/williamschelldev";
  const BRANCH = "main";
  const FILE = "js/projects.js";
  const DRAFT_KEY = "portfolio-editor:draft";
  const PAGE_KEY = "portfolio-editor:page";

  const $ = s => document.querySelector(s);
  const code = $("#code"), frame = $("#preview");

  let data = null;            // the parsed draft
  let header = F.DEFAULT_HEADER;
  let liveCode = null;        // js/projects.js as it is on the site
  let previewReady = false;
  let editMode = true;
  let page = { hash: sessionStorage.getItem(PAGE_KEY) || "" };

  /* ---------- preview messaging ---------- */
  const post = m => { if (previewReady) frame.contentWindow.postMessage(Object.assign({ from: "portfolio-editor" }, m), "*"); };
  const sendData = () => { if (data) post({ type: "data", data }); };

  frame.addEventListener("load", () => frame.contentWindow.postMessage({ from: "portfolio-editor", type: "hello" }, "*"));
  window.addEventListener("message", e => {
    if (e.source !== frame.contentWindow) return;
    const m = e.data || {};
    if (m.from !== "portfolio-preview") return;
    if (m.type === "ready") {
      const first = !previewReady;
      previewReady = true;
      if (!first) { if (Object.keys(localFiles).length) post({ type: "files", files: localFiles }); return; }
      post({ type: "mode", edit: editMode });
      sendData();
      if (page.hash) post({ type: "goto", hash: page.hash });
      if (Object.keys(localFiles).length) post({ type: "files", files: localFiles });
    } else if (m.type === "update") {
      commit(m.data, { send: false, step: !!m.step });
    } else if (m.type === "add-item") {
      openItem(m.list, -1);
    } else if (m.type === "edit-item") {
      openItem(m.list, +m.index);
    } else if (m.type === "page") {
      page = m;
      sessionStorage.setItem(PAGE_KEY, m.hash || "");
      syncPageUI();
    }
  });

  /* ---------- the draft ---------- */
  // Code typed or pasted on the left: parse it and show it.
  function applyCode(text, record) {
    let parsed;
    try { parsed = F.parse(text); }
    catch (err) { showError(err); updateStatus(); return false; }
    showError(null);
    data = parsed;
    header = F.header(text);
    sendData();
    saved(text, record !== false);
    return true;
  }

  // A change made in the page or a dialog: rewrite the code from the data.
  // step: false groups it with the typing around it for Undo (used while typing in the page).
  function commit(newData, opts) {
    opts = Object.assign({ step: true }, opts);
    data = newData;
    const text = F.serialize(data, header);
    setCode(text);
    showError(null);
    if (opts.send !== false) sendData();
    if (opts.goto != null) post({ type: "goto", hash: opts.goto });
    saved(text, true, opts.step);
  }

  function saved(text, record, step) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ code: text, at: Date.now() })); } catch (e) { /* storage full or blocked */ }
    if (record) remember(text, step);
    updateStatus();
    syncPageUI();
  }

  function showError(err) {
    const box = $("#error");
    box.hidden = !err;
    if (err) box.textContent = "This code has a mistake, so the preview is showing the last version that worked.\n" +
      (err.name === "SyntaxError" ? "Syntax error: " : "") + err.message +
      (err.name === "SyntaxError" ? "\n(Look for a missing comma, quote or bracket near your last change.)" : "");
  }

  /* ---------- undo / redo (snapshots of the whole file) ---------- */
  const past = [], future = [];
  let pending = null, recordTimer = null;
  // Typing is grouped into one Undo step per pause; a step (move, delete, dialog save) is its own.
  function remember(text, step) {
    if (step) { flush(); pending = text; flush(); return; }
    pending = text; clearTimeout(recordTimer); recordTimer = setTimeout(flush, 600);
  }
  function flush() {
    clearTimeout(recordTimer);
    if (pending != null && past[past.length - 1] !== pending) {
      past.push(pending);
      if (past.length > 200) past.shift();
      future.length = 0;
    }
    pending = null;
    updateUndo();
  }
  function restore(text) { setCode(text); applyCode(text, false); updateUndo(); }
  function undo() { flush(); if (past.length < 2) return; future.push(past.pop()); restore(past[past.length - 1]); }
  function redo() { flush(); if (!future.length) return; const t = future.pop(); past.push(t); restore(t); }
  function updateUndo() { $("#undo").disabled = past.length < 2 && pending == null; $("#redo").disabled = !future.length; }

  /* ---------- status, problems and page list ---------- */
  function updateStatus() {
    const chip = $("#state");
    const same = liveCode != null && code.value === liveCode;
    chip.textContent = liveCode == null ? "Draft" : same ? "Same as live site" : "Unpublished changes";
    chip.className = "chip " + (liveCode == null ? "" : same ? "same" : "changed");
    const box = $("#problems");
    if (!data) { box.textContent = ""; return; }
    const probs = F.problems(data), ph = F.placeholders(data);
    box.innerHTML = "";
    if (ph) box.append(`${ph} [placeholder${ph === 1 ? "" : "s"}] left`);
    if (probs.length) {
      const w = document.createElement("span");
      w.className = "warn";
      w.title = probs.join("\n");
      w.textContent = (ph ? " · " : "") + `⚠ ${probs.length} problem${probs.length === 1 ? "" : "s"} (hover)`;
      box.append(w);
    }
  }

  function syncPageUI() {
    const sel = $("#page");
    if (data) {
      const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
      const group = (label, list) => list.length
        ? `<optgroup label="${label}">${list.map(p => opt(p.slug || "", (p.title || p.slug || "Untitled") + (p.hidden ? " (hidden)" : ""))).join("")}</optgroup>` : "";
      sel.innerHTML = opt("", "Home (Games)") + opt("software", "Software page") +
        opt("art", "Art page") + opt("music", "Music page") + opt("resume", "Resume page") +
        group("Games", data.PROJECTS) + group("Software", data.SOFTWARE);
    }
    sel.value = page.hash || "";
    if (sel.selectedIndex < 0) sel.value = "";
    $("#details").disabled = !currentProject();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function currentProject() {
    if (!data || (page.list !== "PROJECTS" && page.list !== "SOFTWARE")) return null;
    return data[page.list][+page.index] || null;
  }

  /* ---------- loading ---------- */
  async function loadLive() {
    try {
      const r = await fetch(FILE + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      return (await r.text()).replace(/\r\n?/g, "\n"); // a textarea only keeps \n line endings
    } catch (e) {
      // Opened straight from disk (file://), where fetch isn't allowed: load it as a script instead.
      return await new Promise(resolve => {
        const s = document.createElement("script");
        s.src = FILE + "?t=" + Date.now();
        s.onload = () => resolve(F.serialize({ SITE: window.SITE, PROJECTS: window.PROJECTS, SOFTWARE: window.SOFTWARE || [], ART: window.ART || [], MUSIC: window.MUSIC || [] }, F.DEFAULT_HEADER));
        s.onerror = () => resolve(null);
        document.head.append(s);
      });
    }
  }

  function start(text) {
    setCode(text);
    past.length = 0; future.length = 0; pending = null;
    past.push(text);
    applyCode(text, false);
    updateUndo();
  }

  (async function init() {
    liveCode = await loadLive();
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { /* no draft */ }
    if (draft && draft.code && draft.code !== liveCode) {
      start(draft.code);
      banner(`Picked up your unpublished draft from ${new Date(draft.at).toLocaleString()}.`,
        "Throw it away and load the live file", resetToLive);
    } else if (liveCode != null) {
      start(liveCode);
    } else {
      showError(new Error("Couldn't load js/projects.js. Use “Open file…” or paste the file in here."));
    }
  })();

  async function resetToLive() {
    if (code.value !== liveCode && !confirm("Throw away your draft and load the file from the live site?")) return;
    const fresh = await loadLive();
    if (fresh == null) return toast("Couldn't load the live file.");
    liveCode = fresh;
    hideBanner();
    setCode(fresh);
    applyCode(fresh);
    toast("Loaded the live file.");
  }

  /* ---------- code pane ---------- */
  // Colour coding: a highlighted copy of the code sits under the see-through textarea.
  function setCode(text) { code.value = text; paint(); }
  // The extra "\n " keeps the copy as tall as the textarea when the code ends in a new line.
  function paint() { $("#code-hl").innerHTML = F.highlight(code.value) + "\n "; }

  let typeTimer = null;
  code.addEventListener("input", () => {
    paint();
    clearTimeout(typeTimer);
    typeTimer = setTimeout(() => applyCode(code.value), 300);
  });
  code.addEventListener("keydown", e => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      code.setRangeText("  ", code.selectionStart, code.selectionEnd, "end");
      code.dispatchEvent(new Event("input"));
    }
  });

  /* ---------- top bar ---------- */
  $("#undo").addEventListener("click", undo);
  $("#redo").addEventListener("click", redo);
  $("#page").addEventListener("change", e => post({ type: "goto", hash: e.target.value }));
  $("#editmode").addEventListener("change", e => { editMode = e.target.checked; post({ type: "mode", edit: editMode }); });

  $("#view").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $("#view").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    $("#split").dataset.view = b.dataset.view;
  });
  $("#width").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $("#width").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    const wrap = $("#frame-wrap");
    wrap.style.maxWidth = b.dataset.w ? b.dataset.w + "px" : "";
    wrap.classList.toggle("narrow", !!b.dataset.w);
  });

  // Drag the divider to resize the panes.
  $("#divider").addEventListener("pointerdown", e => {
    const split = $("#split"), div = e.currentTarget;
    if (getComputedStyle(split).gridTemplateRows.split(" ").length > 1 && innerWidth <= 900) return;
    div.setPointerCapture(e.pointerId);
    div.classList.add("dragging"); split.classList.add("resizing");
    const move = ev => {
      const pct = Math.min(80, Math.max(15, (ev.clientX - split.getBoundingClientRect().left) / split.clientWidth * 100));
      split.style.setProperty("--left", pct + "%");
    };
    const up = () => { div.classList.remove("dragging"); split.classList.remove("resizing"); div.removeEventListener("pointermove", move); };
    div.addEventListener("pointermove", move);
    div.addEventListener("pointerup", up, { once: true });
  });

  $("#open").addEventListener("click", () => $("#file").click());
  $("#file").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    const text = await f.text();
    setCode(text);
    if (applyCode(text)) toast(`Opened ${f.name}.`);
  });
  $("#reset").addEventListener("click", resetToLive);
  $("#download").addEventListener("click", download);
  $("#publish-download").addEventListener("click", download);

  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code.value], { type: "text/javascript" }));
    a.download = "projects.js";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(code.value); return true; }
    catch (e) {
      code.focus(); code.select();
      const ok = document.execCommand("copy");
      code.setSelectionRange(0, 0);
      return ok;
    }
  }

  /* ---------- publish ---------- */
  $("#upload-link").href = `${REPO}/upload/${BRANCH}/images`;
  $("#publish").addEventListener("click", () => {
    if (!$("#error").hidden && !confirm("The code has a mistake in it right now. Publish it anyway? (The site would break.)")) return;
    pendingUploads();
    $("#dlg-publish").showModal();
  });
  $("#copy-open").addEventListener("click", async () => {
    const ok = await copy();
    window.open(`${REPO}/edit/${BRANCH}/${FILE}`, "_blank", "noopener");
    toast(ok ? "Copied. Paste it over everything in GitHub's editor, then commit." : "Couldn't copy automatically: use Download instead.");
  });

  /* ---------- project details ---------- */
  const FIELDS = ["title", "slug", "summary", "teamSize", "roles", "dates", "engine", "tech", "cover", "hoverCover"];
  const detailsDlg = $("#dlg-details"), detailsForm = $("#details-form");

  $("#details").addEventListener("click", () => {
    const p = currentProject();
    if (!p) return toast("Open a project's page first.");
    FIELDS.forEach(k => { detailsForm.elements[k].value = p[k] || ""; });
    detailsForm.elements.links.value = (p.links || []).map(l => `${l.label || ""} | ${l.url || ""}`).join("\n");
    detailsForm.elements.hidden.checked = !!p.hidden;
    detailsDlg.returnValue = "";
    detailsDlg.showModal();
  });

  detailsDlg.addEventListener("close", () => {
    if (detailsDlg.returnValue !== "save") return;
    const p = currentProject();
    if (!p) return;
    const f = detailsForm.elements;
    const slug = f.slug.value.trim();
    const clash = [...data.PROJECTS, ...data.SOFTWARE].some(x => x !== p && x.slug === slug);
    if (clash || F.RESERVED.includes(slug)) return toast(`Not saved: another page already uses the slug "${slug}".`);
    FIELDS.forEach(k => {
      const v = f[k].value.trim();
      if (v || k === "cover") p[k] = v; else delete p[k];
    });
    const links = f.links.value.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const i = l.lastIndexOf("|");
      return i < 0 ? { label: l, url: "" } : { label: l.slice(0, i).trim(), url: l.slice(i + 1).trim() };
    });
    p.links = links;
    if (f.hidden.checked) p.hidden = true; else delete p.hidden;
    commit(data, { goto: slug });
  });

  detailsForm.addEventListener("click", e => {
    const act = e.target.closest("[data-do]")?.dataset.do;
    if (!act) return;
    const list = data[page.list], i = +page.index, p = list[i];
    if (act === "up" || act === "down") {
      const j = act === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= list.length) return toast(act === "up" ? "It's already first." : "It's already last.");
      [list[i], list[j]] = [list[j], list[i]];
      detailsDlg.close();
      commit(data, { goto: p.slug });
      toast(act === "up" ? "Moved earlier in the list." : "Moved later in the list.");
    } else if (act === "delete") {
      if (!confirm(`Delete “${p.title}”? You can still Undo.`)) return;
      list.splice(i, 1);
      detailsDlg.close();
      commit(data, { goto: page.list === "SOFTWARE" ? "software" : "" });
    }
  });

  /* ---------- new projects ---------- */
  function newProject(list) {
    if (!data) return;
    const title = (prompt(`Name of the new ${list === "PROJECTS" ? "game" : "software project"}:`) || "").trim();
    if (!title) return;
    const taken = new Set([...data.PROJECTS, ...data.SOFTWARE].map(p => p.slug).concat(F.RESERVED));
    let slug = title, n = 2;
    while (taken.has(slug)) slug = `${title} ${n++}`;
    data[list].unshift(F.template(list, title, slug));
    commit(data, { goto: slug });
    toast("Added at the top of the list. Click any text to change it, and fill in [placeholders].");
  }
  $("#new-game").addEventListener("click", () => newProject("PROJECTS"));
  $("#new-software").addEventListener("click", () => newProject("SOFTWARE"));

  /* ---------- art and music entries ---------- */
  // Files picked from this computer, by the path they'll have on the site. They show in the
  // preview straight away; they reach the live site when you upload them to that path on GitHub.
  const localFiles = {};
  const FOLDER = { ART: "images/art/", MUSIC: "images/music/" };
  const itemDlg = $("#dlg-item"), itemForm = $("#item-form"), itemFile = $("#item-file");
  const ITEM_FIELDS = ["title", "src", "cover", "caption", "date"];
  let itemCtx = null, pickTarget = null;

  function openItem(list, index) {
    if (!data) return;
    const it = index >= 0 ? data[list][index] : null;
    if (index >= 0 && !it) return;
    itemCtx = { list, index };
    const f = itemForm.elements;
    ITEM_FIELDS.forEach(k => { f[k].value = (it && it[k]) || ""; });
    f.type.value = (it && it.type) || "image";
    f.hidden.checked = !!(it && it.hidden);
    itemForm.querySelectorAll("[data-for]").forEach(el => { el.hidden = el.dataset.for !== list; });
    $("#item-heading").textContent = (it ? "Edit " : "Add ") + (list === "ART" ? "art" : "a track");
    $("#item-help").textContent = list === "ART"
      ? "Choose an image or a .glb 3D model from your computer. It shows in the preview right away; Publish lists the files to upload."
      : "Choose an audio file (.mp3 works everywhere). It shows in the preview right away; Publish lists the files to upload.";
    $("#src-hint").textContent = `goes in ${FOLDER[list]}`;
    itemForm.querySelector('[data-do="delete"]').hidden = !it;
    itemDlg.returnValue = "";
    itemDlg.showModal();
  }

  itemForm.addEventListener("click", e => {
    const pick = e.target.closest("[data-pick]")?.dataset.pick;
    if (pick) {
      pickTarget = pick;
      itemFile.accept = itemCtx.list === "MUSIC" && pick === "src" ? "audio/*,.mp3,.wav,.ogg,.m4a" : pick === "cover" ? "image/*" : "image/*,.glb,.gltf";
      itemFile.click();
      return;
    }
    if (e.target.closest('[data-do="delete"]')) {
      const { list, index } = itemCtx;
      if (!confirm(`Delete “${data[list][index].title || "this entry"}”? You can still Undo.`)) return;
      data[list].splice(index, 1);
      itemDlg.close();
      commit(data, { goto: list.toLowerCase() });
    }
  });

  itemFile.addEventListener("change", () => {
    const file = itemFile.files[0];
    itemFile.value = "";
    if (!file) return;
    const path = FOLDER[itemCtx.list] + file.name;
    localFiles[path] = file;
    const f = itemForm.elements;
    f[pickTarget].value = path;
    if (pickTarget === "src") {
      if (/\.(glb|gltf)$/i.test(file.name)) f.type.value = "model";
      else if (/^image\//.test(file.type)) f.type.value = "image";
      if (!f.title.value.trim()) f.title.value = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    }
    post({ type: "files", files: { [path]: file } });
  });

  itemDlg.addEventListener("close", () => {
    if (itemDlg.returnValue !== "save" || !itemCtx) return;
    const { list, index } = itemCtx, f = itemForm.elements;
    const it = index >= 0 ? data[list][index] : {};
    ITEM_FIELDS.forEach(k => {
      const v = f[k].value.trim();
      if (v || k === "title" || k === "src") it[k] = v; else delete it[k];
    });
    if (list === "ART") it.type = f.type.value; else { delete it.type; }
    if (list !== "MUSIC") delete it.cover;
    if (f.hidden.checked) it.hidden = true; else delete it.hidden;
    if (index < 0) data[list].push(it);
    commit(data, { goto: list.toLowerCase() });
    if (/\.gltf$/i.test(it.src || "")) toast("Tip: .gltf files often need extra files next to them. A single .glb file is the safest choice.");
  });

  $("#new-art").addEventListener("click", () => openItem("ART", -1));
  $("#new-music").addEventListener("click", () => openItem("MUSIC", -1));

  // Publish: list the picked files that are still in use, with a link to each folder's upload page.
  function pendingUploads() {
    const used = new Set();
    ["ART", "MUSIC"].forEach(l => (data?.[l] || []).forEach(it => { used.add(it.src); used.add(it.cover); }));
    used.add(data?.SITE?.resumeGrad); used.add(data?.SITE?.resumeJob);
    const paths = Object.keys(localFiles).filter(p => used.has(p));
    const box = $("#pending-uploads");
    box.hidden = !paths.length;
    if (!paths.length) return;
    const byFolder = {};
    paths.forEach(p => { const d = p.slice(0, p.lastIndexOf("/")); (byFolder[d] = byFolder[d] || []).push(p.slice(d.length + 1)); });
    box.innerHTML = "Files you picked in this session:" + Object.entries(byFolder).map(([dir, names]) =>
      `<div class="upload-group"><code>${esc(dir)}/</code>: ${names.map(n => `<code>${esc(n)}</code>`).join(", ")} ` +
      `<a target="_blank" rel="noopener" href="${REPO}/upload/${BRANCH}/${dir}">upload to ${esc(dir)} &rarr;</a></div>`).join("");
  }

  /* ---------- about & links ---------- */
  const siteDlg = $("#dlg-site"), siteForm = $("#site-form");
  const SITE_FIELDS = ["name", "aboutTitle", "about", "email", "cv", "resumeGrad", "resumeJob"];
  let sitePick = null;
  siteForm.addEventListener("click", e => {
    const k = e.target.closest("[data-pick-site]")?.dataset.pickSite;
    if (k) { sitePick = k; $("#site-file").click(); }
  });
  $("#site-file").addEventListener("change", e => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file || !sitePick) return;
    const path = "images/resume/" + file.name;
    localFiles[path] = file;
    siteForm.elements[sitePick].value = path;
    post({ type: "files", files: { [path]: file } });
  });
  $("#site-settings").addEventListener("click", () => {
    if (!data) return;
    SITE_FIELDS.forEach(k => { siteForm.elements[k].value = data.SITE[k] || ""; });
    siteForm.elements.socials.value = (data.SITE.socials || []).map(s => `${s.type || ""} | ${s.url || ""}`).join("\n");
    siteDlg.returnValue = "";
    siteDlg.showModal();
  });
  siteDlg.addEventListener("close", () => {
    if (siteDlg.returnValue !== "save") return;
    const S = data.SITE, f = siteForm.elements;
    SITE_FIELDS.forEach(k => { S[k] = f[k].value.trim(); });
    if (S.resumeGrad || S.resumeJob) post({ type: "goto", hash: "resume" });
    S.socials = f.socials.value.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const i = l.indexOf("|");
      return i < 0 ? { type: "link", url: l } : { type: l.slice(0, i).trim().toLowerCase(), url: l.slice(i + 1).trim() };
    });
    commit(data);
  });

  /* ---------- banner, toast, shortcuts ---------- */
  function banner(text, btnText, onClick) {
    $("#banner-text").textContent = text;
    const b = $("#banner-btn");
    b.textContent = btnText;
    b.onclick = onClick;
    $("#banner").hidden = false;
  }
  function hideBanner() { $("#banner").hidden = true; }
  $("#banner-close").addEventListener("click", hideBanner);

  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
  }

  document.addEventListener("keydown", e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      toast("Your draft saves automatically in this browser. Use Publish to put it on the site.");
    }
    const typing = e.target === code || e.target.matches?.("input, textarea");
    if (mod && !typing && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if (mod && !typing && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
  });
})();
