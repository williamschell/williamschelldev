/* ==========================================================================
   SITE CONTENT — this is the only file you need to edit.
   ==========================================================================

   EASIEST WAY: open williamschell.dev/edit.html (or edit.html on your computer),
   click into the page and type, then press Publish. See README.md.
   (Editing in the page rewrites this file neatly, and that drops any // comments
   written inside the lists below. This top comment is always kept.)

   SITE: cv is a link to your CV / resume (Google Drive, a PDF in /images, etc.);
   leave it "" to hide the CV link. Social types with icons: linkedin, youtube,
   github, itch, email. Anything else shows a generic link icon.

   ADDING A NEW PROJECT
   1. Put its images in /images/<slug>/  (e.g. images/my-game/cover.jpg)
   2. Copy one of the project blocks below, paste it where you want it in the
      list (the order here is the order on the page), and fill it in.
      Games go in window.PROJECTS, and software goes in window.SOFTWARE.
   3. Save, commit, push. Done.

   Cover images look best at about 1.28 : 1 (e.g. 1280 x 1000 px).
   Leave `cover` / `hoverCover` empty ("") and a colored placeholder is shown.
   Every project needs a unique slug, and "software" is taken by the Software page.

   OPTIONAL CARD LINES — leave any of these out and that line isn't shown:
     summary, teamSize, roles, dates
   OPTIONAL PAGE LINES: engine ("Engine: ..."), tech ("Built with: ...")

   PROJECT PAGE BLOCKS — stacked top to bottom on the project's page:
     { type: "heading",    text: "Section title" }
     { type: "subheading", text: "A smaller title inside a section" }
     { type: "text",       text: "A paragraph. Blank lines start new paragraphs." }
     { type: "list",       items: ["A bullet point", "Another bullet point"] }
     { type: "image",      src: "images/slug/shot.png", caption: "optional" }
                         // (optional: width: 360 shows a tall or small image at that size, centered)
     { type: "gallery",    images: ["images/slug/a.png", "images/slug/b.png"] }
     { type: "video",      youtube: "dQw4w9WgXcQ" }      // just the YouTube video ID
     { type: "video",      src: "images/slug/trailer.mp4" } // or a self-hosted file
                         // (optional: poster: "images/slug/still.jpg", caption: "...")
     { type: "embed",      src: "https://itch.io/embed-upload/...", height: 600 }

   PAGE LAYOUT — every project follows the same order:
     Overview (what it is, how it was made, who helped)
     Achievements (bullet points, each starting with a strong verb and a number where possible)
     Design Process (one subheading per system or decision: the problem, what you tried, what changed)
   Anything in [square brackets] is a placeholder waiting for real details.
   ========================================================================== */

