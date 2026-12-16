/* Renders the homepage grid and project pages from js/projects.js.
   You shouldn't need to edit this file to add projects.
   preview.html (used by the editor at edit.html) swaps in draft data and
   calls window.SiteRender(true) to redraw without losing the scroll position. */
(function () {
  const SOFTWARE_HASH = "software", ART_HASH = "art", MUSIC_HASH = "music", RESUME_HASH = "resume";
  const RESUMES = [["resumeGrad", "Grad School Resume"], ["resumeJob", "Job Resume"]];
  const MODEL_VIEWER = "https://cdn.jsdelivr.net/npm/@google/model-viewer@4/dist/model-viewer.min.js";
  const app = document.getElementById("app");
  const visible = list => (list || []).filter(p => !p.hidden || window.SHOW_HIDDEN);
  // Read fresh on every render so the editor's preview can swap the data in place.
  const site = () => window.SITE || {};

  const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24" class="icon"><path d="M5.3 8.6h3v9.9h-3zM6.8 4a1.7 1.7 0 110 3.5 1.7 1.7 0 010-3.5zM10.2 8.6h2.9V10c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.7v5.4h-3v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v4.9h-3z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" class="icon"><path d="M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5.2 3z"/></svg>',
    email: '<svg viewBox="0 0 24 24" class="icon"><path d="M4 6h16c.6 0 1 .4 1 1v.3l-9 6-9-6V7c0-.6.4-1 1-1zm-1 3.7l9 6 9-6V17c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1z"/></svg>',
    github: '<svg viewBox="0 0 24 24" class="icon"><path d="M12 2.5a9.5 9.5 0 00-3 18.5c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.2-1.2-3.2-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.4-1.1-4.4-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 014.7 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.6 0 3.7-2.3 4.5-4.4 4.7.3.3.6.9.6 1.8v2.6c0 .3.2.6.7.5A9.5 9.5 0 0012 2.5z"/></svg>',
    itch: '<svg viewBox="0 0 24 24" class="icon"><path d="M4 4.5h16l2 4.2c0 1.4-1 2.3-2.2 2.3s-2-1-2-2.1c0 1.2-1 2.1-2.2 2.1S13.5 10 13.5 8.9c0 1.1-.8 2.1-1.5 2.1s-1.5-1-1.5-2.1c0 1.1-.9 2.1-2.1 2.1S6.2 10 6.2 8.9c0 1.2-.8 2.1-2 2.1S2 10.1 2 8.7zM3.6 12.3c.4.2.8.2 1.2.2 1 0 1.7-.4 2.3-1 .6.6 1.4 1 2.2 1 .9 0 1.6-.4 2.2-1h1c.6.6 1.3 1 2.2 1 .8 0 1.6-.4 2.2-1 .6.6 1.3 1 2.3 1 .4 0 .8 0 1.2-.2.4 3 .3 5.5-.3 7-1 1.3-5 1.4-8.1 1.4s-7.1-.1-8.1-1.4c-.6-1.5-.7-4-.3-7zm6.4 2.2L8.3 16h1.4v2h4.6v-2h1.4L14 14.5z"/></svg>',
    link: '<svg viewBox="0 0 24 24" class="icon"><path d="M10.6 13.4a1 1 0 001.4 1.4l4.9-4.9a3.5 3.5 0 00-5-5l-2 2a1 1 0 001.4 1.4l2-2a1.5 1.5 0 012.2 2.2zm2.8-2.8a1 1 0 00-1.4-1.4l-4.9 4.9a3.5 3.5 0 005 5l2-2a1 1 0 00-1.4-1.4l-2 2a1.5 1.5 0 01-2.2-2.2z"/></svg>'
  };

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Deterministic placeholder colors so empty covers still look intentional.
  function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
  function placeholder(p, alt) {
    const h = (hue(p.slug || p.title) + (alt ? 40 : 0)) % 360;
    return `<div class="cover-ph" style="background:linear-gradient(135deg,hsl(${h} 32% ${alt ? 30 : 86}%),hsl(${(h + 30) % 360} 40% ${alt ? 18 : 72}%));color:${alt ? "#fff" : "hsl(" + h + " 30% 25%)"}"><span>${esc(p.title)}</span></div>`;
  }
  // The editor can show files picked from your computer before they're uploaded.
  const url = src => (window.LOCAL_FILES && window.LOCAL_FILES[src]) || src;
  const img = (src, cls, alt) => `<img class="${cls || ""}" src="${esc(url(src))}" alt="${esc(alt || "")}" loading="lazy">`;

  /* ---------- chrome (header / footer) ---------- */
  function fillChrome() {
    const SITE = site();
    document.querySelector(".logo").textContent = SITE.name || "";
    document.querySelector(".footer-text").textContent = SITE.email || "";
    // Art and Music stay out of the menu until they have something in them.
    document.querySelector(".nav-art").hidden = !visible(window.ART).length && !window.SHOW_HIDDEN;
    document.querySelector(".nav-music").hidden = !visible(window.MUSIC).length && !window.SHOW_HIDDEN;
    const hasResume = RESUMES.some(([k]) => SITE[k]);
    document.querySelector(".nav-resume").hidden = !hasResume && !window.SHOW_HIDDEN;
    const cv = document.querySelector(".nav-cv");
    cv.hidden = !SITE.cv || hasResume; // the Resume page replaces the old CV link
    if (SITE.cv) cv.href = SITE.cv;
    const socials = (SITE.socials || []).map(s => {
      const ext = !/^mailto:/.test(s.url);
      return `<li><a href="${esc(s.url)}" ${ext ? 'target="_blank" rel="noopener"' : ""} aria-label="${esc(s.label || s.type)}" title="${esc(s.label || s.type)}">${ICONS[s.type] || ICONS.link}</a></li>`;
    }).join("");
    document.querySelectorAll(".social").forEach(ul => ul.innerHTML = socials);
  }

  function bindChrome() {
    const burger = document.querySelector(".hamburger");
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open);
    });
    document.querySelectorAll("[data-home]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      if (location.hash) location.hash = ""; else render();
      document.body.classList.remove("nav-open");
    }));
    document.querySelectorAll(".nav-software, .nav-art, .nav-music, .nav-resume").forEach(a =>
      a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }

  /* ---------- project grid (Games and Software share this layout) ---------- */
  function renderGrid(projects, pageTitle) {
    const SITE = site();
    document.title = pageTitle ? `${pageTitle} — ${SITE.name || ""}` : SITE.name || "Portfolio";
    const covers = projects.map(p => {
      const normal = p.cover ? img(p.cover) : placeholder(p, false);
      const hover = p.hoverCover ? img(p.hoverCover) : (p.cover ? "" : placeholder(p, true));
      return `
      <a class="project-cover${hover ? " has-rollover" : ""}" href="#${esc(p.slug)}">
        <div class="cover-image">
          <div class="cover cover-normal">${normal}</div>
          ${hover ? `<div class="cover cover-rollover">${hover}</div>` : ""}
        </div>
        <div class="details">
          <div class="title">${esc(p.title)}</div>
          ${p.summary ? `<div class="meta">${esc(p.summary)}</div>` : ""}
          ${p.teamSize ? `<div class="meta">Team Size: ${esc(p.teamSize)}</div>` : ""}
          ${p.roles ? `<div class="meta">Roles: ${esc(p.roles)}</div>` : ""}
          ${p.dates ? `<div class="meta">${esc(p.dates)}</div>` : ""}
        </div>
      </a>`;
    }).join("");

    app.innerHTML = `
      <section class="masthead">
        <h1>${esc(SITE.aboutTitle || "About Me")}</h1>
        <p>${esc(SITE.about || "")}</p>
      </section>
      <section class="project-covers">${covers}</section>`;
  }

  /* ---------- project page ---------- */
  function block(b) {
    switch (b.type) {
      case "heading": return `<h2 class="block-heading">${esc(b.text)}</h2>`;
      case "subheading": return `<h3 class="block-subheading">${esc(b.text)}</h3>`;
      case "list": return `<ul class="block-list">${(b.items || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
      case "text": return `<div class="block-text">${String(b.text || "").split(/\n\s*\n/).map(t => `<p>${esc(t).replace(/\n/g, "<br>")}</p>`).join("")}</div>`;
      case "image": return `<figure class="block-image"${parseInt(b.width) ? ` style="max-width:${parseInt(b.width)}px;margin-left:auto;margin-right:auto"` : ""}>${img(b.src)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
      case "gallery": return `<div class="block-gallery">${(b.images || []).map(s => img(s)).join("")}</div>`;
      case "video":
        if (b.youtube) return `<div class="block-video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(b.youtube)}" title="Video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
        return `<figure class="block-video file"><video src="${esc(url(b.src))}"${b.poster ? ` poster="${esc(url(b.poster))}" preload="none"` : ` preload="metadata"`} controls playsinline></video>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
      case "embed": return `<div class="block-embed"><iframe src="${esc(b.src)}" style="height:${parseInt(b.height) || 500}px" loading="lazy" allowfullscreen></iframe></div>`;
      default: return "";
    }
  }

  function renderProject(p, projects, gridHash) {
    document.title = `${p.title} — ${site().name || ""}`;
    const i = projects.indexOf(p);
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    const meta = [
      p.genre && `Genre: ${esc(p.genre)}`,
      p.teamSize && `Team Size: ${esc(p.teamSize)}`,
      p.roles && `Roles: ${esc(p.roles)}`,
      p.engine && `Engine: ${esc(p.engine)}`,
      p.tech && `Built with: ${esc(p.tech)}`,
      p.dates && esc(p.dates)
    ].filter(Boolean).map(m => `<div>${m}</div>`).join("");
    const links = (p.links || []).map(l => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("");
    // data-block = the block's position in p.blocks, so the editor can map the page back to the data.
    const blocks = (p.blocks || []).map((b, n) => block(b).replace(/^<(\w+)/, `<$1 data-block="${n}"`)).join("");

    app.innerHTML = `
      <article class="project">
        <header class="project-header">
          <h1>${esc(p.title)}</h1>
          <div class="project-meta">${meta}</div>
          ${links ? `<div class="project-links">${links}</div>` : ""}
        </header>
        <div class="project-blocks">${blocks}</div>
        ${projects.length > 1 ? `
        <nav class="project-nav">
          <a href="#${esc(prev.slug)}">&larr; ${esc(prev.title)}</a>
          <a href="#" data-home-inline>All Projects</a>
          <a href="#${esc(next.slug)}">${esc(next.title)} &rarr;</a>
        </nav>` : ""}
      </article>`;
    app.querySelector("[data-home-inline]")?.addEventListener("click", e => { e.preventDefault(); location.hash = gridHash; });
  }

  /* ---------- art page: 2D art and 3D models ---------- */
  // data-item = the entry's position in window.ART / window.MUSIC, for the editor.
  function intro(title, text, key) {
    return `<section class="masthead page-intro"><h1>${esc(title)}</h1>` +
      (text || window.SHOW_HIDDEN ? `<p data-intro="${key}">${esc(text || "")}</p>` : "") + `</section>`;
  }

  function renderArt() {
    const SITE = site();
    document.title = `Art — ${SITE.name || ""}`;
    const all = window.ART || [];
    const items = visible(all);
    const tile = it => {
      const i = all.indexOf(it);
      const label = it.title || (it.type === "model" ? "3D model" : "Artwork");
      const media = it.type === "model"
        ? `<model-viewer src="${esc(url(it.src))}" alt="${esc(label)}" auto-rotate rotation-per-second="20deg" interaction-prompt="none" disable-zoom disable-pan loading="lazy" reveal="auto" shadow-intensity="1" environment-image="neutral"></model-viewer>`
        : img(it.src, "", label);
      return `
        <figure class="art-tile${it.type === "model" ? " is-model" : ""}" data-item="${i}">
          <button type="button" class="art-open" data-open="${i}" aria-label="View ${esc(label)} larger">${media}${it.type === "model" ? '<span class="art-badge">3D</span>' : ""}</button>
          <figcaption>
            <div class="art-title">${esc(it.title || "")}</div>
            ${it.caption || window.SHOW_HIDDEN ? `<div class="art-caption">${esc(it.caption || "")}</div>` : ""}
            ${it.date || window.SHOW_HIDDEN ? `<div class="art-date">${esc(it.date || "")}</div>` : ""}
          </figcaption>
        </figure>`;
    };
    const section = (title, list) => list.length ? `
      <section class="art-section">
        <h2 class="art-heading">${title}</h2>
        <div class="art-grid">${list.map(tile).join("")}</div>
      </section>` : "";
    const models = items.filter(x => x.type === "model"), flat = items.filter(x => x.type !== "model");

    app.innerHTML = intro("Art", SITE.artIntro, "artIntro") +
      (items.length ? section("3D Models", models) + section("2D Art", flat)
        : `<p class="empty-note">No art here yet.</p>`);
    if (models.length) loadModelViewer();
    app.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => {
      if (!document.body.classList.contains("ed-editing")) openLightbox(all[+b.dataset.open]);
    }));
  }

  function loadModelViewer() {
    if (window.customElements && customElements.get("model-viewer")) return;
    if (document.querySelector("script[data-model-viewer]")) return;
    const s = document.createElement("script");
    s.type = "module"; s.src = MODEL_VIEWER; s.dataset.modelViewer = "";
    document.head.append(s);
  }

  // Full-size view: a big image, or a model you can spin and zoom.
  function openLightbox(it) {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", it.title || "Artwork");
    const media = it.type === "model"
      ? `<model-viewer src="${esc(url(it.src))}" alt="${esc(it.title || "3D model")}" camera-controls auto-rotate shadow-intensity="1" environment-image="neutral" touch-action="pan-y"></model-viewer>`
      : `<img src="${esc(url(it.src))}" alt="${esc(it.title || "")}">`;
    box.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="Close">&times;</button>
      <div class="lightbox-media${it.type === "model" ? " is-model" : ""}">${media}</div>
      <div class="lightbox-text">
        ${it.title ? `<div class="art-title">${esc(it.title)}</div>` : ""}
        ${it.caption ? `<div class="art-caption">${esc(it.caption)}</div>` : ""}
        ${it.type === "model" ? `<div class="art-date">Drag to spin, scroll or pinch to zoom.</div>` : ""}
      </div>`;
    const back = document.activeElement;
    const close = () => { box.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("lightbox-open"); back?.focus?.(); };
    const key = e => { if (e.key === "Escape") close(); };
    box.addEventListener("click", e => { if (e.target === box || e.target.closest(".lightbox-close")) close(); });
    document.addEventListener("keydown", key);
    document.body.append(box);
    document.body.classList.add("lightbox-open");
    box.querySelector(".lightbox-close").focus();
  }

  /* ---------- music page ---------- */
  function renderMusic() {
    const SITE = site();
    document.title = `Music — ${SITE.name || ""}`;
    const all = window.MUSIC || [];
    const items = visible(all);
    const row = it => {
      const i = all.indexOf(it);
      return `
        <article class="track" data-item="${i}">
          <div class="track-cover">${it.cover ? img(it.cover, "", "") : `<span aria-hidden="true">&#9835;</span>`}</div>
          <div class="track-body">
            <h2 class="track-title">${esc(it.title || "")}</h2>
            ${it.caption || window.SHOW_HIDDEN ? `<p class="track-caption">${esc(it.caption || "")}</p>` : ""}
            ${it.date || window.SHOW_HIDDEN ? `<div class="track-date">${esc(it.date || "")}</div>` : ""}
            <audio controls preload="none" src="${esc(url(it.src))}" aria-label="Play ${esc(it.title || "track")}"></audio>
          </div>
        </article>`;
    };
    app.innerHTML = intro("Music", SITE.musicIntro, "musicIntro") +
      (items.length ? `<section class="tracks">${items.map(row).join("")}</section>` : `<p class="empty-note">No music here yet.</p>`);
  }

  /* ---------- resume page: a tab for each PDF ---------- */
  let resumeTab = "resumeGrad";
  function renderResume() {
    const SITE = site();
    document.title = `Resume — ${SITE.name || ""}`;
    const tabs = RESUMES.filter(([k]) => SITE[k] || window.SHOW_HIDDEN);
    if (!tabs.some(([k]) => k === resumeTab)) resumeTab = (tabs[0] || [])[0];
    const cur = SITE[resumeTab];
    const label = (RESUMES.find(([k]) => k === resumeTab) || [])[1] || "";
    const viewer = cur
      ? `<div class="resume-actions">
           <a class="btn" href="${esc(url(cur))}" target="_blank" rel="noopener">Open PDF in a new tab</a>
           <a class="btn" href="${esc(url(cur))}" download>Download PDF</a>
         </div>
         <iframe class="resume-pdf" src="${esc(url(cur))}#view=FitH" title="${esc(label)} (PDF)"></iframe>`
      : `<p class="empty-note">No PDF yet. Add it in the editor under About &amp; links.</p>`;
    app.innerHTML = `
      <section class="masthead page-intro"><h1>Resume</h1></section>
      ${tabs.length > 1 ? `<div class="resume-tabs" role="tablist">${tabs.map(([k, t]) =>
        `<button type="button" role="tab" aria-selected="${k === resumeTab}" data-tab="${k}">${t}</button>`).join("")}</div>` : ""}
      <section class="resume" aria-label="${esc(label)}">${tabs.length ? viewer : ""}</section>`;
    app.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { resumeTab = b.dataset.tab; renderResume(); }));
  }

  function render(keepScroll) {
    const GAMES = visible(window.PROJECTS);
    const SOFTWARE = visible(window.SOFTWARE);
    const slug = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const onSoftwareGrid = slug === SOFTWARE_HASH;
    const onArt = slug === ART_HASH, onMusic = slug === MUSIC_HASH, onResume = slug === RESUME_HASH;
    const game = slug && GAMES.find(x => x.slug === slug);
    const software = slug && SOFTWARE.find(x => x.slug === slug);

    fillChrome();
    if (onResume) renderResume();
    else if (onArt) renderArt();
    else if (onMusic) renderMusic();
    else if (game) renderProject(game, GAMES, "");
    else if (software) renderProject(software, SOFTWARE, SOFTWARE_HASH);
    else if (onSoftwareGrid) renderGrid(SOFTWARE, "Software");
    else renderGrid(GAMES);

    // Tell the editor which list entry is on screen (empty on the grid pages).
    app.dataset.list = onResume ? "resume" : onArt ? "ART" : onMusic ? "MUSIC" : game ? "PROJECTS" : software ? "SOFTWARE" : onSoftwareGrid ? "software-grid" : "games-grid";
    app.dataset.index = game ? window.PROJECTS.indexOf(game) : software ? window.SOFTWARE.indexOf(software) : "";

    document.querySelector(".nav-games").classList.toggle("active", !game && !software && !onSoftwareGrid && !onArt && !onMusic && !onResume);
    document.querySelector(".nav-software").classList.toggle("active", onSoftwareGrid);
    document.querySelector(".nav-art").classList.toggle("active", onArt);
    document.querySelector(".nav-music").classList.toggle("active", onMusic);
    document.querySelector(".nav-resume").classList.toggle("active", onResume);
    if (keepScroll !== true) window.scrollTo(0, 0);
    window.dispatchEvent(new Event("site:render"));
  }

  window.SiteRender = render;
  bindChrome();
  // Music: only one track plays at a time.
  app.addEventListener("play", e => app.querySelectorAll("audio").forEach(a => { if (a !== e.target) a.pause(); }), true);
  render();
  window.addEventListener("hashchange", () => render());
})();
