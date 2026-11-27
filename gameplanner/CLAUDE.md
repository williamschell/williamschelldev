# CLAUDE.md — Game Planner

Game Planner is a notepad for planning a video game: a game design document (GDD), a kanban board of to-dos split into art, programming, design and audio, a wall of captioned concept art, and exports. It lives at **https://williamschell.dev/gameplanner/** as a folder inside the GitHub Pages repo for williamschell.dev. Everything is kept in the browser, and signing in also keeps it in an account, the same one Streakle (`gametracker/`) uses.

Read this file before making changes. If something here conflicts with a direct instruction from William, follow William and suggest updating this file.

## 1. Hard constraints

- **No build step.** Plain HTML, CSS and native ES modules. No bundler, TypeScript, JSX or required `package.json`.
- **No runtime dependencies.** The one exception is `vendor/supabase.js`, the same pinned `@supabase/supabase-js` 2.119.0 (MIT) as Streakle's, loaded on demand by `api.js` only for signed-in browsers.
- **Local first.** The planner works fully signed out, offline, or with Supabase down. Nothing is uploaded until someone signs in.
- **The shared account.** Accounts live in Streakle's Supabase project, and the schema is `gametracker/supabase/schema.sql` (the 2026-11-10 migrations add `planner_projects` and `planner_images`). Keep `js/config.js` the same as `gametracker/js/config.js`. All security comes from RLS around `public.me()`. Never commit the `service_role` key.
- **Relative paths only.** The app is served from `/gameplanner/`. Never hard-code `williamschell.dev` except in meta tags.
- **Its own copies of shared helpers.** Never import from `../gametracker/` or other apps, even where code is the same (`ui.js` started as a copy of Streakle's).
- **Static and fast.** No analytics or trackers. Don't start file names with `_` (Jekyll ignores them).

## 2. Folder layout

```
gameplanner/
├── index.html          # App shell: top bar with tabs, the open game, theme toggle
├── index.js            # Entry point: routes, theme, top bar
├── css/styles.css
├── js/
│   ├── model.js        # Data shapes, cleaning, card ordering, the GDD template (pure)
│   ├── export.js       # Markdown, text and CSV for to-dos; Markdown for the GDD (pure)
│   ├── router.js       # Hash routes (parseHash is pure)
│   ├── store.js        # localStorage, the open game, every change, and sync with the account
│   ├── api.js          # All Supabase calls: the shared account, saving and fetching games and pictures
│   ├── images.js       # Concept art pictures: IndexedDB, shrinking, base64
│   ├── config.js       # Supabase URL + anon key (public values only), same as Streakle's
│   ├── ui.js           # Element builder, icons, toasts, dialogs, download, copy, print
│   └── views/          # gdd, board, daily, art, export, games, account
├── assets/             # favicon.svg, icons/sprite.svg, fonts/ (Patrick Hand + OFL.txt)
├── vendor/supabase.js
└── tests/              # index.html + tests.js for the pure modules, e2e.mjs for sync (§6)
```

`model.js` and `export.js` must stay **pure**: no DOM, no storage and no network.

## 3. Features

- **GDD** (`#/gdd`): an index card with the title, pitch, stage, genre, platforms, audience and tools, then a contents list with word counts, then the sections (the template is `GDD_TEMPLATE`). Sections can be renamed, added, moved and removed (with undo). Everything saves as it's typed.
- **To-dos** (`#/todos`, `#/todos/<discipline>`): four columns (Backlog, To do, Doing, Done). Each to-do is a sticky note colored by discipline, with a thumbtack colored by priority (red high, blue normal, green low; the priority is also written on the note). Notes move by drag and drop or by the arrow buttons on each note, which work by keyboard and touch. The filters show one discipline at a time. A card can have notes, a priority and a due date, and overdue cards say so.
- **Daily** (`#/daily`): a small game for uninspired days. Each game gets 3 of its unfinished to-dos picked for today, weighted toward Doing, high priority and due soon (`pickDaily` in `model.js`, seeded by game and date so every tab agrees). Tick one off and it moves to Done on the board (unticking puts it back where it was). Each pick can be swapped for another, "Add one more" adds another, and "Shuffle" replaces the unticked ones. A streak counts days in a row with at least one ticked off.
- **Art** (`#/art`): concept art for the open game, pinned up like photos with a caption under each. Pictures come in from the button, by dropping files on the page, or by pasting. They can be moved earlier or later, removed (with undo), and opened bigger, with the arrow keys going through them. PNG, JPEG, WebP and GIF; SVG is refused.
- **Export** (`#/export`): to-do lists filtered by discipline and column, grouped by discipline or column, as a Markdown checklist, plain text or CSV. Copy, download or print. The GDD can be copied, downloaded or printed as Markdown. Backups are a JSON file of every game, with its pictures as data URLs. Restoring asks whether to replace or keep games that are already here.
- **Games** (`#/games`): several games, each with its own GDD and board. Open, rename, delete, or start a new one. The open game's name is in the top bar.
- **Account** (`#/account`, from the top bar): sign in or create an account with a username and password, change the password, sign out or delete the account. It's the Streakle account, so the name on boards and friends are managed in Streakle.

## 4. Data

- localStorage, prefix `gameplanner:`: `data` (`{ projects, currentId }`), `theme`, `export` (the export choices), `lastDiscipline` and `daily` (per game: today's `date`, `picks`, the column each ticked one came `from`, `rolls`, and the `days` with something ticked off, for the streak). `daily` stays in this browser and is never synced.
- A project is `{ id, name, createdAt, updatedAt, meta, sections[], cards[], art[] }`. An art piece is `{ id, image, caption, width, height, createdAt }`, where `image` is the id of its picture.
- **Pictures are not in localStorage** (it holds about 5 MB in all). They're in IndexedDB, database `gameplanner`, store `images`, as Blobs keyed by picture id (`images.js`). A picture never changes once saved. `prepareImage` shrinks anything over 1600 px or 350 KB to WebP (JPEG where the browser can't make WebP), aiming for under 900 KB; smaller PNG, JPEG, WebP and GIF files are kept as they are. Pictures no game uses are removed from the browser at startup only, so Undo still works. The order of `cards` is the order on the board. `placeCard` and `shiftCard` in `model.js` are the only ways that order changes.
- Everything read from storage or a backup goes through `cleanData`/`cleanProject`/`cleanCard`, so bad data is repaired, not trusted.
- Saves happen 300 ms after a change, and right away when the page is hidden. A failed save shows a toast and never throws. Another tab's save is picked up through the `storage` event.

### Sync (`store.js`, sync section)

- **Signed in, the account is the lasting copy.** A game is one document (the same shape as a backup), stored whole in `planner_projects`. Changes go up 1.5 s after they happen (a throttle, so typing still saves), and other devices' changes come down on open and on returning to the tab, at most every 20 s.
- **Nothing is overwritten.** Every save carries the version this device last saw. If another device saved that game since, the server refuses and returns its copy: the edits made here are kept as "Name (this device)" and the original takes the server's version. A delete that loses a race is undone.
- `gameplanner:sync` holds `syncedAs` (the account these games belong to), `pulledAt`, each game's server `versions`, `dirty` (changed, not yet sent) and `tombstones` (deleted, not yet sent). Only one tab syncs at a time (`navigator.locks`).
- **One sign-in for the whole site.** Both apps are on one origin, so they share the anonymous Supabase session and `gametracker:account` (`{ username }`). Each sync compares that with `syncedAs`: signed in elsewhere means this browser's games join the account; signed out elsewhere means games the account has are removed here and unsent ones stay. A `storage` listener catches it in open tabs.
- Joining an account sends every game except the untouched "My game" stand-in, which is dropped once the account brings real games. Signing out here warns about unsent changes, then clears the browser. Deleting the account leaves the games in the browser.
- **Pictures** go to `planner_images`, once each, just before the first save of a game that uses them. `onServer` in the sync state lists the ones the account has. Pictures a game uses that this browser lacks come down after each pull, 30 at a time. After art is removed, the next sync with nothing unsent calls `tidy_planner_images()`, which drops the account's pictures no live game uses (except ones uploaded in the last 10 minutes). A picture that won't go up never holds back the game: other devices show it as missing until it does.
- Limits (server): 1 MB per game, 100 games and 10 MB per account, 60 saves a minute per device. Pictures: 1.5 MB each, 200 and 50 MB per account, 30 uploads a minute per device.

## 5. Look

The same notepad as Streakle (see `gametracker/CLAUDE.md` §10): ruled paper with a red margin, a cardboard top with the sections as tabs, Patrick Hand, and controls drawn in pen. Light mode is navy on cream, dark mode is maroon on near-black. Things that add to a list are sticky notes with thumbtacks. The overview and dialogs are index cards. GDD text is written on its own ruled lines. Discipline colors are `--art`, `--programming`, `--design` and `--audio`, and a label always goes with the color. The page widens to 1280 px on the board.

Every control works by keyboard with a visible focus ring, icon buttons have `aria-label`, and animation respects `prefers-reduced-motion`. Views redraw through `redrawKeepingFocus`, which puts focus back by `data-focus`.

## 6. Testing

Run from the repo root so the subpath matches production:

```
python -m http.server 8000
# http://localhost:8000/gameplanner/
# http://localhost:8000/gameplanner/tests/
node gameplanner/tests/tests.js     # the same tests, without a browser
```

`tests/e2e.mjs` drives Game Planner and Streakle in Chrome against the real shared schema in PGlite, using Streakle's Supabase stand-in (`gametracker/tests/schema.mjs`). It needs the same two packages as Streakle's (see `gametracker/CLAUDE.md` §9): `$env:GT_TEST_DEPS = '<somewhere>'; node gameplanner/tests/e2e.mjs`. It covers joining, edits and deletes between two devices, conflicts, concept art (shrinking, pictures and captions reaching the other device, tidying, backups), and signing in and out across the two apps.

## 7. Working agreements for Claude

- Stay inside `gameplanner/`. Linking it from the homepage should be confirmed with William first.
- Don't add dependencies, a build step or another backend without asking. Schema changes go into `gametracker/supabase/schema.sql` as a dated migration, and never weaken an RLS policy.
- Keep this file up to date when the architecture changes.