window.SITE = {
  name: "William Schell",
  aboutTitle: "About Me",
  about:
    "Hello! My name is William Schell. I have been coding and making video games " +
    "since I was just 12 years old! Ten years later, and I am much more vetted " +
    "in the profession now. I am slated to graduate from Virginia Tech in May of " +
     "2027 with a Bachelors in Computer Science. Below are some of the projects " +
     "I have worked on during my time here!",
  email: "williamschelldev@gmail.com",
  cv: "",            // link to your CV / resume (Google Drive, PDF in /images, etc.) — leave "" to hide
  socials: [
    // types with icons: linkedin, youtube, github, itch, email. Anything else shows a generic link icon.
    { type: "linkedin", url: "https://www.linkedin.com/in/william-schell/" },
    { type: "itch",     url: "https://duckzi8.itch.io/" },
    { type: "youtube",  url: "https://www.youtube.com/@your-handle" },
    { type: "email",    url: "mailto:williamschelldev@gmail.com" }
  ]
};
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------
// GAMES GO HERE WOOOO
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------
window.PROJECTS = [
  {
    slug: "Poke Party",
    title: "Poke Party",
    teamSize: "Solo",
    roles: "Game Design, Programming, Map Design, Networking, Playtesting",
    dates: "October - November 2026",
    cover: "images/poke-party/posters/highlight_reel.jpg",
    hoverCover: "images/poke-party/posters/fencing.jpg",
    engine: "Godot 4.6 (GDScript, WebAssembly)",
    tech: "JavaScript, WebRTC, Cloudflare Workers + Durable Objects, GLSL, Pokemon Showdown",
    links: [{ label: "Visit pokeparty.club", url: "https://pokeparty.club" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "video", src: "images/poke-party/videos/highlight_reel.mp4", poster: "images/poke-party/posters/highlight_reel.jpg", caption: "Highlight reel: the title, the board game and 13 minigames, played by bots." },
      { type: "text", text: "Poke Party is a browser party game for up to 10 players: a Mario Party-style board game crossed with Pokemon. Friends on the couch join with keyboards, gamepads or their own phones (Jackbox-style), and friends who aren't in the room can watch a live stream of the game and play along from their own browser.\n\nEveryone picks a starter, hops around one of 9 boards collecting coins, catching wild Pokemon and battling, and after every round a roulette picks one of 66 minigames. The goal is to collect the most Minior, the game's stars.\n\nI built the first prototype in October 2026. That project was lost on another computer, so I rebuilt it from my design notes starting November 22 and expanded it to its current size in under a week, play-testing with friends between each batch of changes. I designed the game, laid out the maps, aimed the cameras and made or sourced the custom assets." },
      { type: "text", text: "Unofficial fan project. Not affiliated with or endorsed by Nintendo, Game Freak, Creatures or The Pokemon Company. All rights belong to their owners." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built a complete party game with 66 minigames and 9 boards, playable in the browser by up to 10 players mixing keyboards, gamepads, phones and bots.",
        "Turned phones into controllers over a relay server I wrote on Cloudflare Workers, then upgraded them to direct WebRTC links that cut input latency from 100-1000 ms to about 5-20 ms.",
        "Added remote play: friends watch the game's video and audio streamed peer-to-peer and control a player from their own browser.",
        "Ran the open-source Pokemon Showdown battle engine inside the WebAssembly build, and mapped all 851 Pokemon moves to board-game powers.",
        "Gave every minigame bot AI with three difficulty levels, and used headless bot matches at 6x speed to regression-test the whole game.",
        "Took a ~39,000-line codebase (158 typed GDScript files, 95 scenes) from design notes to a played-and-tested game in under a week.",
        "[Add a result: play-test sessions, number of players, or favourite feedback.]"
      ] },
      { type: "gallery", images: ["images/poke-party/maps/land_and_sea.png", "images/poke-party/maps/alola.png", "images/poke-party/maps/rayquaza_ascent.png"] },
      { type: "heading", text: "Design Process" },

      { type: "subheading", text: "The Board Game" },
      { type: "text", text: "Each round, everyone hits a dice block and hops around the board. Spaces give or take coins and start duels, Pokemon battles, wild catches, Move Shops, evolutions and gambles. Every one of the 9 boards has its own rules: on Land and Sea, 48 spaces spiral up a volcano to Groudon, who sells the Minior at the top; in the Safari Zone the Swords of Justice roam and block roads so you have to turn around; in the Celadon Game Corner a hidden Team Rocket lab opens for one player at a time.\n\nBlacephalon hosts as the announcer, reading every line aloud with a recorded sound per letter, with a different voice for each speaker." },
      { type: "video", src: "images/poke-party/videos/board_three_lakes.mp4", poster: "images/poke-party/posters/board_three_lakes.jpg", caption: "Three Lakes: rolling for turn order, hopping down to the board, and catching a wild Pokemon off a spin wheel." },
      { type: "gallery", images: ["images/poke-party/maps/celadon_game_corner.png", "images/poke-party/maps/legendary_raceway.png", "images/poke-party/maps/safari_zone.png"] },

      { type: "subheading", text: "66 Minigames, Shaped by Play-Tests" },
      { type: "text", text: "Minigames come in free-for-all, teams, pairs, 1 vs All, 2 vs All and 1v1 duel formats, and a roulette picks both the format and the game. Every batch of changes came out of a play session with friends. Fencing, a split-screen sword duel, was the clear favourite, while the Rhythm Fight duel was \"by far the most hated\", so I followed up with five new skill-based duels: Quick Draw, Jousting, Arm Wrestling, Archery and Volt Rally, all best-of-5.\n\nOther changes came the same way. Players rarely found the dice moves, so common moves were remapped to \"choose your roll\". Jousting confused people, so its controls were redesigned. Turn timers stressed people out, so they're now off by default." },
      { type: "video", src: "images/poke-party/videos/fencing.mp4", poster: "images/poke-party/posters/fencing.jpg", caption: "Fencing, the play-test favourite: a split-screen, over-the-shoulder 1v1 duel with directional swings and blocks." },
      { type: "gallery", images: ["images/poke-party/minigames/rapidash_joust.png", "images/poke-party/minigames/machamp_arm.png", "images/poke-party/minigames/decidueye_archery.png", "images/poke-party/minigames/pachirisu_rally.png"] },
      { type: "video", src: "images/poke-party/videos/cyclizar_bikes.mp4", poster: "images/poke-party/posters/cyclizar_bikes.jpg", caption: "Cyclizar Bikes: 4-way split-screen light-cycle survival." },
      { type: "video", src: "images/poke-party/videos/gengar_mansion.mp4", poster: "images/poke-party/posters/gengar_mansion.jpg", caption: "Gengar's Haunted Mansion: first-person co-op, where one partner turns and the other throws." },
      { type: "image", src: "images/poke-party/minigames_contact_sheet.jpg", caption: "All 66 minigames." },

      { type: "subheading", text: "Phones as Controllers" },
      { type: "text", text: "Every device goes through one input model, so gameplay code never knows whether a keyboard, gamepad, phone, bot or remote player is driving. Phones open pokeparty.club/c, type a 4-letter room code and connect through a relay I wrote on Cloudflare Workers and Durable Objects, with one Durable Object per room and a host secret so a dropped game keeps its room and its phones.\n\nThe relay measured 100-1000 ms of latency, which is far too slow for action games. So phones now upgrade to a direct WebRTC data channel to the game, around 5-20 ms, and keep the relay as an automatic fallback. Typing games switch the phone to a text box with its own keyboard, and the page blocks every browser zoom and gesture so two thumbs never zoom it mid-game." },
      { type: "gallery", images: ["images/poke-party/phone_join.png", "images/poke-party/phone_controller.png", "images/poke-party/phone_typing.png"] },

      { type: "subheading", text: "Remote Play" },
      { type: "text", text: "At pokeparty.club/v, a friend anywhere types the room code and watches the game's canvas and audio streamed peer-to-peer over WebRTC, with a fraction of a second of delay instead of the several seconds of a Discord stream. A Play button turns their keyboard or gamepad into a controller. Networks that block direct connections get TURN relay credentials minted on demand by the relay server, only for rooms with a live game." },
      { type: "image", src: "images/poke-party/viewer_join.png", caption: "The remote viewer: watch and play from anywhere with the room code." },

      { type: "subheading", text: "Real Pokemon Battles in the Browser" },
      { type: "text", text: "Battles run on the open-source Pokemon Showdown simulator, bundled into a JavaScript file that loads beside the WebAssembly build and talks to Godot through its JavaScript bridge. Desktop and editor builds use a stand-in engine written in GDScript with Showdown's own move and type data, so battles can be tested without a browser. Node scripts export Showdown's data for all 1,025 species and 851 moves into the game." },
      { type: "video", src: "images/poke-party/videos/poke_battle.mp4", poster: "images/poke-party/posters/poke_battle.jpg", caption: "Pokebattle: a 3D 1v1 battle driven by the Showdown engine." },

      { type: "subheading", text: "Data Over Code" },
      { type: "text", text: "Pokemon, moves, spaces, minigames and maps are all data, so adding content rarely needs engine code. Every line of text (1,122 of them) goes through one text bank, and every colour (478 named colours from the 46-colour Apollo palette) through one colour bank, so the game can be reworded or recoloured without touching code. Four editor tools rebuild the project from scratch, including ~290 sprite downloads, 15+ generated scenes and every data file, which is how I reconstructed it after the original was lost. It also means swapping in original creatures would be a data change, not a rewrite." },

      { type: "subheading", text: "Look and Feel on a Web Budget" },
      { type: "text", text: "The game renders at 640x360 with pixel-perfect scaling on Godot's WebGL 2 renderer. Worlds are 3D with 2D billboard sprites that hop, squash and breathe, each cropped to its visible pixels with a pivot at its feet so every Pokemon stands exactly on its ring. An automatic cel-shading and outline pass covers every plain prop, and a procedural backdrop system fills the horizon with forests, cities and cloud seas so no map ever shows empty void. Split-screen supports up to 10 players sharing one world." },
      { type: "video", src: "images/poke-party/videos/samurott_draw.mp4", poster: "images/poke-party/posters/samurott_draw.jpg", caption: "Samurott's Quick Draw: wait for the \"!\" and draw first, but watch out for Zoroark faking it." },

      { type: "text", text: "Credits: battle engine and fan-made Gen 6+ sprites from the Pokemon Showdown / Smogon community, sprite archive from PokeAPI, move sound effects from the Pokemon Reborn team. Videos are silent because the in-game music is from the official games." }
    ]
  },
  {
    slug: "Bullet Ant",         // used in the URL: williamschell.dev/#example-game-one
    title: "Bullet Ant",
    teamSize: "Solo",
    roles: "Game Design, Programming, 2D Art, Sound, Music",
    dates: "5 Day Game Jam, July 2026",
    cover: "images/bullet-ant/cover.jpg",
    hoverCover: "images/bullet-ant/hover.jpg",
    engine: "Godot 4.6",
    links: [
      { label: "Play on itch.io", url: "https://duckzi8.itch.io/bullet-ant" }
    ],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Bullet Ant is a high score boss rush. The bug fusion king of Yardia has stolen your nest's queen, and you are a bullet ant with, well, bullets. His endless army of fused bug bosses stands in your way: survive as long as you can and push for the top of the leaderboard.\n\nI built it solo in 5 days for the Stop Killing Games Community Jam 2026, whose theme was High Score Chasers. It's still in development, and the planned Steam release aims for 4000+ boss combinations along with refined graphics, audio and music." },
      { type: "gallery", images: ["images/bullet-ant/firefly-fight.jpg", "images/bullet-ant/beetle-fight.jpg"] },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Designed and built a complete boss rush solo in 5 days, handling all code, art, sound and music.",
        "Created a modular fusion system where every boss is assembled from a head, body and legs, producing 343 unique bosses from 7 species.",
        "Integrated an online leaderboard with SilentWolf, turning a single-player game into a competition between players.",
        "Added online co-op through Steam, with the host running the bosses and each player's own machine deciding when they get hit.",
        "[Add a result: jam placement, itch.io plays or ratings, or Steam wishlists.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Fusion Bosses" },
      { type: "text", text: "Every boss is built from three parts: head, body and legs. Each part brings one attack, so a boss always fights with three, and each of its three phases powers them up. Building bosses out of parts let a small set of handmade pieces turn into far more fights than I could have made one at a time in 5 days.\n\nThe first three bosses are pure, a single species throughout, so players learn each species' attacks on their own. Bosses 4 and 5 fuse two species, and from boss 6 on they fuse three. With seven species (Spider, Firefly, Rhino Beetle, Cicada, Asian Hornet, Mantis and Cricket), any part can pair with any other. A Rhino Beetle body hardens for 80% damage reduction, while a Cicada body sheds husks that turn into mini bosses if you don't destroy them in time.\n\n[What didn't work at first? For example, a fusion that was unfair or unreadable, and how you fixed it.]" },
      { type: "image", src: "images/bullet-ant/parts.png", caption: "Every species' head, body and legs. Any head can go on any body with any legs." },
      { type: "image", src: "images/bullet-ant/name-card.jpg", caption: "Each fusion gets a name built from its parts as you're lowered into the arena: an Asian Hornet head, Mantis body and Cicada legs." },
      { type: "gallery", images: ["images/bullet-ant/fusion-mantis.jpg", "images/bullet-ant/fusion-cricket.jpg"] },
      { type: "subheading", text: "Score as Currency" },
      { type: "text", text: "Your score is both the goal and the money. Everything in the shop is paid for out of it, so every upgrade is a real tradeoff: getting stronger means giving up points you're chasing.\n\nAfter each win you're graded S through F on weapon accuracy, damage received and time to complete, and those grades raise or lower your score multiplier. That rewards playing well, not just surviving." },
      { type: "image", src: "images/bullet-ant/grade.jpg", width: 620, caption: "The grade screen after a fight: accuracy, survival and speed add up to the grade." },
      { type: "subheading", text: "Weapons and Upgrades" },
      { type: "text", text: "The shop opens after every fight with one gun and two upgrades. You can only carry one gun, so buying a new one replaces yours. The nine guns range from a 30-round assault rifle to a single-shot sniper that deals 150 damage, and every gun appears once before any repeat, so a run always shows you the full range." },
      { type: "subheading", text: "Collecting Every Fusion" },
      { type: "text", text: "With 343 possible bosses, a collection screen keeps track of every fusion you've beaten and the best grade you got against it. Filters for head, body and legs keep the whole list browsable." },
      { type: "image", src: "images/bullet-ant/collection.jpg", width: 760, caption: "The collection, filtered to Spider bodies." },
      { type: "subheading", text: "Online Co-op" },
      { type: "text", text: "Runs can be played together online through Steam. The host runs the real game: the bosses, their attacks, the score, grades and shop. Every player's own machine runs their own ant, so moving and shooting always feel instant, and each machine decides when its own player gets hurt. If a bullet hit you on your screen, it hit you.\n\n[What was hardest about making co-op feel fair?]" }
    ]
  },
  {
    slug: "Cavity",
    title: "Cavity",
    teamSize: "Team of 2",
    roles: "Game Design, Programming, 2D Art, 3D Art, Sound, Music, Writing",
    dates: "14 Day Game Jam, July 2026",
    cover: "images/cavity/cover.jpg",
    hoverCover: "images/cavity/hover.jpg",
    engine: "Godot 4.6",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/cavity" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Cavity is a rogue-like deck building TCG boss rush. You've signed up for the championship at Cavity, a hole-in-the-underground arena, and you have to beat 7 bosses in a row to take the title. Open card packs, tune your deck between rounds and keep in mind that not everyone gets to the end by playing fair. Eat or be eaten.\n\nA run takes anywhere from 10 to 30 minutes. I made the 2D art, 3D art, music (using free samples), story and code. [Teammate's name] did [their role]. I plan to keep working on the game after this release." },
      { type: "image", src: "images/cavity/table.jpg" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built a complete rogue-like deckbuilder with 7 boss opponents in 14 days.",
        "Designed 65 cards (28 attacks, 20 abilities, 11 items and 6 stats) from about 20 reusable card effects, so new cards rarely needed new code.",
        "Wrote a separate AI strategy for each of the 7 opponents.",
        "Drew a pixel art scene for every critter card and built the 3D table and opponent they're played against.",
        "Wrote the story and produced the soundtrack from free samples.",
        "[Add a result: jam placement, itch.io downloads or ratings.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Cute Cards, Vicious Game" },
      { type: "text", text: "The cards look cute and cuddly, but they're vicious. Each critter gets its own pixel art scene, which plays against the dark 3D table and the stranger waiting across it. That contrast sets the tone before the first card is played." },
      { type: "gallery", images: ["images/cavity/card-art-1.png", "images/cavity/card-art-2.png", "images/cavity/card-art-3.png", "images/cavity/card-art-4.png"] },
      { type: "image", src: "images/cavity/menu.jpg", caption: "The main menu, with the title spelled out in scattered cards." },
      { type: "subheading", text: "A Card Game on a 3D Table" },
      { type: "text", text: "The card game itself is a flat 2D screen, drawn onto the surface of a 3D table in a dark arena. You play it from your seat, facing your opponent, or press Tab to look straight down at the table." },
      { type: "image", src: "images/cavity/hand.jpg", caption: "The card game as it's drawn onto the table: three slots per side, your hand along the bottom." },
      { type: "subheading", text: "Building a Deck" },
      { type: "text", text: "Your deck holds 15 cards. Between rounds you open themed card packs (Cowboy, Fire, Happy, Mouse and School) and swap new cards in from your collection, filtered by attacks, abilities, items and stats." },
      { type: "image", src: "images/cavity/deck-builder.jpg", caption: "The deck builder: your 15-card deck on the left, your collection on the right." },
      { type: "subheading", text: "Balancing a Run" },
      { type: "text", text: "To win, you balance exertion, your card slots, your deck and your strategy. Card packs and deck changes between rounds let each run grow differently, while keeping a full run between 10 and 30 minutes.\n\n[How exertion works, and what changed in balancing after playtests.]" },
      { type: "subheading", text: "Opponents Who Don't Play Fair" },
      { type: "text", text: "Each of the 7 opponents has its own strategy in code: the Cardaholic, the Gunslinger, the Brute, the Pyromaniac, a tutorial opponent and two finales. Each one also takes the seat across from you in its own color.\n\n[How bosses cheat or bend the rules, and how you made that feel fair to the player.]" },
      { type: "gallery", images: ["images/cavity/opponent-teal.jpg", "images/cavity/opponent-yellow.jpg", "images/cavity/opponent-red.jpg"] },
      { type: "image", src: "images/cavity/opponent.jpg", caption: "Each opponent talks to you across the table." }
    ]
  },
  {
    slug: "In Sheeps Clothing",
    title: "In Sheep's Clothing",
    teamSize: "Team of 2",
    roles: "Game Design, Writing, Programming, 3D Map Art, Sound",
    dates: "2 Day Personal Game Jam, August 2026",
    cover: "images/in-sheeps-clothing/cover.jpg",
    hoverCover: "images/in-sheeps-clothing/hover.jpg",
    engine: "Godot 4.6",
    links: [{ label: "View on itch.io", url: "https://duckzi8.itch.io/in-sheeps-clothing" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Hello boss! You're a farmer keeping your flock safe. Every evening as you let your sheep in, several conniving wolves try to slip in with the herd, and one mistake can cost you several sheep overnight. Stay vigilant and watch your flock grow over the week.\n\nI made it in two days as a challenge to see how fast I could finish a game, like a game jam just for myself. I did the environment, gameplay, story and sound. The sheep and fox models were made by Chloe Dresner." },
      { type: "image", src: "images/in-sheeps-clothing/checkpoint.jpg", caption: "Every visitor at the gate has to be checked before you let them in or turn them away." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Designed and finished a complete game in 2 days as a self-set challenge.",
        "Created three separate ways to catch a wolf, each testing a different skill.",
        "Wrote night-by-night dialogue for 11 named sheep, with a story that unfolds over the week.",
        "Built the 3D farm environment, wrote the story and made the sound.",
        "[Add a result: itch.io plays, ratings or player feedback.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Spot the Wolf" },
      { type: "text", text: "You have three ways to catch a wolf: have the sheep repeat a phrase after you, verify its ID against the database, and look closely for any sign of a wolf peeking out of its sheep costume. Each one asks for a different kind of attention (listening, checking records and looking), so no single habit is enough to catch every wolf.\n\nEvery wolf fails exactly one check. On its ID, a wolf might have a misspelled name or a number that's slightly off from the Flock Registry.\n\n[Which check did players rely on most, and did you change anything because of it?]" },
      { type: "gallery", images: ["images/in-sheeps-clothing/fake-id.jpg", "images/in-sheeps-clothing/registry.jpg"] },
      { type: "text", text: "Above: Wooly's ID says 018024D, but the Flock Registry says 018204D. Two digits are swapped, so this Wooly is a wolf." },
      { type: "image", src: "images/in-sheeps-clothing/wolf-ear.png", width: 420, caption: "A wolf whose disguise is slipping: there's a dark wolf ear poking out of the wool." },
      { type: "gallery", images: ["images/in-sheeps-clothing/approach.jpg", "images/in-sheeps-clothing/story.jpg"] },
      { type: "subheading", text: "Raising the Stakes Over a Week" },
      { type: "text", text: "One mistake can cost several sheep overnight, and the flock grows over the week, so every decision at the gate carries weight.\n\nThe game runs over 7 nights, each a 5-minute shift. Wolves start out obvious and get subtler every night: how badly a wolf fails its check drops from 100% on the first night to 15% by the last. On the first nights a wolf can show two wolf parts, later only one, and from night three a wolf may wear another sheep's accessories instead." },
      { type: "subheading", text: "Scoping for Two Days" },
      { type: "text", text: "[What you cut or simplified to finish in two days, and what you'd add with more time.]" }
    ]
  },
  {
    slug: "Autumn Painting",
    title: "Autumn Painting",
    teamSize: "Team of 2",
    roles: "Team lead, Programming, Map Design, Game Design, 3D Art, Audio",
    dates: "48-hour Game Jam, 2026",
    cover: "images/autumn-painting/cover.jpg",
    hoverCover: "images/autumn-painting/hover.jpg",
    engine: "Godot 4.6",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/autumn-painting" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Autumn truly is a beautiful time of the year! Autumn Painting is a cozy, artsy multiplayer game set in a park inspired by Acadia National Park. Join friends or strangers, then go on a hike, chat, paint or take photos, and keep your eyes open for wildlife.\n\nWe made it for the Autumn Jam 2026, and a full release on Steam is planned with much more content. I led the team and did the programming, game design, map design and audio. Character design was by Chloe Dresner, and we shared the 3D art." },
      { type: "image", src: "images/autumn-painting/painting.jpg", caption: "Set up an easel anywhere in the park and paint what you see." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Led a team of 2 to ship an online multiplayer game in 48 hours.",
        "Built the game's Steam multiplayer, with public, private and local lobbies for up to 12 players.",
        "Built a painting system with adjustable brushes, and a photo camera with zoom and 7 filters.",
        "Designed a park map inspired by Acadia National Park.",
        "[Add a result: jam placement, downloads, or Steam page wishlists.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "A Game Without Goals" },
      { type: "text", text: "There are no goals, just things to enjoy. You can place an easel and paint, pull out a camera and show photos from your album to other players, chat, customize your character and change the time of day. Every activity is something to share with the people around you, which keeps the focus on being together." },
      { type: "image", src: "images/autumn-painting/overlook.jpg", caption: "Exploring the park with a friend." },
      { type: "subheading", text: "Painting" },
      { type: "text", text: "Set an easel down anywhere and paint what's in front of you. Each brush can be tuned: how closely its dabs are spaced, how much paint it puts down, how much it blends with colors already on the canvas, how much it wobbles, and whether it tapers. New brushes are just image files dropped into a folder. Friends can paint on the same easel together." },
      { type: "gallery", images: ["images/autumn-painting/easel.jpg", "images/autumn-painting/portrait.jpg"] },
      { type: "subheading", text: "The Photo Camera" },
      { type: "text", text: "The camera zooms from a wide angle to a close telephoto and has 7 filters: golden, crispy, black and white, sepia, vintage and film, plus none. Photos are saved to your own photos folder. Pick any saved photo or painting from your album and hold it up on a sign for everyone nearby to see." },
      { type: "gallery", images: ["images/autumn-painting/camera.jpg", "images/autumn-painting/sepia.jpg"] },
      { type: "subheading", text: "Characters" },
      { type: "text", text: "Every player is a low-poly fox, with outfits like sweaters, a sweater vest and scarves. Character design was by Chloe Dresner." },
      { type: "gallery", images: ["images/autumn-painting/character.jpg", "images/autumn-painting/fox-model.jpg"] },
      { type: "subheading", text: "Multiplayer" },
      { type: "text", text: "I built the game's Steam infrastructure. Players can host a public lobby for anyone to join, a private one for invited friends, or a local one for solo play, with up to 12 players. The host keeps the clock, so the whole park goes through dawn, day, dusk and night together. [The hardest part of getting it working in 48 hours.]" },
      { type: "subheading", text: "Bringing Acadia to the Map" },
      { type: "text", text: "[What you took from Acadia National Park, and how you laid out the trails and views.]\n\nThe ground was sculpted with the Terrain3D plugin, and I wrote a small tool that generates the low-poly grass clumps scattered across it." },
      { type: "image", src: "images/autumn-painting/meadow.jpg" },
      { type: "subheading", text: "Wildlife" },
      { type: "text", text: "Bunnies hop around the park, and each one reacts to the players around it: how close you are, how fast you're moving, and whether you're coming straight at it. They grow suspicious or start to trust you, and steer around obstacles and threats instead of running through them." }
    ]
  },
  {
    slug: "An Odd Case",
    title: "An Odd Case",
    teamSize: "Solo",
    roles: "Game Design, Programming, Sound",
    dates: "VTGDC Fall 2026 Game Jam",
    cover: "images/anoddcasecover.png",
    hoverCover: "",
    engine: "Godot",
    links: [{ label: "Play on itch.io", url: "https://duckzi8.itch.io/odd-crimes" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "The year is 3050. You're a detective in the city, and after a rough last year, the only cases you get are the ones deemed too silly for anyone else to handle. They have no clue how serious they truly are.\n\nAn Odd Case is an online multiplayer shooter that runs in the browser on an always-on server, so anyone can hop in at any time. I made it solo in Godot for the VTGDC Fall 2026 jam. Music and sounds were either recorded by me or downloaded for free from Pixabay." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built an online multiplayer shooter that runs in the browser on an always-on server.",
        "Designed a server-wide boss fight that every player chips away at together across sessions.",
        "Wrote about 70% of the code new for the jam while losing most of a day to other commitments.",
        "[Add a result: jam placement, number of players, or bosses defeated.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "A Shared Boss Fight" },
      { type: "text", text: "The whole server works together over time to defeat a boss. It's meant to take a while, with players chipping away at it across sessions, and there's always another boss behind it. Players vote on a lead at the job board in their office, then head out to take it on. Because the server is always on, progress keeps going even when you log off." },
      { type: "subheading", text: "Scarce Ammo, Forced Teamwork" },
      { type: "text", text: "Everyone gets a minimal number of bullets per round, which makes teamwork crucial: nobody can carry a fight alone. The game is still playable when nobody else is online, and you can always just chat with friends." },
      { type: "subheading", text: "Working Under a Time Crunch" },
      { type: "text", text: "I was unable to work on the game for much of the jam's Saturday, so I repurposed some code from older projects and wrote about 70% of the code new for this one. [What you cut to make the deadline.]" }
    ]
  },
  {
    slug: "Mira",
    title: "Mira",
    teamSize: "Solo",
    roles: "Game Design, Programming, 3D Art, Writing, Music",
    dates: "3 Day Game Jam",
    cover: "images/miracover.jpg",
    hoverCover: "",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/mira" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Mira is a short, atmospheric sci-fi experience set on the planet Rema. You play as Rea, a girl living with her father in their sheltered home city after her mother's mysterious disappearance, and discover her world alongside her.\n\nIt's a story about memory, addiction and carving your own path, with an original soundtrack and an atmospheric 3D open world to explore. I made it solo over 3 days for a game jam, and it was my first ever 3D game." },
      { type: "gallery", images: ["images/mira/street.jpg", "images/mira/alley.jpg", "images/mira/lamp.jpg"] },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Made my first 3D game solo in 3 days, including the world, story and code.",
        "Composed an original soundtrack for the game.",
        "Built an explorable 3D open world focused on atmosphere and storytelling.",
        "[Add a result: jam placement, downloads or ratings.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Atmosphere First" },
      { type: "text", text: "As my first 3D game, I focused on atmosphere and storytelling rather than complex mechanics. [How lighting, music and the city's layout set the mood.]" },
      { type: "subheading", text: "Telling Rea's Story" },
      { type: "text", text: "[How the story is told as you explore: dialogue, objects, places.]" },
      { type: "subheading", text: "Looking Back" },
      { type: "text", text: "I hope to give Mira a complete art and music overhaul one day. [What you learned here that you used in later 3D games.]" }
    ]
  }
];











