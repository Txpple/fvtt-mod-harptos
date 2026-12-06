# Open Roll 5e: Harptos

A Foundry VTT module for the dnd5e system that puts the Forgotten Realms calendar, the **Calendar of
Harptos**, one click away for the whole table. A calendar button on the sidebar opens it on today's page; the
players can turn the months to see what is coming, and only a GM can change what day it is.

## How it works

- **The button.** A calendar button on the sidebar's strip, directly after Scenes. It is a button, not a tab: the
  sidebar itself never changes.
- **The window.** One month at a time: thirty days in three tendays, today marked. A festival day that follows the
  month (Midwinter, Greengrass, Midsummer, Highharvestide, the Feast of the Moon, and Shieldmeet in its years) is
  drawn under it as its own labelled day, since it belongs to no month. The top of the window says what day it is
  and names the next festival and how many days off it is; the bottom lists the year's festivals, each a click
  away.
- **Turning the pages.** Anyone flips back and forward through the months and the years. Turning a page changes
  nothing but that player's own window; _Back to today_ returns to today's page.
- **Changing the date.** A GM's window has one more strip: back a day, forward a day, forward a tenday, or click any
  day and set it as today. Players have no such strip, and Foundry refuses the write from anyone but a GM.
- **One date in the world.** The date is Foundry's own world time, the clock the system and every other module
  already read. The module only says how that clock reads: it installs dnd5e's Calendar of Harptos with the years
  counted from 0 DR, so 1492 DR is a Shieldmeet year as it should be. (dnd5e's own copy counts from 1501 DR, and
  no year before a calendar's first can be a leap year, so there 1492 DR runs a day short.)

Changing the date moves the world's clock, so anything timed by it moves too: an effect with an hour left is over
when a day passes, exactly as with any other way of advancing time.

## Installation

Paste the manifest URL into Foundry's _Install Module_ dialog:

```
https://github.com/Txpple/fvtt-mod-harptos/releases/latest/download/module.json
```

Requires Foundry VTT v13 or v14 and the dnd5e system 5.2 or later. No other dependencies.

## Settings

_Game Settings → Configure Settings → Open Roll 5e: Harptos._

| Setting | Default | What it does                                                                                                                                     |
| ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Enabled | on      | Puts the world's clock on the Calendar of Harptos and the button on the sidebar. Off leaves the world exactly as Foundry and the system have it. |

## For other modules and macros

`game.modules.get("fvtt-mod-harptos").api`:

|                                   |                                                                |
| --------------------------------- | -------------------------------------------------------------- |
| `open()`                          | open the calendar window on today's page                       |
| `today()`                         | `{ year, month, day }` (month 0 to 11) or `{ year, festival }` |
| `todayText()`                     | `"20 Flamerule, 1492 DR"`                                      |
| `nextFestival()`                  | `{ key, year, after, days }`                                   |
| `setDate(date)`, `advanceDays(n)` | GM only; the time of day is kept                               |

## Repository layout

```
module.json                    the Foundry manifest
scripts/
  harptos.js                   the entry point: the setting, the sidebar button, the API
  calendar.js                  the world's clock on the Calendar of Harptos; reading and setting today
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
