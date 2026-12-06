# Open Roll 5e: Harptos

A Foundry VTT module for the dnd5e system that puts the Forgotten Realms calendar, the **Calendar of
Harptos**, one click away for the whole table. A calendar button on the sidebar opens it on today's page; the
players can turn the months to see what is coming, and only a GM can change what day it is.

## How it works

- **The button.** A calendar button on the sidebar's strip, directly after Scenes.
- **The window.** One month at a time: thirty days in three tendays, today marked. The calendar is the one the
  Echoes of Halruaa table keeps: Harptos's months, 360 days a year, and none of Harptos's days between the months.
  Its festivals are three feasts, each a green day with what it is on mouseover and a labelled banner under its
  month: the spring feast on 29 Tarsakh, the midsummer feast on 30 Flamerule, the harvest feast on 30 Eleint. The
  top says what day it is and names the next festival and how many days off it is.
- **Turning the months.** Anyone flips back and forward through the months and years; that changes nothing but
  their own window.
- **Moving the date.** Only a GM's window has _Back a day_ and _Forward a day_.
- **The date is the calendar's own.** It is a world setting of this module and nothing else reads or writes it: the
  module never touches Foundry's world time, the system's calendar, effect durations, rests or any other timer.

## Installation

Paste the manifest URL into Foundry's _Install Module_ dialog:

```
https://github.com/Txpple/fvtt-mod-harptos/releases/latest/download/module.json
```

Requires Foundry VTT v13 or v14. No settings, no dependencies.

## Repository layout

```
module.json                    the Foundry manifest
scripts/
  harptos.js                   the entry point: the date setting and the sidebar button
  window.js                    the calendar window
  decide/harptos.js            the calendar as arithmetic: no Foundry, fully tested
  kit/                         the Open Roll 5e kit: elect.js, receipt.js, log.js, the same
                               bytes in every module that holds it (the suite keeps them)
templates/calendar.hbs         the window's page
styles/harptos.css             the window's look; styles/icons/calendar.webp the button's picture
lang/en.json                   every word a player reads
tests/                         the unit tests (Vitest); tests/kit/ is the kit's own
```

## Development

There is no build step: the module is plain ES modules loaded straight from `scripts/`. Run
`npm install` once; `npm run verify` is the gate: Biome and the unit tests. `scripts/kit/` and
`tests/kit/` are copies the suite's `tools/kit-sync.mjs` writes: change the kit there, never here.

Releases: bump `version` and the `download` URL in `module.json` together and commit, tag it
(`git tag -a vX.Y.Z`, the subject the release title, the body the notes), build the zip with the
suite's `tools/build-module-zip.mjs <this folder> --tag vX.Y.Z`, and publish the zip with a bare
`module.json` as the GitHub release for the tag.

<!-- openroll5e:family -->
## Part of Open Roll 5e

Harptos is one of the Open Roll 5e modules for Foundry VTT, a suite built for one D&D 5e table and
shared. Each module installs and works on its own and none needs another; together they cover the
table from the fog of war to the loot. The other modules:

- [Open Roll 5e: Autoexplore](https://github.com/Txpple/fvtt-mod-autoexplore): lets a scene start fully explored, so the whole map shows through the fog of war while tokens still need line of sight.
- [Open Roll 5e: By the Books](https://github.com/Txpple/fvtt-mod-bythebooks): the 2024 rules played from the sheet: a hit rolls and applies its own damage, saves resolve themselves, reactions hold, concentration is tracked, and rests, senses, sizes and lights follow the book. Every rule that rides a use or an effect in the 2024 core books, Heroes of Faerûn, Arcana Unleashed and Ravenloft: The Horrors Within, each step with a receipt and a revert; offered, never enforced.
- [Open Roll 5e: Combat Plus](https://github.com/Txpple/fvtt-mod-combatplus): automates the chores of running a fight: combat music, an initiative gate, an out-of-turn movement block, defeated marking at 0 HP and turn alerts.
- [Open Roll 5e: Errata](https://github.com/Txpple/fvtt-mod-errata5e): corrects, in memory, bugs in the premium D&D 2024 books, the dnd5e system and Foundry itself, each fix held until the vendor ships its own.
- [Open Roll 5e: FX Studio](https://github.com/Txpple/fvtt-mod-fxstudio): visual and sound effects for dnd5e, played from what actually happened at the table, with about a thousand stock FX and a window for authoring your own.
- [Open Roll 5e: Loot Shelf](https://github.com/Txpple/fvtt-mod-lootshelf): loot chests and merchant shelves that players can take from, buy from and sell to without owning them, with a receipt for every trade.
- [Open Roll 5e: Open Server](https://github.com/Txpple/fvtt-mod-openserver): for hosted worlds: clears the startup pause so players can play before the GM arrives, and gives every user a one-click jump to their character's token, and their familiar's, from the Players list.
- [Open Roll 5e: Party Stash](https://github.com/Txpple/fvtt-mod-partystash): makes a dnd5e Group actor's inventory a working party stash: drags move instead of copying, coin moves through a dialog, and every transfer posts a receipt.
- [Open Roll 5e: Area Sounds](https://github.com/Txpple/fvtt-mod-areasounds): background sound for scenes: random one-shots with silence between them, seamless crossfaded loops, day and night gating, and quiet during combat.
- [Open Roll 5e: Token Art](https://github.com/Txpple/fvtt-mod-tokenart): gives every token the look of its state, ready, in combat or dead, each a file named beside the base art, with nothing to configure.
- [Open Roll 5e: Clue Board](https://github.com/Txpple/fvtt-mod-clueboard): keeps the party's Clue Board: every clue the DM hands them, stamped with where it was found and who has read it, pinned to the threads the party names.
- [Open Roll 5e: Card Catalogue](https://github.com/Txpple/fvtt-mod-cardcatalogue): turns every directory the table uses into a case of cards: the journal, the scenes, the actors, the items and the compendium packs, each found by any word with its main action a click away, and a sidebar that shows only the tabs the table uses.
- [Open Roll 5e: Crystal Ball](https://github.com/Txpple/fvtt-mod-crystalball): a crystal ball on the sidebar: a player asks a Claude model about the game as their character knows it, the journal they can read, their sheet, their party and its clues, answered by a service beside the server, never from a client.

Three MCP servers for [Claude Code](https://claude.com/claude-code) complete the suite:

- [fvtt-mcp-dnd5e](https://github.com/Txpple/fvtt-mcp-dnd5e): builds D&D 5e content in a live Foundry world from Claude Code: a stat block becomes a complete NPC, a map image a walled and lit scene, an adventure its journals, tables and handouts.
- [fvtt-mcp-imagegen](https://github.com/Txpple/fvtt-mcp-imagegen): makes the art with Google's Gemini image models: icons, tokens, props, portraits and illustrations, token redresses and restyles, battlemap and overland-map repaints, and the illustrated session records, all grounded in what the world already shows.
- [fvtt-mcp-sessionscribe](https://github.com/Txpple/fvtt-mcp-sessionscribe): turns a session's Discord recording and Foundry chat log into its record. Its end-to-end `session-scribe` skill drives the server from the Craig link to a speaker-labelled transcript, a fully illustrated player recap, combat statistics, GM notes and a party snapshot.

Issues are welcome on every repo in the family; pull requests are not accepted, since each is one
author's design for one table, shared because it might suit yours. How they fit together is mapped in [fvtt-suite-openroll5e](https://github.com/Txpple/fvtt-suite-openroll5e).
<!-- /openroll5e:family -->

## License

MIT. See [LICENSE](LICENSE).