//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------
// SOFTWARE GO HERE WOOOO
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------


window.SOFTWARE = [
  {
    slug: "Portfolio Editor",
    title: "Portfolio Editor",
    summary: "Edit this website like a Word doc, with a live side-by-side preview.",
    teamSize: "Solo",
    roles: "Design, Programming",
    dates: "November 2026",
    cover: "images/portfolio-editor/cover.png",
    hoverCover: "images/portfolio-editor/editing.png",
    tech: "JavaScript, HTML, CSS",
    links: [{ label: "Open the editor", url: "edit.html" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "This website has no build step and no database: every project lives in one JavaScript file. That kept the site simple to host, but editing meant hunting through a long file of code for the right sentence.\n\nThe Portfolio Editor puts that file on the left and the real site on the right, showing your draft as you type. Click any text on the page and type over it like a Word doc, move or delete sections, add images and videos, and start new projects from a template. When it's ready, one button hands the finished file to GitHub to publish." },
      { type: "image", src: "images/portfolio-editor/cover.png", caption: "The colour-coded file on the left, and the real site showing the draft on the right." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built two-way editing: typing on the page rewrites the code, and typing in the code redraws the page.",
        "Made it safe to host publicly with no server or password: the editor can only change a draft in your own browser, and publishing needs a GitHub login.",
        "Kept the original site renderer, so the preview is exactly what visitors will see, at desktop, tablet and phone widths.",
        "Wrote a file writer that turns the edited data back into readable code in the same style as the hand-written file.",
        "[Add a result: how much faster editing your portfolio got, or how many pages you've edited with it.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Safe Without a Server" },
      { type: "text", text: "A password or secret link would only hide the editor, and a page on a static site can't change the site anyway. So the editor never tries to. Your draft lives only in your browser and saves itself as you go. Publish copies the file and opens GitHub's own editor for it, so GitHub's login is the only lock that matters. Anyone else who finds the editor just gets a throwaway copy." },
      { type: "subheading", text: "Click to Edit" },
      { type: "text", text: "The preview is the real site running the real renderer, with the draft swapped in. In edit mode, each piece of text is tied back to its place in the data, so typing in a paragraph, bullet or caption changes exactly that value. Enter starts a new paragraph or bullet, pasted text is stripped of formatting, and empty fields show faint hints of what goes there." },
      { type: "image", src: "images/portfolio-editor/editing.png", caption: "Hovering a section shows buttons to move it, delete it or add a block below it." },
      { type: "subheading", text: "Keeping Code and Page in Sync" },
      { type: "text", text: "The page and the code are two views of the same data. Edits made in the code are run and sent to the page, and a mistake shows an error while the page keeps the last version that worked. Edits made on the page are written back out as tidy code that keeps the file's top comment, and Undo steps back through both kinds of change. The code is colour-coded, with unfinished placeholder text in square brackets highlighted so nothing gets published by accident." }
    ]
  },
  {
    slug: "Splotchle",
    title: "Splotchle",
    summary: "A daily drawing challenge.",
    teamSize: "Solo",
    roles: "Design, Programming",
    tech: "JavaScript, Canvas, Supabase",
    cover: "images/splotchlecover.png",
    links: [{ label: "Open Splotchle", url: "splotchle/" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Splotchle is a daily drawing challenge. Everyone gets the same weird blob each day. Draw whatever you see in it, post it to the public gallery, and like what other people came up with. Free play offers endless new blobs, and those drawings can be shared in their own Unlimiteds gallery." },
      { type: "image", src: "images/splotchle/draw.png", caption: "The drawing studio with today's blob: brushes, fill and eraser along the bottom, and rotate, size and blob style on the right." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Generated a new blob every day entirely in the browser, identical for every player, with no server involved.",
        "Built a drawing studio with textured brushes, flood fill, an eraser and undo/redo.",
        "Ran public galleries on Supabase, secured entirely by database rules rather than client code.",
        "Kept the first load under 200 KB with plain JavaScript and no build step.",
        "[Add a result: number of players, drawings posted or longest streak.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Generating the Blob" },
      { type: "text", text: "Each blob is generated from a seed using metaballs, noise and marching squares, then smoothed into curves. The same seed always gives the same shape, so the daily blob is just the date turned into a seed, and a blob can be shared as a link." },
      { type: "subheading", text: "One Blob for Everyone" },
      { type: "text", text: "Like Wordle, everyone gets the same challenge each day, which is what makes the gallery interesting: you see how differently people read the same shape. Gallery cards show each drawing side by side with its blob, and the app tracks your daily streak." },
      { type: "image", src: "images/splotchle/all-time.png", caption: "The All-Time gallery: every drawing beside the blob it started from." },
      { type: "subheading", text: "Galleries and Safety" },
      { type: "text", text: "Posting uses anonymous accounts, so there's no sign-up. Every rule about who can post, like or report is enforced by the database itself, and drawing, saving and streaks all keep working offline." },
      { type: "image", src: "images/splotchle/unlimiteds.png", caption: "Unlimiteds: free play drawings, each on its own blob." },
      { type: "image", src: "images/splotchle/mine.png", caption: "Mine: your own drawings and streak, saved on your device." }
    ]
  },
  {
    slug: "Novle",
    title: "Novle",
    summary: "A daily short story challenge with one prompt for everyone.",
    teamSize: "Solo",
    roles: "Design, Programming, Writing",
    tech: "JavaScript, Supabase",
    cover: "images/novlecover.png",
    links: [{ label: "Open Novle", url: "novle/" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Novle is a daily short story challenge. Everyone gets the same prompt, genre and word limit each day. Write a story, post it to the public gallery, and like the ones other people wrote. Practice mode is there for writing outside the daily challenge." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Generated a daily prompt, genre and word limit from the date alone, so every writer gets the same challenge, even offline.",
        "Made writing, autosaving drafts and streaks work without a connection.",
        "Ran a public story gallery with likes on Supabase.",
        "[Add a result: number of writers or stories posted.]"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "A Prompt from the Date" },
      { type: "text", text: "Each day's challenge is computed in the browser from the date, so there's no server to wait on and every writer sees the same prompt at local midnight. The prompts come from a hand-written bank that's easy to grow." },
      { type: "subheading", text: "Writing First" },
      { type: "text", text: "Drafts autosave about once a second, and saving a story counts toward your streak whether or not you post it. Posting is optional, so the daily habit doesn't depend on sharing." }
    ]
  },
  {
    slug: "Streakle",
    title: "Streakle",
    summary: "One page for all your daily games, with streaks and leaderboards.",
    teamSize: "Solo",
    roles: "Design, Programming",
    tech: "JavaScript, Supabase",
    dates: "November 2026",
    cover: "",
    links: [{ label: "Open Streakle", url: "gametracker/" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Streakle keeps track of the daily web games you play, like Wordle, Connections, Krillion and Splotchle. Keep your list on one page, jump to each game, paste your result, keep your streaks, and compare scores with friends and everyone else.\n\nIt's styled like a spiral notepad, with games as a to-do list and anything you can add pinned on as a sticky note." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Supported 24 daily games out of the box, reading pasted share text for 19 of them, plus custom games.",
        "Designed an overall leaderboard that fairly combines very different scores (guesses, times, points and percentages) into one daily ranking.",
        "Built username and password accounts that sync your whole history across devices.",
        "Covered the app and its database rules with 206 automated end-to-end checks."
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Comparing Scores That Don't Compare" },
      { type: "text", text: "Every game scores differently: Wordle counts guesses, the Mini counts seconds, Krillion awards points and Enclose Horse gives a percentage. For the overall board, finishing any game earns 50 points, and how well you did adds up to 50 more. Games with a fixed scale are scored on it, and the rest are scored against the best result on the board. Your day is the total, so finishing more games matters, and one lucky Wordle can't win the day." },
      { type: "subheading", text: "Local First, Then Accounts" },
      { type: "text", text: "Streakle works in the browser with no account at all. But clearing browsing data would wipe a player's whole history, so I added accounts with just a username and password, which suits a game shared between friends. Signing in merges what's in the browser into the account, and every device keeps a copy." },
      { type: "subheading", text: "A Notepad Look" },
      { type: "text", text: "[Why the notepad style, and how sticky notes and index cards map to the app's actions.]" }
    ]
  },
  {
    slug: "Worldbuilder",
    title: "Worldbuilder",
    summary: "A 3D map and codex for building a fictional universe.",
    teamSize: "Solo",
    roles: "Design, Programming",
    tech: "JavaScript, three.js",
    cover: "images/worldbuildercover.png",
    links: [{ label: "Open Worldbuilder", url: "worldbuilder/" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Worldbuilder is a tool for building a fictional universe. Lay it out on a 3D map, with star systems, free worlds, binary pairs and stations that you can drag into place. Alongside the map, a codex keeps track of its peoples, factions, characters, religions, languages, technology, animals and plants." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built an interactive 3D map where star systems, worlds and stations can be dragged into place.",
        "Designed a codex covering 9 kinds of entries, from factions to plants, with built-in search.",
        "Added export and import, so a universe can be backed up and shared.",
        "I have used this website to shape my universe where many of my games take place. It has been used by a few writer friends of mine to plan out their books as well."
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "The Map" },
      { type: "text", text: "[Why a 3D map, and how you kept it easy to place and move things in 3D.]" },
      { type: "subheading", text: "The Codex" },
      { type: "text", text: "[How the codex is organized, and how entries connect to places on the map.]" }
    ]
  },
  {
    slug: "Spinner",
    title: "Spinner",
    summary: "Chain spinning wheels together to generate anything.",
    teamSize: "Solo",
    roles: "Design, Programming",
    cover: "images/spinnercover.png",
    links: [{ label: "Open Spinner", url: "spinner/" }],
    blocks: [
      { type: "heading", text: "Overview" },
      { type: "text", text: "Spinner links decision wheels into chains, so a series of spins can generate anything. It starts with a sample chain that generates a character for Deadlock, and you can build your own wheels and sort them into folders." },
      { type: "image", src: "images/spinner/wheel.png", caption: "The sample Deadlock chain: wheels and folders on the left, and the editor on the right, where each entry can branch to its own next wheel." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Designed a branching chain system where any single result can change which wheel comes next.",
        "Built a chain map that shows how every wheel connects.",
        "Included a ready-made Deadlock character generator as a sample chain.",
        "This is a website created for me and my friends, for character concepts and random decisions."
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Chains and Branches" },
      { type: "text", text: "Each wheel can lead to a default next wheel, and any single entry can branch somewhere else, so one result can change what gets asked next. Branched wheels was an idea of mine so that there could be further elaboration on certain results. Let's say, for example, in regards to character concepts, when animal is rolled, what kind of animal can then be further elaborated" },
      { type: "subheading", text: "Seeing the Whole Chain" },
      { type: "text", text: "Branches get hard to follow quickly, so a chain map shows how the wheels connect. Just a small little extra feature I added so visualization could be easy when creating." },
      { type: "image", src: "images/spinner/chain-map.png", caption: "The chain map. Solid arrows are a wheel's default next wheel, and dashed arrows are branches for specific entries." },
      { type: "subheading", text: "Themes and Settings" },
      { type: "text", text: "Spinner comes in four color themes: Maroon and white, Blue and white, Cutesy pink, and Sketchpad. You can turn the tick sound and auto-spin on or off and pick how long a spin lasts. Everything is stored in the browser, with backup export and import to keep it safe or move it to another device." },
      { type: "image", src: "images/spinner/settings.png", width: 360 }
    ]
  }
];
