# williamschell.dev

A static portfolio site. It has no build step and no framework: just HTML, CSS and JS, so it runs on any static host.

```
index.html        page shell (rarely edited)
css/style.css     all styling; colors and fonts are at the top under :root
js/projects.js    ← ALL YOUR CONTENT: name, bio, socials, the game and software lists, art and music
js/site.js        renders the grid and project pages (no need to edit)
edit.html         the in-browser editor for js/projects.js (see below)
preview.html      the site with a draft swapped in, shown inside edit.html
editor/           the editor's own code and styles
images/           put project images here, one folder per project (art in images/art, music in images/music)
CNAME             tells GitHub Pages to serve this at williamschell.dev
```

## Editing in the browser (edit.html)

Open `williamschell.dev/edit.html`, or `edit.html` straight from this folder. It isn't linked from the site.

- **Left:** `js/projects.js` as code. Type or paste into it, and the right side updates as you type.
- **Right:** the real site showing your draft. With **Click to edit** on, click any text and type, like a Word doc: titles, paragraphs (Enter starts a new one), bullets, captions, and the detail lines under the title. Hover over a block for buttons to move, delete, change its image or video, or add a new block below it.
- **Project details** covers what isn't text on the page: slug, cover images, button links, order, hiding and deleting. **About & links** covers your name, About Me, email, CV and socials. **+ Game** and **+ Software** start a new project from the usual template.
- **+ Art** and **+ Music** add an entry to the Art or Music page. **Choose file…** picks an image, a `.glb` 3D model or an audio file from your computer and shows it in the preview straight away. On the Art or Music page, hover an entry to move, edit or delete it, and click its title or caption to type.
- **Tablet** and **Phone** show the page at those widths.
- Your draft saves itself in this browser as you go, so you can close the tab and come back to it.
- **Publish** copies the finished file and opens GitHub's editor for `js/projects.js`. Paste over everything and commit, and the site updates about a minute later. Upload any new images to `images/` first. Publish lists any art or music files you picked, with a link to upload each folder.

**Why strangers can't change your site:** the editor only ever changes a draft in the browser it's open in. Someone else who opens `edit.html` just gets their own throwaway copy. The live site is files on GitHub, and only your GitHub login can change them.

Editing inside the page rewrites `js/projects.js` in a tidy, consistent layout. That drops `//` comments written inside the lists (the big comment at the top is always kept). Typing in the code side leaves your formatting exactly as you wrote it.

## Adding a game

1. Make a folder `images/<slug>/` and drop in a cover image (about 1.28:1, e.g. 1280×1000), an optional hover image, and any screenshots.
2. In `js/projects.js`, copy an existing project entry and paste it where it should appear. The list order is the homepage order, so put new games at the top.
3. Fill in `slug`, `title`, `teamSize`, `roles`, `dates`, `cover`, `hoverCover`, `links`, and the `blocks` that make up the project page (text, headings, images, galleries, YouTube videos, itch.io embeds). The block types are documented at the top of that file.
4. Commit and push. The project gets a cover on the homepage and its own page at `williamschell.dev/#<slug>`.

To hide a project without deleting it, add `hidden: true`.

## Adding software

The same steps, but add the entry to the `window.SOFTWARE` list in `js/projects.js`. It appears on the Software page at `williamschell.dev/#software`, and its own page is at `williamschell.dev/#<slug>`. To link to an app hosted in this repo, use a relative URL like `splotchle/`. Entries can also have a one-line `summary` for the card.

## Art and music

The **Art** page (`#art`) shows 2D art in a grid and 3D models in a viewer you can spin; click any piece to see it full size. The **Music** page (`#music`) lists tracks with a player. Each page stays out of the menu until it has something in it.

Add entries with **+ Art** / **+ Music** in the editor, or by hand in the `window.ART` and `window.MUSIC` lists at the bottom of `js/projects.js` (the format is in the comment at the top of that file). Use `.glb` for 3D models: a single file with its textures inside. GitHub's web upload takes files up to 25 MB.

## Resume

The **Resume** page (`#resume`) shows your resume PDFs, with a tab for the grad school version and one for the job version. In the editor, open **About & links** and use **Choose PDF…** for each one, then upload the PDFs to `images/resume/` (Publish lists them). A tab only appears once its PDF is set, and the page stays out of the menu until at least one is.

## Previewing locally

Open `index.html` in a browser. It works straight from disk.

## Hosting on GitHub Pages (free, HTTPS included)

`.dev` domains *require* HTTPS. GitHub Pages provides it automatically.

1. Create a GitHub repo (e.g. `williamschell.dev`) and push these files to the `main` branch.
2. Go to repo **Settings → Pages**, set Source to "Deploy from a branch", choose `main` / root, and save.
3. Under **Custom domain**, enter `williamschell.dev` (the CNAME file already has it).
4. At your domain registrar, add these DNS records:
   - `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` pointing to `<your-github-username>.github.io`
5. Once DNS resolves (from a few minutes up to a few hours), tick **Enforce HTTPS** in Settings → Pages.

Netlify and Cloudflare Pages also work: drag the folder in, or connect the repo, then add the custom domain.
