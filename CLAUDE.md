# fvtt-mod-harptos — working notes for sessions in this repo

**What this is.** Open Roll 5e: Harptos, a Foundry VTT module: the Forgotten Realms calendar on the sidebar. A
calendar button directly after Scenes opens the calendar on today's page (Halruaa's: Harptos's months, Lirrin's
three feasts), every festival labelled, the next one named; players turn the months, only a GM changes the date. Part of Open Roll 5e (the suite repo is `..`,
its CLAUDE.md has the family's conventions). Plain ES modules, no build step, no libWrapper, no socketlib, MIT.

**State (2026-12-06).** 0.1.4 released and on prod: Halruaa's calendar, not Harptos's festivals (the DM: "this is a halruaa calendar. they dont do shieldmeet … dont follow the harptos werid tradition. just put it on the last day of flamerule"). Twelve months of thirty days, 360 a year, no days between months; the holidays are Lirrin's three feasts from the campaign lore, each a green day with its info on mouseover and a banner under its month: spring 29 Tarsakh, midsummer 30 Flamerule, harvest 30 Eleint. One month at a time (0.1.3's two months side by side was wrong). The stored date was re-set to 20 Flamerule's new day of the year (199). 0.1.2 labelled the GM's two buttons _GM only_. Built for Echoes of Halruaa on the DM's ask ("make a new
module, with a button placed after Scenes, and its own art like a calendar, that shows the FR calendar … only the
GM can advance the date. players can flip through the months, though. all the feast/festivals are labeled"), and
what he wanted it for: "a separate discreet calander for me to track the days, for plot purposes". 0.1.0 put the
date on Foundry's world time through dnd5e's calendar; setting it jumped the clock 1,492 years, dnd5e expired and
deleted timed effects on actors, and the DM: "NEVER EVER did i say wire it into timers on chars, 5e timer, etc …
make it simple, only what i ask, no more, no less". The world was put back (the core time to its old 264 s, every
effect recreated with its own id from the last party snapshot and the placed tokens' copies), and 0.1.1 is the
module cut to what he asked. **No workflows yet:** this machine's GitHub token has no `workflow` scope, so the
template's `verify.yml` and `release.yml` are left out and releases are by hand, Errata's way
(`tools/build-module-zip.mjs --tag`, then `gh release create` with the zip and a bare `module.json`). No sandbox on
this machine; prod checked as the GM bridge and as the test player.

## The rules this module keeps

- **The date is the module's own and touches nothing.** One world setting, `date` (`{ year, day }`, the day of
  the year from 0), default 20 Flamerule 1492. Never Foundry's world time, `CONFIG.time`, the dnd5e calendar,
  effect durations or any timer, and never wired to one unless the DM asks for exactly that.
- **Only what was asked.** The button after Scenes, the month grid with today marked, every festival labelled,
  the next festival named, months turned by anyone, _Back a day_ and _Forward a day_ for a GM. No API, no
  settings menu, nothing else; a new feature waits for the DM's word.
- **Only a GM moves the date.** The buttons are drawn for a GM only, and Foundry refuses a world setting from
  anyone else. Turning a month is the window's own state and writes nothing.
- **The button is a button, not a tab** (Clue Board's rule): directly after Scenes, after Chat for a player (who
  has no Scenes tab). Its painted picture (`styles/icons/calendar.webp`, imagegen, cut off black at 128 px) shows
  only under Card Catalogue's `cardcatalogue-tab-icons` body class; alone, the `fa-calendar-days` glyph.
- **Halruaa's calendar, not Harptos's festivals.** Every date is `{ year, month, day }`; there are no days between
  months, no Shieldmeet, no leap years. The holidays are `FEASTS` in `scripts/decide/harptos.js`, each on a day of
  its month, from the campaign's lore (`world/places/lirrin.md`, the three feasts). Changing the year's shape
  moves the stored day of the year: re-set the `date` setting in the same release.

## How the code is laid out

- `scripts/harptos.js`: the `date` setting, the sidebar button, the stylesheet probe.
- `scripts/window.js`: `CalendarWindow` (ApplicationV2 with Handlebars), one per client.
- `scripts/decide/harptos.js`: pure and tested: the year's shape, day of the year both ways, `addDays`,
  `feastOn`, `nextFeast`, `monthPage`, `stepMonth`.
- `scripts/kit/`, `tests/kit/`: the suite's kit, never edited here.
