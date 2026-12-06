# fvtt-mod-harptos — working notes for sessions in this repo

**What this is.** Open Roll 5e: Harptos, a Foundry VTT module: the Forgotten Realms calendar on the sidebar. A
calendar button directly after Scenes opens the Calendar of Harptos on today's page, every festival labelled, the
next one named; players turn the months, only a GM changes the date. Part of Open Roll 5e (the suite repo is `..`,
its CLAUDE.md has the family's conventions). Plain ES modules, no build step, no libWrapper, no socketlib, MIT.

**State (2026-12-06).** 0.1.0 built for Echoes of Halruaa on the DM's ask ("make a new module, with a button
placed after Scenes, and its own art like a calendar, that shows the FR calendar … only the GM can advance the
date. players can flip through the months, though. all the feast/festivals are labeled"). `npm run verify` green
(66 tests, 21 the module's own). Proved on prod's Foundry 14.370 and dnd5e 6.0.6 by a dry run in one private GM
page, its files served from this disk by a request route, nothing installed or written: the calendar installs
(`CalendarHarptos`, years from 0 DR), 20 Flamerule 1492 reads back with Midsummer eleven days off, Shieldmeet
follows it and 1 Eleasis follows that, the button lands after Scenes, the window draws. This machine has no
sandbox (no local Foundry) and no SSH to the box. **No workflows yet:** the template's `verify.yml` and
`release.yml` were left out because this machine's GitHub token has no `workflow` scope (GitHub refuses a push that
adds one), so 0.1.0 was released by hand, Errata's way (`tools/build-module-zip.mjs --tag`, then `gh release
create` with the zip and a bare `module.json`). Add both from `../templates/module/.github/` from a machine whose
token can push workflows.

## The rules this module keeps

- **One date in the world, Foundry's.** The date is `game.time.worldTime` (the core `time` setting). The module
  stores no date of its own and never will: Clue Board's stamp, the system and the MCP's `manage-calendar` read
  the same clock.
- **The calendar is dnd5e's Harptos with the years fixed** (`scripts/calendar.js`): its config and its class
  (`CONFIG.DND5E.calendar.calendars`, value `harptos`), with `years` replaced by `{ yearZero: 0, leapYear: {
  leapStart: 0, leapInterval: 4 } }` and `description` set to the module's mark, written to
  `CONFIG.time.worldCalendarConfig` and `worldCalendarClass`, then `game.time.initializeCalendar()`. dnd5e's own
  counts from `yearZero: 1501`, and core's `isLeapYear` and `_decomposeTimeYears` hold no leap year before
  `leapStart`, so as shipped no year before 1501 DR has a Shieldmeet. Installed at `init` (after the system's own
  init has chosen its calendar) and again at `setup` and `ready`, each a no-op when it is already in place. It
  overrides the dnd5e `calendar` setting while the module is enabled; with no dnd5e Harptos to build on it leaves
  the world alone and the window says so.
- **A festival is day 31 of the month before it, Shieldmeet day 32 of Flamerule,** in the calendar's count; in
  the module's own (`scripts/decide/harptos.js`) a date is `{ year, month, day }` or `{ year, festival }`, and
  the day of the year is the same number in both, which is the whole bridge (`today`, `setDate`).
- **Only a GM changes the date.** The window draws the GM strip and the day cells' `pick` action only under
  `canSetDate()` (a GM with `SETTINGS_MODIFY`); `setDate` and `advanceDays` refuse anyone else, and Foundry
  refuses a world-setting write from a player whatever a client does. A step is `game.time.advance`, a set is
  `game.time.set` with the time of day kept. Setting asks first; a step does not.
- **Turning a page writes nothing.** The page shown (`#view`) and a GM's picked day are the window's own state,
  reset when the window is opened closed. `updateWorldTime` redraws an open window; a GM's change returns it to
  today's page.
- **The button is a button, not a tab** (Clue Board's rule): no `data-tab`, no `data-action`, directly after
  Scenes, after Chat when there is no Scenes, first otherwise. Its painted picture
  (`styles/icons/calendar.webp`, imagegen, cut off black to alpha at 128 px) shows only under Card Catalogue's
  `cardcatalogue-tab-icons` body class; alone, the `fa-calendar-days` glyph.
- **The window is a parchment page** with its own colours (`--hp-*`), so it reads the same under either Foundry
  theme. Every word a player reads is in `lang/en.json`, in plain English.

## How the code is laid out

- `scripts/harptos.js`: the entry: the `enabled` setting, the calendar install, the sidebar button, the
  stylesheet probe, the API (`open`, `today`, `todayText`, `dateText`, `nextFestival`, `canSetDate`, `setDate`,
  `advanceDays`).
- `scripts/calendar.js`: the calendar install and the two ways through the clock.
- `scripts/window.js`: `CalendarWindow` (ApplicationV2 with Handlebars), one per client.
- `scripts/decide/harptos.js`: pure and tested: the year's shape, day-of-year both ways, `addDays`,
  `daysBetween`, `nextFestival`, `monthPage`, `stepMonth`.
- `scripts/kit/`, `tests/kit/`: the suite's kit, never edited here.

## Checking it live

There is no live-check tool yet. The dry run that proved 0.1.0 logs a GM page in through the MCP repo's
`Foundry` class, routes `**/modules/fvtt-mod-harptos/**` to this folder, merges `lang/en.json` into
`game.i18n.translations`, registers the template as a Handlebars partial under its path (Foundry fetches
templates over its socket, which an uninstalled module cannot answer), imports the scripts, calls
`installCalendar()` and reads the clock through a page-local `worldTime` getter. It writes nothing.
