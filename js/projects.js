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
   OPTIONAL PAGE LINES: genre ("Genre: ..."), engine ("Engine: ..."), tech ("Built with: ...")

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
     (optional) one eye-catching image or video, right under the title
     Achievements (bullet points, each starting with a strong verb and a number where possible)
     Overview (why you made it, what it is, how it was made, who helped)
     Design Process (one subheading per system or decision: the problem, what you tried, what changed)
   Anything in [square brackets] is a placeholder waiting for real details.

   ART PAGE (williamschell.dev/#art) — window.ART, one entry per piece:
     { title: "Fox", type: "model", src: "images/art/fox.glb", caption: "optional", date: "optional" }
     { title: "Card art", type: "image", src: "images/art/card.png", caption: "optional" }
     type "model" shows a 3D viewer you can spin (use .glb files); "image" is 2D art.
   MUSIC PAGE (williamschell.dev/#music) — window.MUSIC, one entry per track:
     { title: "Theme", src: "images/music/theme.mp3", cover: "optional image", caption: "optional", date: "optional" }
   Either page is left out of the menu while its list is empty. Add hidden: true to hide one entry.
   SITE.artIntro and SITE.musicIntro are optional lines shown at the top of those pages.
   RESUME PAGE (williamschell.dev/#resume) — SITE.resumeGrad and SITE.resumeJob are paths to
     PDFs, e.g. "images/resume/grad.pdf". The page shows a tab for each one that is filled in.
   ========================================================================== */

window.SITE = {
  name: "William Schell",
  aboutTitle: "About Me",
  about: "Hello! My name is William Schell. I am slated to graduate from Virginia Tech in May of 2027 with a Bachelors in Computer Science. I am currently pursuing Grad school to further my knowledge in design, as well as further study accessibility in video games, specifically when it comes to optic nerve hypoplasia. Below are some of the projects I have worked on during my time here!",
  email: "williamschelldev@gmail.com",
  cv: "",
  resumeGrad: "images/resume/William_Schell_Resume_Grad_School.pdf",
  resumeJob: "images/resume/William_Schell_Resume_Job.pdf",
  socials: [
    { type: "linkedin", url: "https://www.linkedin.com/in/william-schell/" },
    { type: "itch", url: "https://duckzi8.itch.io/" },
    { type: "youtube", url: "https://www.youtube.com/@your-handle" },
    { type: "email", url: "mailto:williamschelldev@gmail.com" }
  ]
};

window.PROJECTS = [
  {
    slug: "Exposed",
    title: "Exposed",
    summary: "Online 4v1 Multiplayer Horror",
    genre: "Asymmetrical Multiplayer Horror (4 vs 1)",
    teamSize: "Team of 4",
    roles: "Lead Programmer",
    dates: "September - December 2026",
    cover: "images/exposed/cover.jpg",
    hoverCover: "images/exposed/hover.jpg",
    engine: "Unity 6",
    tech: "C#, HLSL, Mirror, FizzySteamworks",
    links: [],
    blocks: [
      { type: "list", items: [
        "Built the online multiplayer for a 5 player horror game. Steam lobbies and relay, synced movement, win screens and rounds.",
        "Programmed an alien character: can walk on any wall, ceiling and floor, knock out humans, carry them and cocoon them to wall. Also programmed the human side of this interaction.",
        "Created the alien's ultrasound vision and look using a custom shader with a 10 thousand ray scan which was triggered by the alien players voice through proximity chat.",
        "Proximity voice chat for all players, distortion in the alien and alert pings on the alien screen when humans are too loud"
      ] },
      { type: "video", src: "images/exposed/trailer.mp4", poster: "images/exposed/cover-wide.jpg", caption: "1 minute trailer" },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Four humans are stuck in an abandoned mall with an alien, the game is a five player asymmetric horror experience where an alien is pitted against four human players. The humans win by filling a proof meter through means of photos, videos and audio of the alien, the alien wins by having every human cocooned at the same time.\n\nEach human has their own unique mechanic. The Investigator takes photos with her polaroid, the Influencer records on her phone, Dave records audio and throws beer bottles as a distraction, and the Security Guard lights the way with a flashlight." },
      { type: "gallery", images: ["images/exposed/lobby.jpg", "images/exposed/alien-intro.jpg"] },
      { type: "subheading", text: "Team" },
      { type: "list", items: [
        "William Schell (me), Lead Programmer: multiplayer, lobbies, alien, voice chat, ultrasound, human physics and round flow, 3D Artist: beer bottle, Alien, mall exterior, trees , UI artist: UI art, 2D art including loading screens and win screens.",
        "Ryan Frank, Gameplay Programmer: human movement, cameras and recording",
        "Logan Joyce, 3D Artist: Alien, Dave, Investigator and Security Guard models and rigs, animation, stores and UI design",
        "Travis Hylton, 3D Artist: the mall gray-box and the Influencer model",
        "Ethan Moore and Yoel Abraham: soundtrack",
        "Assistance was supplied through our professor, thank you Zach Duer!"
      ] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Knocking the Humans Down" },
      { type: "text", text: "In the first version, the alien won as soon as every human was on the floor at once. A knockout lasts 30 seconds, so often the alien could snowball and win the round almost immediately once humans were found.\n\nTo fix this, I split the attack process into three steps. The alien knocks a human out, picks up their ragdoll, then cocoons them on a wall or floor. Teammates can cut a cocooned player free by holding F for 6 seconds, and letting go early resets the bar. The alien now only wins when everyone is cocooned at the same time. Secondly, we increased human sprint speed and decreased the aliens speed to make escape possible\n\nBeing found no longer ends the match. The alien has to spend the time stopping to grab and cocoon you before continuing to chase other players. Cocooning adds another level of gameplay for humans as they need to look out for each other more, and camping by the alien is countered by recording it." },
      { type: "gallery", images: ["images/exposed/ragdoll.jpg", "images/exposed/carry.jpg"] },
      { type: "subheading", text: "Ultrasound" },
      { type: "text", text: "The mall is pitch black for the humans, and the alien needs to have a sense that is worse in some ways and better in others. My first ultrasound shader I created sent out a pulse every 2.5 second on its own, so the alien got its information for free. The idea was to cut the aliens visual sense in a unique way that gave the humans a chance without making it unfair for the alien.\n\nI chose to then tie the alien's microphone to its ultrasound scans. Talking into your mic now sends out a pulse, and only once every four seconds. Each pulse fires out ten thousand rays, leaving dots as it collides. Ones that hit humans are marked in red. This was another gameplay choice, as the alien now may have a hard time navigating the all blue environment, but an easier time spotting humans in it. The dots are a snapshot, so humans are meant to leave a husk of the last scan.\n\nThe intention of this design is so that the alien has to make noise to see far, and the humans have a method of hearing the alien coming easier." },
      { type: "image", src: "images/exposed/ultrasound.jpg", caption: "The alien's view" },
      { type: "gallery", images: ["images/exposed/scan.jpg", "images/exposed/ceiling.jpg"] },
      { type: "subheading", text: "Noise" },
      { type: "text", text: "I wrote the proximity chat with the idea that voices come from the actual characters and fade with distance. The alien's voice is pitched and distorted and will echo throughout the building.\n\nThis is connected to the game, as talking loudly, sprinting, jumping, snapping a photo and smashing a bottle gives the alien a ping of your location. The humans need to talk and take photos tot win, but they can also cause their own demise by doing so." },
      { type: "subheading", text: "The Alien and Movement" },
      { type: "text", text: "The alien started with a similar movement scheme and same controller type as the players, but evolved over time. To let it climb, I rebuilt its movements onto a physics body that looks for nearby surfaces, then turns to match the players view to whichever surface the alien is on.\n\nLater, I made it so that sprinting flattens the alien into a puddle of goop. The idea was to change from the normal formula of stealth. Often times games offer a sacrifice of movement to increase stealth, in Exposed the alien sacrifices its sight further in order to gain speed and stealth." },
      { type: "gallery", images: ["images/exposed/goop.jpg", "images/exposed/alien.jpg"] },
      { type: "subheading", text: "Five Players in one Networked Game" },
      { type: "text", text: "Networking was by far the longest process of the creation of Exposed. I went from a basic Mirror lobby, through a fight with relay servers, to finding games over a local network, and finally settling on Steam lobbies through FizzySteamworks. I kept a local mode as well, so the game can be tested without Steam for when the team needed to run it alone.\n\nThe most persistent and hardest bug was with grabbing players as the alien. Ragdolls are simulated separately on each player's machine, so a body could be in one place on the alien's screen and somewhere else on the actual server. Grabs that looked perfect ended up doing nothing, which personally caused frustration. The alien's own game now gets to decide who they are aiming at, and the server follows along." },
      { type: "heading", text: "Final Thoughts" },
      { type: "text", text: "Exposed was a large lesson in what it was like to work with a team fully through the life cycle of game development. Having meetings where we discussed what each person needed to get done, and picking up the work when needed are lessons that I will carry into my future games.\n\nExposed also taught me even further about creating a multiplayer game, especially one through Unity. Being my first project through Unity, I found myself reading through documentation more often than actually working on the project.\n\nMy favorite system to build here was the voice chat. When originally drafting the idea of Exposed, we thought to include voice chat because it was going to be silly. But as I wrote the code for it, I shaped it into something else. I turned it from a silly feature into one that could actually shape how the game flows. Speaking too loud can end up getting your whole team cocooned, and hearing an alien yell can mean that its already too late for you.\n\nIf I were to continue this project, there is a lot I would like to address. I would give the mall a personality, with many more props and an intentional layout, reanimate each of the characters, create a proper lobby browser (joining one right now currently drops you in the first one it finds), and continue to balance how quickly the proof meter fills versus how quickly the alien can win. I would also add a shader to the game, and more sound effects." },
      { type: "heading", text: "Full Gameplay Video" },
      { type: "video", src: "images/exposed/showcase.mp4", poster: "images/exposed/lobby.jpg", caption: "Full Showcase!" }
    ]
  },
  {
    slug: "Bullet Ant",
    title: "Bullet Ant",
    summary: "2D Roguelike Boss Rush",
    teamSize: "Solo",
    roles: "Game Design, Programming, 2D Art, Sound, Music",
    dates: "5 Day Game Jam, July 2026",
    cover: "images/bullet-ant/cover.jpg",
    hoverCover: "images/bullet-ant/hover.jpg",
    engine: "Godot 4.6",
    tech: "Godot, Krita, LMMS",
    links: [{ label: "Play on itch.io", url: "https://duckzi8.itch.io/bullet-ant" }],
    blocks: [
      { type: "list", items: [
        "Ranked 12th overall out of 334 entries in the Stop Killing Games Jam 2026, ranked 3rd in the “Fun” category.",
        "Developed an endless boss-rush roguelike in which the player balances their score and utility against endless bosses.",
        "Engineered a modular enemy generation system combining 10 bug types to yield 1,000+ distinct boss variants.",
        "Balanced gameplay, wave scaling, and part combinations."
      ] },
      { type: "image", src: "images/bullet-ant/parts.png", caption: "Every species head, body and legs. These get mix and matched." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Bullet Ant placed 12th overall out of 334 games in the Stop Killing Games Jam 2026. It placed in 3rd for fun",
        "Designed and built a complete boss rush solo in 5 days, handling all design, code, art, sound and music",
        "Created a modular fusion system where every boss is assembled from a head, body and legs, producing 343 unique bosses from 7 species. This number is now to 10 species with 1000 unique bosses.",
        "Integrated an online leaderboard with SilentWolf, turning a single-player game into a competition between players",
        "Added online co-op through Steam, with the host running the bosses and each player's own machine deciding when they get hit"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "I built it solo in 5 days for the Stop Killing Games Community Jam 2026, whose theme was High Score Chasers. It's still in development, and the planned Steam release aims for 4000+ boss combinations along with refined graphics, multiplayer, audio, music and a story mode. The release is currently planned for February.\n\nBullet Ant is a high score boss rush. The bug fusion king of Yardia has stolen your nest's queen, and you are a bullet ant with, well, bullets. His endless army of fused bug bosses stands in your way: survive as long as you can and push for the top of the leaderboard.\n\nBelow are images of the games state for the Stop Killing Games Community Jam 2026." },
      { type: "gallery", images: ["images/bullet-ant/firefly-fight.jpg", "images/bullet-ant/beetle-fight.jpg"] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "The Bosses" },
      { type: "text", text: "In order to maximize the amount of unique possibilities for players in the game jam, I decided to build a system I had yet to see in any rogue-like I have played. Every boss is built from a bugs three parts; their head, body and legs. Each head carries one attack pattern, each body has one support abilities and each pair of legs either brings a new attack or new support ability. The abilities and attacks for each body part ramp up and act uniquely depending on which of the three phases of the boss fight the player is in. Building bosses procedurally like this allowed for much more than I could have handcrafted in five days, and allows for so many unique, interesting battles with their combinations.\n\nIn terms of progression, I chose to keep things simple for the player at first. The first three bosses will always be pure, the same bug for each body part. Then as you get to bosses 4 and 5, it splits the body parts between two different bugs. Once you get to boss #6 and beyond, it begins to mix and match any three bugs. At the time of the jams release, this consisted of seven bugs: Spider, Firefly, Rhino Beetle, Cicada, Asian Hornet, Mantis and Cricket. Now there are three more, which I will keep unnamed for now, as well as art overhauls for many. Below, you can see the art overhaul for Spider and the Rhino Beetle in effect.\n\nAt first, the game was incredibly hard. Almost unplayable with how hard it was. I brought in my friend who had hundreds of hours in the bullet hell genre for playtesting, and he struggled deeply at first. I then brought in players with all sorts of experience in the genre, and they all struggled as well. I spent the last day of the game jam just having new people playtest the game and tweaking and adjusting numbers as needed to make it challenging, yet playable. The biggest example of this change is the spider, who started off with a movement pattern of constantly scurrying around and never stopping, to now darting from location to location with a several second pause between each. Before, it was unplayable and ridiculously hard, causing a certain end to a run. Now, it is both playable and a fun opponent. " },
      { type: "subheading", text: "Art Direction" },
      { type: "text", text: "When initially designing the characters, I went for a realistic top down approach. I wanted the game to look like it was taking place in your back yard in real life (in pixel art style). Since the game jam however, I have worked to overhaul this art style to be unique and special to the game. The new direction it is headed in is heavily inspired by biopunk, in a dystopian future where the termite king runs a horrific society in Yardia. " },
      { type: "image", src: "images/bullet-ant/name-card.jpg", caption: "Each fusion will split its names to create a new one. Above is the Asian Hornet head + Mantis body + Cicada legs." },
      { type: "gallery", images: ["images/bullet-ant/fusion-mantis.jpg", "images/bullet-ant/fusion-cricket.jpg"] },
      { type: "subheading", text: "Score as Currency" },
      { type: "text", text: "For the theme \"High Score Chasers\" this was another idea I believed to be unique and new. The idea is that you get scored against a boss based on 3 areas on how well you did: Accuracy (% of bullets you hit), Survival (amount of hits you took), and Speed (how fast you beat the boss).\n\nYour score represents two things in the game and you must decide which is more important to you: your leaderboard score and your coins. You can spend an amount of your score in the shop to buy upgrades for your run, but that'll take away from your leaderboard score." },
      { type: "image", src: "images/bullet-ant/grade.jpg", width: 620, caption: "Grade screen after a fight." },
      { type: "subheading", text: "The Shop" },
      { type: "text", text: "After the score screen, the shop opens up for business. Each shop has one gun and two upgrades. You can only carry one gun at a time, so buying one swaps out your current one. This may be changed in the future, but currently there is no demand for this change. The upgrades can boost many of your stats, and each gun has its own gimmick. Combining different guns with different upgrades makes each build unique as well.\n\nAfter playtesting results, I have received feedback from players that the shop is boring, and lately have been working out a new design for it. As it used to be a layout of 2D buttons in Godot's default UI, it is being changed to be 3D with a shopkeeper, as an extra room the player travels to. This is inspired by Enter the Gungeon." },
      { type: "subheading", text: "The Collection" },
      { type: "text", text: "For completionists, there exists the collection. This screen keeps track of every boss you have defeated and the best score you have gotten against it. The filters for head, body and legs keeps the list filterable and browsable as it exponentially grows with each new boss." },
      { type: "image", src: "images/bullet-ant/collection.jpg", width: 760, caption: "The collection. It is filtered the Spider body here." },
      { type: "subheading", text: "Online Co-op" },
      { type: "text", text: "As of right now, multiplayer runs are functional through lobbies with friends over Steam. The host runs the game and simulates bosses, attacks, score, grades and shops. All the other players receive the game and run their own player back, so feedback on shooting and moving is instant. This makes getting hit feel right as well, since if you get hit on your screen, you get hit.\n\nBalancing co-op was a far bigger challenge that I had imagined, and it continues to be a challenge. I used to always be a believer that multiplayer games should allow an unlimited amount of players, since players should be allowed to play with as many friends as they want when playing a game. In my mind, a game breaking from 4+ players wouldn't be the developers fault in that scenario, since at least they get to play with their friends. But as I have explored that with this game, I have found that more players makes the game way too easy. For a while, I settled on the game being max two players, but I have now begun working towards four players.\n\nThere will be a separate leaderboard in the ranked mode for one, two, three and four players, as the modes won't be perfectly balanced with each other. Boss health and damage output will increase with players, and if the situation calls for it, they will also have their attacks adjusted to output more bullets for more players.\n\nWhen multiplayer was added, I adjusted the boss's AI to allow for retargeting smartly between the different players in the game. Controllers are now also supported and couch play is an option!" },
      { type: "subheading", text: "The Future of Bullet Ant" },
      { type: "text", text: "Bullet Ant's planned release date is this upcoming February, 2027. Thought the exact date is not quite picked out yet. I will be putting the full version on Steam for either $4.99 or $9.99, the price is not certain as of yet. The full release will feature the following:" },
      { type: "list", items: [
        "A handpicked series of boss combinations for a full story mode. This mode will include smaller waves of enemies between bosses of termites. The final boss of this mode will be the termite king, a hideous creature with several extra bug heads, bodies and legs sown onto it. This mode may be delayed to the first update after release as it is a lot of new content.",
        "15 full bosses in the game, with 3375 unique boss combinations.",
        "3375 unique music tracks in the game, each generated by instrument combinations between different boss types.",
        "Working ranked leaderboards for world records in the endless ranked mode",
        "Art for the shop complete, with an animated shopkeeper",
        "Art overhauls and color palette reworks for the entire game "
      ] },
      { type: "text", text: "Hope to see you there!" }
    ]
  },
  {
    slug: "Cavity",
    title: "Cavity",
    summary: "3D Roguelike Deckbuilder",
    teamSize: "Team of 2",
    roles: "Game Design, Programming, 2D Art, 3D Art, Sound, Music, Writing",
    dates: "14 Day Game Jam, July 2026",
    cover: "images/cavity/cover.jpg",
    hoverCover: "images/cavity/hover.jpg",
    engine: "Godot 4.6",
    tech: "Godot, Krita, Blender, LMMS",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/cavity" }],
    blocks: [
      { type: "list", items: [
        "Incorporated a 2D trading-card battler with a 3D tabletop environment.",
        "Created and applied advanced AI with toggleable difficulty which played intelligently and flexibly against the player.",
        "Invented an entirely new trading card game, with unique art, audio, and never seen before gameplay with over 60 cards."
      ] },
      { type: "image", src: "images/cavity/table.jpg" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built a complete rogue-like deckbuilder with 7 unique gimmick boss opponents in 14 days",
        "Designed 65 cards (28 attacks, 20 abilities, 11 items and 6 stats) from a system of reusable card effects, so new cards could build off existing code",
        "Wrote a separate AI strategy for each of the 7 opponents",
        "Drew a pixel art scene for every critter card",
        "Modeled and textured the 3D table, 3D arena environment and opponent they're played against",
        "Wrote the story and produced the soundtrack from free samples",
        "Though I did not perform very well in the jam, this was due to the game being a download file rather than in web. The raw score I received for the project was a 4/5, and comments were positive"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Cavity is a rogue-like deck building TCG boss rush. You've signed up for the championship at Cavity, a hole-in-the-underground arena, and you have to beat 7 bosses in a row to take the title. Open card packs, tune your deck between rounds and keep in mind that not everyone gets to the end by playing fair. Eat or be eaten.\n\nA run takes anywhere from 10 to 30 minutes. I made the 2D art, 3D art, music (using free samples), story and code. Chloe Dresner created several 2D art backgrounds for cards." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Deceiving Look" },
      { type: "text", text: "My goal with creating the game was to make a cute and cuddly aesthetic juxtaposed into a dark and gritty undergrown crime dog-fighting-esque environment. Each critter has a cute pixel art background for their personality, and the player sits in a dark, creepy environment, with a scary ambient noise and red glowing eyes watching from the shadow. The finale plays into this with the robotic weeping angels that add an extra challenge." },
      { type: "gallery", images: ["images/cavity/card-art-1.png", "images/cavity/card-art-2.png", "images/cavity/card-art-3.png", "images/cavity/card-art-4.png"] },
      { type: "image", src: "images/cavity/menu.jpg", caption: "The Main Menu" },
      { type: "subheading", text: "A 2D Card Game on a 3D Table" },
      { type: "text", text: "I tried to go about this in what I thought would be a more conventual and easier way given my time frame. The entire card game itself is built in 2D as a screen. This 2D is then projected onto a plane hovering above the 3D tables model, which simulates the card game happening on the table. I was happy with this system at first, since I found it to be easier working in 2D. However, if I were to do it again, I would transition this game into 3D, as it allows for more freedom in animation and immersion." },
      { type: "image", src: "images/cavity/hand.jpg", caption: "What the card game looks like in 2D. Gameplay is on the top and your hand is on the bottom." },
      { type: "subheading", text: "Building a Deck and Incremental Gameplay" },
      { type: "text", text: "After a win, you receive a new card pack on the table. After ripping it open, new cards are added to your collection. These new cards can be added to your gameplay deck when the round is over back on the main screen. This makes it so that with each new run you stand a better chance of making it to the end. Cards can have many different abilities, and the many different types of cards I made help with creative freedom when creating a deck." },
      { type: "image", src: "images/cavity/deck-builder.jpg", caption: "This is your collection. On the left is your deck, you can make changes to it here." },
      { type: "subheading", text: "Balancing the Game" },
      { type: "text", text: "To create this game, I spent the first few days of the jam coming up with an elaborate entirely new card game. In the game, inspired by the Pokemon TCG, you spend your turns adding attacks, abilities and stat cards to your guys to build up their fighting style. Stats define health and max exertion on your character, and attacks build up exertion to use. Use too much exertion, and you'll exhaust yourself. Abilities are free of charge and can be used any time during your turn before you attack.\n\n\nTo win you must balance your exertion points, rotate in and out your guys and strategize with your deck. Card packs between the rounds can let each run be new and unique every time you restart, and rounds don't stay longer than they are welcomed.\n\nI had many friends playtest this game throughout the process, giving me their honest feedback. They helped shape the way exertion works, how to create my tutorial at the beginning and how to tweak the AI for the boss battles. They also helped point out some cards that felt over-tuned." },
      { type: "subheading", text: "The Bosses" },
      { type: "text", text: "Each of the 7 bosses throughout the game has been coded to have its own slightly different strategy. They each build off of the base enemy AI and add in their own unique quirks that they prioritize in a battle. each boss is also given its own unique color.\n\nThe final boss of the game will cheat to win, and you have to go out of your way to stop him. He brought in his robot bodyguards, and when you aren't paying attention they will eliminate you in order to win. Stare them down to get them to back off, and balance watching for guards with playing the game.\n\nAn intended for the final product of this game is to give EACH enemy AI a unique way to cheat. Other ideas would include enemies sneaking extra cards into their hands, an enemy standing behind you trying to steal your cards from your hand and more." },
      { type: "gallery", images: ["images/cavity/opponent-teal.jpg", "images/cavity/opponent-yellow.jpg", "images/cavity/opponent-red.jpg"] },
      { type: "image", src: "images/cavity/opponent.jpg", caption: "Opponents talking." },
      { type: "subheading", text: "Summary" },
      { type: "text", text: "Overall, I was very happy with the product of this game. This was when I was still getting into creating games for jams, and the two weeks was a nice amount of time after my three day time for the jam before. If I were to revisit the project, I would like to dive deeper into the actual gameplay and roguelike aspects, making it into a tournament style with many more boss options you could play against. The other idea I would pursue would be giving each boss (besides maybe the tutorial one) a unique way of cheating in the game. But for now, until I have decided to give Cavity an update, I consider this game complete and am happy with the product." }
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
    tech: "Godot, Blender",
    links: [{ label: "View on itch.io", url: "https://duckzi8.itch.io/in-sheeps-clothing" }],
    blocks: [
      { type: "image", src: "images/in-sheeps-clothing/checkpoint.jpg", caption: "Each \"sheep\" is given several ways to check if they are legit." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Designed and finished a complete game in 2 days as a self-set challenge",
        "Created three separate ways to catch a wolf, each testing a different skill",
        "Wrote separate dialogue each day for 11 sheep, with 11 different branching stories that unfold over the week.",
        "Built the 3D farm environment, wrote the story and made the sound.",
        "Though it didn't gain a lot of traction on Itch, it was well received in playtesting."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "I made it in two days as a challenge to see how fast I could finish a game while still holding myself to a high standard of quality, like a game jam just for myself. I did the environment, gameplay, story and sound. The sheep and fox models were made by Chloe Dresner.\n\nHello boss! You're a farmer keeping your flock safe. Every evening as you let your sheep in, several conniving wolves try to slip in with the herd. Any mistakes can cost you several sheep overnight. so stay vigilant. Watch your flock grow over the week and good luck!" },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Wolves" },
      { type: "text", text: "There are three identifiers when checking to see if a \"sheep\" is really a wolf.\n1: Check the sheep's appearance first, if you catch any wolf parts peeking out, that's not your sheep.\n2: Check the directory. Each sheep carries an identification card, and you carry a flock registry. Check to make sure the ID's match for each sheep.\n3: Request a Baa. Hold 2 and speak into your microphone. If access to your microphone is working correctly, the sheep should be able to mimic you. If something sounds off, trust your gut.\nEvery wolf fails one of these three checks. When playtesting, I found that players were drawn towards the flock registry and ID checking since it was the easiest to tell the difference in. Because of this, I made it so the distortion on failing a Baa was more significant, and the wolf parts poked out of the sheep's model more when that was the tell." },
      { type: "gallery", images: ["images/in-sheeps-clothing/fake-id.jpg", "images/in-sheeps-clothing/registry.jpg"] },
      { type: "text", text: "Above: Wooly's ID says 018024D, but the Flock Registry says 018204D." },
      { type: "image", src: "images/in-sheeps-clothing/wolf-ear.png", width: 420, caption: "A wolf whose disguise is slipping." },
      { type: "gallery", images: ["images/in-sheeps-clothing/approach.jpg", "images/in-sheeps-clothing/story.jpg"] },
      { type: "subheading", text: "Raising Stakes" },
      { type: "text", text: "Any mistakes can cost you several sheep by the next day, so one mess up can be catastrophic. But I wanted players to fear letting wolves in for more than just the idea of losing the game. So I crafted character arcs for each sheep individually. The longer you keep each of them alive, the more that they can grow and reach their dreams each.\n\nThe game takes place over 7 nights, each night representing a 5 minute shift before night falls. Wolves start out obvious and try to get sneakier as the nights go on, switching tactics and disguises. Wolves get smarter as the nights go on, and appear more, so the player must be careful!" },
      { type: "subheading", text: "Two Day Development" },
      { type: "text", text: "Originally, I hadn't planned for this to be a timed project at all actually. I went into this with the mindset of making a silly, fun game off of an idea that I had when my friends and I were in class joking. So I made it, and I scoped it short since I have been so busy with other things in my life. That being said, I spent practically every waking hour for those two days working on this game and poured a lot of passion into it. Only after did I think: \"wow I just created a full game end to end in two days, I practically did a personal game jam.\"\n\nIf I were to put a price tag on this game in the future, I would add significantly more content, draw the sheep's stories out for an extra week or two, create custom UI instead of using Godot's default, and add more tells for a wolf. But right now, I am happy with it being accessible and free to the public. So as far as I am concerned, this game is currently finished." }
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
    tech: "Godot, Blender",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/autumn-painting" }],
    blocks: [
      { type: "image", src: "images/autumn-painting/painting.jpg", caption: "You can set up an easel anywhere in the park and paint whatever you'd like!" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Led a team of 2 to ship an online multiplayer game in 48 hours",
        "Built the game's Steam multiplayer, with public and private lobbies for up to 12 players",
        "Built a painting system with adjustable brushes",
        "Built a photo camera with zoom and 7 different filters",
        "Handcrafted a park map inspired by Acadia National Park",
        "While our game did not rank well for the game jam, our raw score was roughly a 4/5 stars with very positive feedback. The drawback was the game using Steam Relay and requiring the user to download it, which many Itch users prefer not to do."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Autumn truly is a beautiful time of the year! Autumn Painting is a cozy, artsy multiplayer game set in a park inspired by Acadia National Park. Join friends or strangers, then go on a hike, chat, paint or take photos, and keep your eyes open for wildlife.\n\nWe made it for the Autumn Jam 2026, and a full release on Steam is planned with much more content. I led the team and did the programming, game design, map design and audio. Character design was by Chloe Dresner, and we shared the 3D art." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "No Objectives" },
      { type: "text", text: "As one of my most recent projects, this was a big design change from the previous works I had put out. The idea was to create a game with no objectives. While there are lots of mechanics you can do, nobody is forcing you to do any of it. You can place down an easel and paint whatever you want, take out your camera and take photos of whatever you'd like, show your photos to other players, watch nature, chat, customize your character and more! All the activities are built around socializing and doing stuff with the other players in your lobby." },
      { type: "image", src: "images/autumn-painting/overlook.jpg", caption: "Exploring the park with a friend." },
      { type: "subheading", text: "Painting" },
      { type: "text", text: "Using Q, you can set an easel down anywhere and press E to enter paint mode. Each brush has several settings and can be adjusted for the following as well: brush size, how much paint it puts, how much it blends colors, what color you're using, how much it wobbles, etc. You can switch which side of the camera shows the Easel's UI, and press \"paint together\" to have 2 people paint on the same easel. Paintings can be loaded from and saved to your computer." },
      { type: "gallery", images: ["images/autumn-painting/easel.jpg", "images/autumn-painting/portrait.jpg"] },
      { type: "subheading", text: "Camera" },
      { type: "text", text: "The camera has a zoom feature and 7 filters. Click to snap a photo while its out! Photos are saved to a photos folder as well when taken, and can be loaded back at any time. There are so many things to take a photo of in this beautiful world! Upload one to a canvas to use it as a reference photo." },
      { type: "gallery", images: ["images/autumn-painting/camera.jpg", "images/autumn-painting/sepia.jpg"] },
      { type: "subheading", text: "Characters" },
      { type: "text", text: "Every player is a low-poly fox, with outfits like sweaters, a sweater vest and scarves. Characters can have their outfits, gender and voices fully customized through the looks menu. Character design was by Chloe Dresner." },
      { type: "gallery", images: ["images/autumn-painting/character.jpg", "images/autumn-painting/fox-model.jpg"] },
      { type: "subheading", text: "Multiplayer" },
      { type: "text", text: "I built the game's Steam infrastructure. Players can host a public lobby for anyone to join, a private one for invited friends, or a local one for solo play, with up to 12 players. Luckily I had spent the past two months prior to this Game Jam working on multiplayer projects on Godot. So when it came to this jam, I was well versed in the subject." },
      { type: "subheading", text: "Bringing Acadia to the Map" },
      { type: "text", text: "I used actual real life photos of Acadia when designing the park. My family was actually in Acadia Park during the development of this game, so were able to supply me with reference photos as I needed. I used the big picture of Acadia to design the big picture of the park in game. However, I freestyled to what felt best for the game when designing the trails and layout of trees and openings.\nThe ground was sculpted with the Terrain3D plugin." },
      { type: "image", src: "images/autumn-painting/meadow.jpg", caption: "Acadia Park, in game." },
      { type: "subheading", text: "Wildlife" },
      { type: "text", text: "Bunnies hop around the park and react to nearby players. They react smartly to obstacles and try to path find back to their dens. Deer are the next feature to be added and are already modeled!" },
      { type: "subheading", text: "The Future for Autumn Painting" },
      { type: "text", text: "I actually believe to have a bright future for this project! I have plans to rename it, remodel the wildlife, and add in deer. This will go alongside a few other features I have planned for the project such as: collecting leaves, star gazing/telescopes, birds/birdwatching, instruments, intricate trails and signposts to display trail maps and players paintings. I would use the steam community features to display the most liked community photos onto the boards around the map. " }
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
    tech: "Godot",
    links: [{ label: "Play on itch.io", url: "https://duckzi8.itch.io/odd-crimes" }],
    blocks: [
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "I was ranked 6th in this Game Jam and had two bosses defeated over the course of the jam.",
        "Built an online multiplayer shooter that runs in the browser on an always-on server",
        "Designed a server-wide boss fight that every player chips away at together across several separate sessions",
        "Able to reuse code from past projects since I was on a time crunch for the jam from other commitments to Marching Band."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "An Odd Case is an online multiplayer incremental roguelike shooter that runs in the browser on an always-on server, so anyone can hop in at any time. I made it solo in Godot for the VTGDC Fall 2026 jam. Music and sounds were either recorded by me or downloaded for free from Pixabay.\n\nThe year is 3050. You're a detective in the city, and after a rough last year, the only cases you get are the ones deemed too silly for anyone else to handle. They have no clue how serious they truly are." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "Shared Boss Health" },
      { type: "text", text: "The whole server works together over time to defeat a boss. It's meant to take a while, with players chipping away at it across sessions. Once the boss is defeated, it'll spawn in a new boss that's harder to beat for players to go at it again. Players vote on a lead at the job board in their office, then head out to take it on. Because the server is always on, progress keeps going even when you log off, and can be picked up by any other player at any time." },
      { type: "subheading", text: "Forcing Teamwork" },
      { type: "text", text: "Everyone gets a very small number of bullets per round, which makes teamwork crucial.  The game is still playable when nobody else is online and there is a chat built into the game for communication. The idea is to communicate how you will divide your bullets with your team, but if you fail to do so or are playing alone, you can use your knife as a backup option." },
      { type: "subheading", text: "Silly Mechanic" },
      { type: "text", text: "Using Godot's recording audio bus, I was able to make a silly mechanic where players can record what their guns sound like, and that sound is played to all players when their gun is shot. This was a last minute fun addition, and actually has a practical use of knowing which teammate used a bullet and when they did so." },
      { type: "subheading", text: "Other Commitments" },
      { type: "text", text: "This Game Jam took place over a weekend and I was unable to work on the game for much of the jam's Saturday since I had to march in the Virginia Tech Marching Virginias for the football game. So I repurposed some code from older projects and wrote about 70% of the code new for this one." }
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
    engine: "Godot 4",
    tech: "Godot 4, Blender, LMMS",
    links: [{ label: "Download on itch.io", url: "https://duckzi8.itch.io/mira" }],
    blocks: [
      { type: "gallery", images: ["images/mira/street.jpg", "images/mira/alley.jpg", "images/mira/lamp.jpg"] },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Ranked 8th in the VIC Jam 2026 in the overall category",
        "My first 3D game solo in 3 days. Doing all the art, writing, music and code myself",
        "Composed an original soundtrack",
        "Built an explorable 3D open world focused on atmosphere and storytelling"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Mira is a short, atmospheric sci-fi experience set on the planet Rema. You play as Rea, a girl living with her father in their sheltered home city after her mother's mysterious disappearance, and discover her world alongside her.\n\nIt's a story about memory, addiction and carving your own path, with an original soundtrack and an atmospheric 3D open world to explore. I made it solo over 3 days for a game jam, and it was my first ever 3D game." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "First Game" },
      { type: "text", text: "Up to this point, I had experience in working on 3D games in short demos I had created before, so was well versed in blender. However, I hadn't dived too deep into the coding side, so I focused on storytelling, art and lighting to carry the game. I used a cryptic poem at the beginning to draw the reader, with a payoff at the end revealing its true meaning as you pay attention to the story. The story was told through the main mechanic, that being reading memories of your neighbors to find out what happened to your mother." },
      { type: "subheading", text: "Telling the Story" },
      { type: "text", text: "The story here is told through the very essence of the game, through its main mechanic. On the planet Rema, the rain itself allows you to listen to memories, a habit you picked up from your own mother.  As you travel around and listen to your neighbors memories throughout the city, you learn more about your mother and what happened to her. The world was carefully created for two things: being able to see what door you can read from next (signified by the glowing light outside of it) and ability to run away from guards and their set routes." },
      { type: "subheading", text: "Revision Plans" },
      { type: "text", text: "I hope to give Mira a complete art and music overhaul one day. As well as add some new mechanics that I have in store for it. I really like the story and message I tried to send with this game, and knowing what I do now about programming I feel I could make it much more fun. I learned how to scope myself better regarding games for future jams. This translates to every aspect of scoping for video games, since now I know realistic timelines when planning out new games." }
    ]
  },
  {
    slug: "Poke Party",
    title: "Poke Party",
    summary: "Browser Party Game for up to 10 Players",
    teamSize: "Solo",
    roles: "Game Design, Programming, Map Design, Networking, Playtesting",
    dates: "September - November 2026",
    cover: "images/poke-party/posters/highlight_reel.jpg",
    hoverCover: "images/poke-party/posters/fencing.jpg",
    engine: "Godot (GDScript, WebAssembly)",
    tech: "JavaScript, WebRTC, Cloudflare Workers, GLSL, Pokemon Showdown",
    links: [{ label: "Visit pokeparty.club", url: "https://pokeparty.club" }],
    blocks: [
      { type: "subheading", text: "DISCLAIMER: This game was made for a party, and is a fan made project. No Pokemon sprites or models were made by me and some are official assets. Similarly, audio was borrowed from Pokemon Black and White. This game is in no way associated with the assets owners and all rights are reserved by the owners as well. This game is made for fun for friends and family." },
      { type: "list", items: [
        "Built a board game with 66 minigames and 9 boards, playable in the browser by up to 10 players on keyboards, gamepads and phones, with 3-level bot AI for every game.",
        "Turned phones into controllers through a WebSocket relay on Cloudflare Workers, upgrading to direct WebRTC links that cut input latency from 100–1000 ms to 5–20 ms.",
        "Added remote play by streaming the game's video and audio peer-to-peer, and ran the open-source Pokemon Showdown battle engine inside the WebAssembly build."
      ] },
      { type: "video", src: "images/poke-party/videos/highlight_reel.mp4", poster: "images/poke-party/posters/highlight_reel.jpg", caption: "Trailer for Poke Party" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built a complete party game with 66 minigames and 9 boards",
        "Game is playable in the browser by up to 10 players",
        "Inputs detectable from keyboards, gamepads, phones and bots",
        "Turned phones into controllers over a relay server I wrote on Cloudflare Workers, then upgraded them to direct WebRTC links that cut input latency from 100-1000 ms to about 5-20 ms.",
        "Added remote play which allows friends to watch the game's video and hear it's audio streamer peer to peer",
        "Uses the open-source Pokemon Showdown battle engine inside the build",
        "851 Pokemon moves are mapped to board-game powers and learnable by their respective Pokemon",
        "5 separate difficulties for minigame bot AI: easy, medium, hard, very hard and master",
        "Ran several playtesting sessions with friends to very good feedback and acclaim. Widely well received. "
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Poke Party is a fan made mix between Mario Party and Pokemon. It is a 10 player board game with minigames between rounds. Friends can join on the couch with keyboards, gamepads or their phones (similar to Jackbox). Friends who are not present in the room can watch a live stream of the game with little to no delay from their own browser.\n\nI built the framework for about half of this game in September and October of 2026. The goal was to create a game for my friend's \"Friendsgiving\" that would be private to us, but was lost on another computer. I picked up the project after a few weeks delay again and managed to create this in about a month or twos time. Since then, it has been expanded to its current design and play tested between changes with friends. I designed the game, laid out the maps, coded and set up scenes and scripts and made or sourced the assets. Music is from Pokemon and all rights belong to their owners.\n\nEveryone can pick from all of Pokemon's starter Pokemon, select one of the 9 boards, hop in a play a game that is customizably long and choose however many players they want to play with. Collect coins, catch wild Pokemon, evolve and try your darndest to win one of 66 minigames that plays between the rounds! The goal of the game is to collect the most Miniors (this game's version of Mario Party's stars)." },
      { type: "text", text: "This is an unofficial fan project!! Not affiliated with or endorsed by Nintendo, Game Freak, Creatures or The Pokemon Company. All rights belong to their owners." },
      { type: "gallery", images: ["images/poke-party/maps/land_and_sea.png", "images/poke-party/maps/alola.png", "images/poke-party/maps/rayquaza_ascent.png"] },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "The Board Game" },
      { type: "text", text: "Everyone rolls their dice each round and moves around the board. Spaces give/take coins, start duels, Pokemon battles, wild catches, Move shops, evolutions and much more. Each of the 9 boards has its own gimmick.\n\nBlacephalon hosts as the announcer, reading every line out loud letter by letter with a system I have used in several games before, where I have recorded each letter in the alphabet, pitch and speed it up and read each letter in each line of dialogue quickly." },
      { type: "video", src: "images/poke-party/videos/board_three_lakes.mp4", poster: "images/poke-party/posters/board_three_lakes.jpg", caption: "Beginning of a round on three lakes board." },
      { type: "gallery", images: ["images/poke-party/maps/celadon_game_corner.png", "images/poke-party/maps/legendary_raceway.png", "images/poke-party/maps/safari_zone.png"] },
      { type: "subheading", text: "The Minigames" },
      { type: "text", text: "Minigames come in four formals: Free for all (FFA), Pairs, 1vAll and 1v1 Duels. A roulette picks the format, then the game between each round. Fencing was a clear favorite when playtesting the duel modes, so several fencing inspired minigames were created as a result. This includes \"Jousting\", \"Arm Wrestling\" and \"Quick Draw\". \"Rhythm Fight\" was by far the most hated, with the players actually sighing loudly when it came up, so it was revoked from the duel minigame pool and repurposed as a 1vAll mode.\n\nAll the other changes I made through out the game developing came about pretty much the same way. I noticed there was little to no progress being made around the board, so I added many other types of dice and roll related Pokemon moves to help get players around quicker. Similarly, I realized everyone was always low on coins because there was so many things to spend money on. To fix this, I created more moves to make coins, and added settings to change certain features (such as evolutions) to be free if players wanted. Turn timers were also stressing players out, so I turned them off by default and allowed players to toggle them on." },
      { type: "video", src: "images/poke-party/videos/fencing.mp4", poster: "images/poke-party/posters/fencing.jpg", caption: "The fencing mode, inspired by Wii Sports Resort." },
      { type: "gallery", images: ["images/poke-party/minigames/rapidash_joust.png", "images/poke-party/minigames/machamp_arm.png", "images/poke-party/minigames/decidueye_archery.png", "images/poke-party/minigames/pachirisu_rally.png"] },
      { type: "video", src: "images/poke-party/videos/cyclizar_bikes.mp4", poster: "images/poke-party/posters/cyclizar_bikes.jpg", caption: "Cyclizar Bikes, a Tron inspired minigame." },
      { type: "video", src: "images/poke-party/videos/gengar_mansion.mp4", poster: "images/poke-party/posters/gengar_mansion.jpg", caption: "Gengar's Haunted Mansion, a pair minigame inspired by Mario Party Wii." },
      { type: "image", src: "images/poke-party/minigames_contact_sheet.jpg", caption: "A screenshot of all minigames" },
      { type: "subheading", text: "Phone Controllers" },
      { type: "text", text: "Every device is sent through one input model, so whatever you use as your controller works with the game. People who are playing through phones can open pokeparty.club/c, type in the four letter room code and connect through a relay. One Durable Object per room so a dropped game keeps its room and the phones connected.\n\nRelay measured 100-1000 ms of latency, which was way too slow. So phones now upgrade to direct WebRTC data channel to the game. This upgrades to 5-20 ms and has the relay as a fallback. Typing minigames switch from the joystick ABXY format to a keyboard. There was an issue with double clicking zooming in on the web controller, so I made sure to block that." },
      { type: "gallery", images: ["images/poke-party/phone_join.png", "images/poke-party/phone_controller.png", "images/poke-party/phone_typing.png"] },
      { type: "subheading", text: "Remote Play" },
      { type: "text", text: "Players can access pokeparty.club/v if they are not in the room, so that as long as you have a room code you can watch the game's visuals and audio from anywhere. This was created because we attempted to playtest over Discord when not together in person and there was a unplayable delay in the streams timing. A play button was also added on remote play, so that online servers don't really need to be made for playing online, players can just join through the viewing feature! Networks that block direct connections get TURN relay credentials." },
      { type: "image", src: "images/poke-party/viewer_join.png", caption: "The remote viewer." },
      { type: "subheading", text: "Real Pokemon Battles in the Browser" },
      { type: "text", text: "Though they don't come up often in the game, battles use the open-source Pokemon Showdown simulator, it is bundled into a JavaScript file that loads beside the WebAssembly build and talks to Godot. Desktop and editor builds would use a stand-in simple engine that is not nearly as complicated. Node scripts export Showdown's data for all 1,025 Pokemon and 851 moves in the game." },
      { type: "video", src: "images/poke-party/videos/poke_battle.mp4", poster: "images/poke-party/posters/poke_battle.jpg", caption: "Pokebattles, using Pokemon Showdown." },
      { type: "subheading", text: "Organizing with Data" },
      { type: "text", text: "Pokemon, moves, spaces, minigames and maps are all data, so adding new content needs no new engine code. Every line of text goes through one text bank, so I can easily change any dialogue throughout the entire game. All of the colors are sent through one color bank so I can change colors at any time. From time constraints, much of the modelling is done through Godot's default meshes, colored through my color bank. Swapping in original creatures in the case of a DMCA would be simply data changes rather than rewrites of any code." },
      { type: "subheading", text: "Factoring in the Web for Budget" },
      { type: "text", text: "I chose to render the game at 640x360 for performance purposes. Worlds are 3D and characters are 2D billboard sprites that manipulate scale and position for animations. Each is recentered onto its 3d ring to line up with the floor correctly. A cel-shader and outline is covered over every visual to give it a unique look. Split screen supports up to 10 players, with the intention of screen size being larger for larger groups of people (like on televisions)." },
      { type: "video", src: "images/poke-party/videos/samurott_draw.mp4", poster: "images/poke-party/posters/samurott_draw.jpg", caption: "Samurott's Quick Draw." },
      { type: "text", text: "Credits: battle engine and fan-made Gen 6+ sprites from the Pokemon Showdown / Smogon community, sprite archive from PokeAPI, move sound effects from the Pokemon Reborn team. I have chosen to make the videos silent because the in-game music is from the official games." },
      { type: "subheading", text: "Future of Poke Party" },
      { type: "text", text: "This is it for Poke Party! It was an incredible experience creating this game, and I am super glad that I did it. I will update it here and there, but not as often as it was to start with. I really love this game and I believe players see how much I do. However, given that its a fan game and risks being taken down at any time, I don't believe I can invest any more time into it. This is not my final fan project, and it will get rare updates, but fan games are not my main focus and will continue not to be. Thank you!" }
    ]
  },
  {
    slug: "For Chloe",
    title: "For Chloe",
    teamSize: "Solo",
    roles: "Game Design, Programming, Writing, Level Design, Modeling, Texturing",
    dates: "August - October 2026",
    cover: "images/for-chloe/cover.jpg",
    hoverCover: "images/for-chloe/hover.jpg",
    engine: "Godot 4.6",
    tech: "Godot, GDScript",
    links: [],
    blocks: [
      { type: "subheading", text: "DISCLAIMER: This game was made using free assets from Sketchfab, combined with a few of my own. Music is copyrighted and that is why the product is for personal use only. Audio was made and recorded by me." },
      { type: "image", src: "images/for-chloe/title.jpg", caption: "The home screen" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built a story-driven 3D adventure across 8 scenes, each a small planet with its own mechanics",
        "Wrote walking on round planets, with gravity that pulls toward each planet's centre and keeps characters upright",
        "Designed a different main mechanic for each world: hero-shooter parkour, a ferris wheel ride timed to a song, a koi pond cutscene and a Pokemon puzzle",
        "Built a companion character who follows the player, can be carried, changes form on every planet and speaks every line in the game",
        "Reused my letter-by-letter voice system, now with pitch that rises for questions and settles for statements"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "I made this game for Chloe and I's first anniversary as a gift. It is a personal letter to her, but many hours of the course of 3 months went into it, and I believe the product is worth showing here to showcase my capabilities.\n\nFor Chloe is a personal gift game. Chloe travels from planet to planet with William, a little companion who starts as a duck and changes form on every world as they travel through his mind. Each planet is built around something we have bonded over and has a different gameplay feature, \n\nI made it in Godot over about three months. I designed and programmed it, wrote every line of dialogue, and built the worlds." },
      { type: "text", text: "This is a personal fan project. Overwatch, Pokemon and their characters, models and music belong to their owners." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "A Short Narrative Story" },
      { type: "text", text: "Chloe never speaks, so every world reads top to bottom like a script: one linear chain of beats with no branching. I started the game by making a test planet, then copied it as the template that every other planet copied, which made it quick to add a new world. The order of the planets lives in one list, so reordering the list reorders the series of the planets." },
      { type: "gallery", images: ["images/for-chloe/carnival.jpg", "images/for-chloe/koi.jpg"] },
      { type: "subheading", text: "Each Planet's Quirk" },
      { type: "text", text: "Kings Row is the first map in the sequence of the game. It is borrowed from the game Overwatch, and plays similarly to a \"Mercy Parkour Map\" from Overwatch. Chloe can enter, boost and eject from a mech based on D.VA's mech in Overwatch, and can fly and glide like Mercy. The carnival comes next, and then does the Koi pond world, both are cutscene planets. After that is a Pokemon planet, where the player can choose to player with Pokemon and solve a puzzle to advance." },
      { type: "image", src: "images/for-chloe/pokemon.jpg", caption: "The Pokemon world" },
      { type: "subheading", text: "Small Planets" },
      { type: "text", text: "Every character's movement is built off of a script titled \"PlanetBody\". This script defines what the ground is as the player walks around the spherical ground, deciding which way is down and keeping the body upright on the surface. Travel between planets is its own animated sequence, and a white flash seamlessly transitions the player to a new world." },
      { type: "image", src: "images/for-chloe/stars.jpg", caption: "Floating between planets" },
      { type: "subheading", text: "Pixel Look and the Future of my 3D Visuals" },
      { type: "text", text: "The game renders at a low resolution and scales up the screen for a crunchy pixelated look. Since the game has no UI besides text, this does not affect text too much and is a great feature. I really like this style, and plan on replicating it in my future 3D projects. Though, I did come to the realization that this style would not work as is for UI in the future. Instead, I have created a \"PixelView.gd\" script to attach to a canvas layer that pixelates the screen underneath of UI. That is my intended look for the future as of now, while I define my style." }
    ]
  },
  {
    slug: "Omni Duel",
    title: "Omni Duel",
    teamSize: "Solo",
    roles: "Game Design, Programming, Networking, Character Design",
    dates: "August 2026",
    cover: "images/omni-duel/cover.jpg",
    hoverCover: "images/omni-duel/hover.jpg",
    engine: "Godot 4.6",
    tech: "Godot, GDScript, ENet, noray (NAT punchthrough)",
    links: [],
    blocks: [
      { type: "subheading", text: "DISCLAIMER: This game, in its current state, uses copyrighted characters and audios to showcase what its features can be. The real game allows for players to create their own characters, and this shows what could possibly be sent through the steam workshop. For this reason, it is currently unavailable for download, all rights to their respective owners, and most models were taken from Sketchfab and not created by me." },
      { type: "image", src: "images/omni-duel/king.jpg", caption: "The kings abilities summon troops, a showcase of summoner abilities" },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built an online 3D platform fighter for up to 8 players, with 15 playable characters and 3 maps. The idea is that players can custom make characters.",
        "Gave every character 5 moves (attack, abilities 1-3 and an ultimate), which are all built on one shared fighter class",
        "Connected players over the internet with a shareable lobby code, using NAT punchthrough with a relay fallback",
        "Made new characters and maps drop-in: the game finds these by scanning their folders, so adding a new map or character needs no new engine code and is easily expandable",
        "A fully destructible environment, allowing for a satisfying ability to punch and throw characters through walls, shattering them."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Omni Duel was both a challenge to myself to create my first multiplayer game, and a gift for my best friends birthday. It has been play tested quite a lot and has been extremely well received.\n\nOmni Duel is an online 3D platform fighter in the style of Super Smash Bros. Every hit raises your damage percent, and the higher it gets, the further you fly. It is stock based, so once all players lose all three of their lives, you win. The current template characters are pulled from all over: Darth Vader, Iron Man, Omni-Man, the Clash Royale King, Sackboy, Madeline (from Celeste), Mordecai and more.\n\nI made it in Godot, doing the design, programming, networking and character kits myself." },
      { type: "text", text: "This is an unofficial fan project!! Characters, music and images belong to their owners." },
      { type: "heading", text: "Design Process" },
      { type: "subheading", text: "One Fighter Script" },
      { type: "text", text: "Every character extends one Fighter class that handles movement, double jumps, flight, grabs, hitstun, knockback and the damage percent. A character only fills in five hooks: left click (basic attack), Q E and F (3 abilities), and the ultimate keybinded to X. This design kept the kits manageable, as I just had to make a child class of fighter for each new kit.\n\nUltimates charge from damage dealt rather than over time, so players who are active in the fight get rewarded. Weight is a single stat per character, so heavy fighters like Omni-Man are both slower and harder to launch, and light ones like Madeline fly further and deal less damage at a time." },
      { type: "image", src: "images/omni-duel/hulkbuster.jpg", caption: "Iron Man pops his ultimate, a shapeshifter ultimate" },
      { type: "subheading", text: "Playing Online" },
      { type: "text", text: "One player hosts the server. Players type in their code and both players are connected through noray, falling back to a relay when the direct link is not allowed by a network. Each player's screens show their own player, then send it to the server, so whatever happens on their screen happens to them, and lag doesn't ruin the experience too bad and movement feels instant. " },
      { type: "image", src: "images/omni-duel/lobby.jpg", caption: "The lobby, where the player can pick a character they have created" },
      { type: "subheading", text: "Maps and Voting" },
      { type: "text", text: "Players will vote on a map before each game begins with a timer. They all are easily added to the game through a folder, and each are fragmented in blender into pieces to make them destructible. The UI is obviously not complete, as right now this isn't public and is just for playtesting purposes." },
      { type: "image", src: "images/omni-duel/map-vote.jpg", caption: "Map voting screen" },
      { type: "subheading", text: "The Future of Omni Duel" },
      { type: "text", text: "I am in love with what this project stands for. The future would actually be quite doable for this project, and I am not opposed to coming back to it at some point. The idea for this game would be to have a character creator, and allow players to share their characters (model, abilities, audios) through the steam workshop. The lobbies would be online, and before each round players would download all other players characters, afterwards uninstalling them. Building a character would have a set amount of tokens you could spend on features such as damage and speed, so that you can't just create an overpowered character. Content filters and the sort would be applied to ensure a safe environment. The idea being a game where players have true creative freedom to make whatever they want." }
    ]
  }
];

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
      { type: "image", src: "images/portfolio-editor/cover.png", caption: "The colour-coded file on the left, and the real site showing the draft on the right." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built two-way editing: typing on the page rewrites the code, and typing in the code redraws the page.",
        "Made it safe to host publicly with no server or password: the editor can only change a draft in your own browser, and publishing needs a GitHub login.",
        "Kept the original site renderer, so the preview is exactly what visitors will see, at desktop, tablet and phone widths.",
        "Wrote a file writer that turns the edited data back into readable code in the same style as the hand-written file.",
        "[Add a result: how much faster editing your portfolio got, or how many pages you've edited with it.]"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "This website has no build step and no database: every project lives in one JavaScript file. That kept the site simple to host, but editing meant hunting through a long file of code for the right sentence.\n\nThe Portfolio Editor puts that file on the left and the real site on the right, showing your draft as you type. Click any text on the page and type over it like a Word doc, move or delete sections, add images and videos, and start new projects from a template. When it's ready, one button hands the finished file to GitHub to publish." },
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
    cover: "images/splotchlecover.png",
    tech: "JavaScript, Canvas, Supabase",
    links: [{ label: "Open Splotchle", url: "splotchle/" }],
    blocks: [
      { type: "image", src: "images/splotchle/draw.png", caption: "The drawing studio with today's blob: brushes, fill and eraser along the bottom, and rotate, size and blob style on the right." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Generated a new blob every day entirely in the browser, identical for every player, with no server involved.",
        "Built a drawing studio with textured brushes, flood fill, an eraser and undo/redo.",
        "Ran public galleries on Supabase, secured entirely by database rules rather than client code.",
        "Kept the first load under 200 KB with plain JavaScript and no build step.",
        "[Add a result: number of players, drawings posted or longest streak.]"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Splotchle is a daily drawing challenge. Everyone gets the same weird blob each day. Draw whatever you see in it, post it to the public gallery, and like what other people came up with. Free play offers endless new blobs, and those drawings can be shared in their own Unlimiteds gallery." },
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
    cover: "images/novlecover.png",
    tech: "JavaScript, Supabase",
    links: [{ label: "Open Novle", url: "novle/" }],
    blocks: [
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Generated a daily prompt, genre and word limit from the date alone, so every writer gets the same challenge, even offline.",
        "Made writing, autosaving drafts and streaks work without a connection.",
        "Ran a public story gallery with likes on Supabase.",
        "[Add a result: number of writers or stories posted.]"
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Novle is a daily short story challenge. Everyone gets the same prompt, genre and word limit each day. Write a story, post it to the public gallery, and like the ones other people wrote. Practice mode is there for writing outside the daily challenge." },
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
    dates: "November 2026",
    cover: "",
    tech: "JavaScript, Supabase",
    links: [{ label: "Open Streakle", url: "gametracker/" }],
    blocks: [
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Supported 24 daily games out of the box, reading pasted share text for 19 of them, plus custom games.",
        "Designed an overall leaderboard that fairly combines very different scores (guesses, times, points and percentages) into one daily ranking.",
        "Built username and password accounts that sync your whole history across devices.",
        "Covered the app and its database rules with 206 automated end-to-end checks."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Streakle keeps track of the daily web games you play, like Wordle, Connections, Krillion and Splotchle. Keep your list on one page, jump to each game, paste your result, keep your streaks, and compare scores with friends and everyone else.\n\nIt's styled like a spiral notepad, with games as a to-do list and anything you can add pinned on as a sticky note." },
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
    cover: "images/worldbuildercover.png",
    tech: "JavaScript, three.js",
    links: [{ label: "Open Worldbuilder", url: "worldbuilder/" }],
    blocks: [
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Built an interactive 3D map where star systems, worlds and stations can be dragged into place.",
        "Designed a codex covering 9 kinds of entries, from factions to plants, with built-in search.",
        "Added export and import, so a universe can be backed up and shared.",
        "I have used this website to shape my universe where many of my games take place. It has been used by a few writer friends of mine to plan out their books as well."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Worldbuilder is a tool for building a fictional universe. Lay it out on a 3D map, with star systems, free worlds, binary pairs and stations that you can drag into place. Alongside the map, a codex keeps track of its peoples, factions, characters, religions, languages, technology, animals and plants." },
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
      { type: "image", src: "images/spinner/wheel.png", caption: "The sample Deadlock chain: wheels and folders on the left, and the editor on the right, where each entry can branch to its own next wheel." },
      { type: "heading", text: "Achievements" },
      { type: "list", items: [
        "Designed a branching chain system where any single result can change which wheel comes next.",
        "Built a chain map that shows how every wheel connects.",
        "Included a ready-made Deadlock character generator as a sample chain.",
        "This is a website created for me and my friends, for character concepts and random decisions."
      ] },
      { type: "heading", text: "Overview" },
      { type: "text", text: "Spinner links decision wheels into chains, so a series of spins can generate anything. It starts with a sample chain that generates a character for Deadlock, and you can build your own wheels and sort them into folders." },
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

window.ART = [
  {
    title: "Boss",
    type: "model",
    src: "images/3dart/boss1.glb"
  },
  {
    title: "Chloe",
    type: "model",
    src: "images/3dart/chloe.glb"
  },
  {
    title: "Raccoon",
    type: "model",
    src: "images/3dart/raccoon.glb"
  },
  {
    title: "Opossum",
    type: "model",
    src: "images/3dart/opossum.glb"
  },
  {
    title: "Bicycle",
    type: "model",
    src: "images/3dart/bicycle (2).glb"
  },
  {
    title: "Entrance",
    type: "model",
    src: "images/art/entrance.glb"
  },
  {
    title: "Beetle",
    type: "image",
    src: "images/art/beetle.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Hornet",
    type: "image",
    src: "images/art/hornet.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Mantis",
    type: "image",
    src: "images/art/mantis.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Spider",
    type: "image",
    src: "images/art/spider.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Cicada",
    type: "image",
    src: "images/art/cicada.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Cricket",
    type: "image",
    src: "images/art/cricket.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Firefly",
    type: "image",
    src: "images/art/firefly.png",
    caption: "Bullet Ant boss parts: legs, body and head layered together."
  },
  {
    title: "Bullet Ant Walk",
    type: "image",
    src: "images/art/bullet-ant-walk.png",
    caption: "Bullet Ant walk animation, 4 frames at 32×32."
  },
  {
    title: "Bullet Ant Idle",
    type: "image",
    src: "images/art/bullet-ant-idle.png",
    caption: "Bullet Ant idle animation, 4 frames at 32×32."
  },
  {
    title: "Bullet Ant Roll",
    type: "image",
    src: "images/art/bullet-ant-roll.png",
    caption: "Bullet Ant roll animation, 4 frames at 32×32."
  },
  {
    title: "Bullet Ant Sleep",
    type: "image",
    src: "images/art/bullet-ant-sleep.png",
    caption: "Bullet Ant sprite, 32×32."
  },
  {
    title: "Bullet Ant Dead",
    type: "image",
    src: "images/art/bullet-ant-dead.png",
    caption: "Bullet Ant sprite, 32×32."
  },
  {
    title: "Bullet Ant Icon",
    type: "image",
    src: "images/art/bullet-ant-icon.png",
    caption: "Bullet Ant sprite, 32×32."
  },
  {
    title: "Bee Fly",
    type: "image",
    src: "images/art/bee-fly.png",
    caption: "Bee fly animation, 2 frames at 32×32."
  },
  {
    title: "Bee Walk",
    type: "image",
    src: "images/art/bee-walk.png",
    caption: "Bee walk animation, 4 frames at 32×32."
  },
  {
    title: "Bee Idle",
    type: "image",
    src: "images/art/bee-idle.png",
    caption: "Bee idle animation, 2 frames at 32×32."
  },
  {
    title: "Bee Sleep",
    type: "image",
    src: "images/art/bee-sleep.png",
    caption: "Bee sleep animation, 3 frames at 32×32."
  },
  {
    title: "Bee Dead",
    type: "image",
    src: "images/art/bee-dead.png",
    caption: "Bee sprite, 32×32."
  },
  {
    title: "Bee Icon",
    type: "image",
    src: "images/art/bee-icon.png",
    caption: "Bee sprite, 32×32."
  }
];

window.MUSIC = [];
