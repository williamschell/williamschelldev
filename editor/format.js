/* Reads js/projects.js into plain data and writes it back out in the same
   style as the hand-written file. Used by the editor (edit.html) and by tests. */
(function (root) {
  "use strict";

  const DEFAULT_HEADER =
    "/* SITE CONTENT: edit it in the browser at edit.html, or by hand. See README.md. */\n\n";
  const LISTS = ["SITE", "PROJECTS", "SOFTWARE", "ART", "MUSIC"];
  // Hashes taken by the site's own pages, so no project can use them as a slug.
  const RESERVED = ["software", "art", "music", "resume"];
  const BLOCK_TYPES = ["heading", "subheading", "text", "list", "image", "gallery", "video", "embed"];
  // Project fields are always written in this order; unknown fields go just before links.
  const PROJECT_ORDER = ["slug", "title", "summary", "genre", "teamSize", "roles", "dates", "cover", "hoverCover",
    "engine", "tech", "hidden", "links", "blocks"];
  // Art and music entries are written in this order.
  const ITEM_ORDER = ["title", "type", "src", "cover", "caption", "date", "hidden"];
  const ID = /^[A-Za-z_$][\w$]*$/;

  const key = k => (ID.test(k) ? k : JSON.stringify(k));
  const defined = o => Object.entries(o).filter(([, v]) => v !== undefined);
  const rank = (k, order) => {
    const i = order.indexOf(k);
    return i < 0 ? (order === PROJECT_ORDER ? PROJECT_ORDER.indexOf("links") - 0.5 : order.length) : i;
  };

  function inline(v) {
    if (Array.isArray(v)) return v.length ? "[" + v.map(inline).join(", ") + "]" : "[]";
    if (v && typeof v === "object") {
      const e = defined(v);
      return e.length ? "{ " + e.map(([k, x]) => key(k) + ": " + inline(x)).join(", ") + " }" : "{}";
    }
    return JSON.stringify(v === undefined ? null : v);
  }

  function multiArr(arr, ind) {
    if (!arr.length) return "[]";
    const i2 = ind + "  ";
    return "[\n" + arr.map(x => i2 + inline(x)).join(",\n") + "\n" + ind + "]";
  }

  // One block per line, except lists, which put one bullet per line.
  function blockLines(arr, ind) {
    if (!arr.length) return "[]";
    const i2 = ind + "  ", i3 = i2 + "  ";
    return "[\n" + arr.map(b => {
      if (b && b.type === "list" && Array.isArray(b.items) && b.items.length) {
        const rest = defined(b).filter(([k]) => k !== "items").map(([k, v]) => key(k) + ": " + inline(v));
        return i2 + "{ " + rest.concat("items: [").join(", ") + "\n" +
          b.items.map(t => i3 + inline(t)).join(",\n") + "\n" + i2 + "] }";
      }
      return i2 + inline(b);
    }).join(",\n") + "\n" + ind + "]";
  }

  function obj(o, ind, order) {
    const i2 = ind + "  ";
    const entries = defined(o);
    if (order) entries.sort((a, b) => rank(a[0], order) - rank(b[0], order));
    const lines = entries.map(([k, v]) => {
      if (k === "blocks" && Array.isArray(v)) return i2 + "blocks: " + blockLines(v, i2);
      const one = i2 + key(k) + ": " + inline(v);
      if (Array.isArray(v) && one.length > 100) return i2 + key(k) + ": " + multiArr(v, i2);
      return one;
    });
    return lines.length ? "{\n" + lines.join(",\n") + "\n" + ind + "}" : "{}";
  }

  function serialize(data, header) {
    const names = LISTS.filter(n => n in data).concat(Object.keys(data).filter(n => !LISTS.includes(n)));
    const parts = names.map(n => {
      const v = data[n];
      let body;
      if (Array.isArray(v)) {
        body = v.length
          ? "[\n" + v.map(p => "  " + (p && typeof p === "object" && !Array.isArray(p) ? obj(p, "  ", n === "ART" || n === "MUSIC" ? ITEM_ORDER : PROJECT_ORDER) : inline(p))).join(",\n") + "\n]"
          : "[]";
      } else if (v && typeof v === "object") body = obj(v, "", null);
      else body = inline(v);
      return "window." + n + " = " + body + ";";
    });
    return (header == null ? DEFAULT_HEADER : header) + parts.join("\n\n") + "\n";
  }

  // The comment block above the data, kept as-is when the file is rewritten.
  function header(text) {
    const m = /^window\./m.exec(text);
    return m ? text.slice(0, m.index) : DEFAULT_HEADER;
  }

  // Runs the file with a stand-in `window` and returns the plain data it sets.
  function parse(text) {
    const w = {};
    new Function("window", text)(w);
    if (!w.SITE || typeof w.SITE !== "object") throw new Error("The file needs a  window.SITE = { ... }  section.");
    if (!Array.isArray(w.PROJECTS)) throw new Error("The file needs a  window.PROJECTS = [ ... ]  list.");
    if (w.SOFTWARE == null) w.SOFTWARE = [];
    if (!Array.isArray(w.SOFTWARE)) throw new Error("window.SOFTWARE has to be a list: [ ... ]");
    ["ART", "MUSIC"].forEach(n => {
      if (w[n] == null) w[n] = [];
      if (!Array.isArray(w[n])) throw new Error(`window.${n} has to be a list: [ ... ]`);
    });
    return JSON.parse(JSON.stringify(w));
  }

  function problems(data) {
    const out = [], seen = new Set();
    [["PROJECTS", "Games"], ["SOFTWARE", "Software"]].forEach(([list, label]) => {
      (data[list] || []).forEach((p, i) => {
        const name = (p && p.title) || `${label} #${i + 1}`;
        if (!p || typeof p !== "object") { out.push(`${label} #${i + 1} isn't a project`); return; }
        if (!p.title) out.push(`${name} has no title`);
        if (!p.slug) out.push(`${name} has no slug`);
        else {
          if (seen.has(p.slug)) out.push(`Two projects use the slug "${p.slug}"`);
          seen.add(p.slug);
          if (RESERVED.includes(p.slug)) out.push(`"${p.slug}" can't be a slug (the ${p.slug[0].toUpperCase() + p.slug.slice(1)} page uses it)`);
        }
        (p.blocks || []).forEach((b, j) => {
          if (!b || !BLOCK_TYPES.includes(b.type)) out.push(`${name}: block ${j + 1} has an unknown type "${b && b.type}"`);
        });
      });
    });
    [["ART", "Art"], ["MUSIC", "Music"]].forEach(([list, label]) => {
      (data[list] || []).forEach((it, i) => {
        const name = (it && it.title) || `${label} #${i + 1}`;
        if (!it || typeof it !== "object") { out.push(`${label} #${i + 1} isn't an entry`); return; }
        if (!it.src) out.push(`${label}: ${name} has no file`);
        if (list === "ART" && it.type !== "image" && it.type !== "model") out.push(`${label}: ${name} needs type "image" or "model"`);
      });
    });
    return out;
  }

  // Counts "[like this]" placeholders still waiting for real details.
  function placeholders(data) {
    let n = 0;
    (function walk(v) {
      if (typeof v === "string") n += (v.match(/\[[^\[\]\n]{2,}\]/g) || []).length;
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    })(data);
    return n;
  }

  // A new project laid out like the others: Achievements first (what a reviewer
  // skims for), then Overview and Design Process.
  function template(list, title, slug) {
    const p = { slug, title };
    if (list === "SOFTWARE") p.summary = "[One line for the card.]";
    p.teamSize = "Solo";
    p.roles = "[Your roles]";
    p.dates = "[Month Year]";
    p.cover = "";
    p.links = [];
    p.blocks = [
      { type: "heading", text: "Achievements" },
      { type: "list", items: ["[Start with a strong verb, and use a number where you can.]"] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "[Why you made it, what it is, how it was made, and who helped.]" },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "[A system or decision]" },
      { type: "text", text: "[The problem, what you tried, and what changed.]" }
    ];
    return p;
  }

  // Colour coding for the code pane: returns HTML with <span class="hl-..."> around each token.
  // Unfinished strings and comments (mid-typing) are simply left uncoloured.
  const TOKENS = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(window|true|false|null|undefined)\b|([A-Za-z_$][\w$]*)(?=\s*:)|(\b\d+(?:\.\d+)?\b)|([{}[\](),;=+])/g;
  const escHtml = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function highlight(text) {
    let out = "", last = 0, m;
    TOKENS.lastIndex = 0;
    while ((m = TOKENS.exec(text))) {
      out += escHtml(text.slice(last, m.index));
      const t = escHtml(m[0]);
      if (m[1]) out += `<span class="hl-comment">${t}</span>`;
      else if (m[2]) out += `<span class="hl-string">${t.replace(/\[[^\[\]\n]{2,}\]/g, "<mark>$&</mark>")}</span>`;
      else if (m[3]) out += `<span class="hl-keyword">${t}</span>`;
      else if (m[4]) out += `<span class="hl-key">${t}</span>`;
      else if (m[5]) out += `<span class="hl-number">${t}</span>`;
      else out += `<span class="hl-punct">${t}</span>`;
      last = TOKENS.lastIndex;
    }
    return out + escHtml(text.slice(last));
  }

  const api = { serialize, parse, header, problems, placeholders, template, highlight, BLOCK_TYPES, DEFAULT_HEADER, RESERVED };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PortfolioFormat = api;
})(this);
