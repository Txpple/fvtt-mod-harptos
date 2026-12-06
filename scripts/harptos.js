/**
 * Open Roll 5e: Harptos — the entry point (module.json's `esmodules`).
 *
 * Two things: the world's clock reads as the Calendar of Harptos (calendar.js), and a calendar
 * button on the sidebar's strip, directly after Scenes, opens the calendar window (window.js): a
 * month at a time, today marked, every festival labelled, the next festival named. Anyone turns
 * the pages; only a GM changes the date, which is Foundry's own world time, so there is one date
 * in the world and every client is sent it.
 *
 * The button is not a tab: no `data-tab`, no `data-action`, so the sidebar never switches,
 * expands or draws anything for it. The kit (scripts/kit/, byte-identical across the family)
 * gives the module its logger (common.js).
 */

import { advanceDays, canSetDate, installCalendar, isInstalled, setDate, today, todayText } from "./calendar.js";
import { log, MODULE_ID, setting, t } from "./common.js";
import { nextFestival } from "./decide/harptos.js";
import { CalendarWindow, dateText } from "./window.js";

export { MODULE_ID, log, t, setting };

const BUTTON_ID = "harptos-calendar-button";

/* -------------------------------------------------- */
/*  init: the setting, the calendar, the template     */
/* -------------------------------------------------- */

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", {
    name: `${MODULE_ID}.settings.enabled.name`,
    hint: `${MODULE_ID}.settings.enabled.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    requiresReload: true
  });

  if (!setting("enabled")) return;

  // The system has chosen its calendar by now (its init runs before a module's); this replaces it.
  installCalendar();

  const load = foundry.applications?.handlebars?.loadTemplates ?? loadTemplates;
  load([`modules/${MODULE_ID}/templates/calendar.hbs`]).catch(err => log.error("preloading the template failed", err));
});

/** Anything that chose a calendar after init (a system's or another module's setup) is replaced. */
for (const hook of ["setup", "ready"]) {
  Hooks.once(hook, () => {
    if (setting("enabled")) installCalendar();
  });
}

/* -------------------------------------------------- */
/*  The date changed: an open window follows          */
/* -------------------------------------------------- */

Hooks.on("updateWorldTime", () => {
  if (setting("enabled")) CalendarWindow.refresh();
});

/* -------------------------------------------------- */
/*  The calendar button on the sidebar's strip        */
/* -------------------------------------------------- */

/**
 * One button on the sidebar's strip, directly after Scenes. The strip is drawn on the sidebar's
 * first render; a later render finds the button already there. Its painted picture
 * (styles/icons/) shows only while Card Catalogue paints the other tabs (its class on the body);
 * alone, the glyph.
 */
Hooks.on("renderSidebar", app => {
  try {
    if (!setting("enabled")) return;
    const menu = app.element?.querySelector("#sidebar-tabs menu, nav.tabs menu");
    if (!menu || menu.querySelector(`#${BUTTON_ID}`)) return;
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.id = BUTTON_ID;
    button.className = "ui-control plain icon fa-solid fa-calendar-days harptos-tab-icon";
    button.style.setProperty("--harptos-tab-icon", `url("${foundry.utils.getRoute(`modules/${MODULE_ID}/styles/icons/calendar.webp`)}")`);
    button.dataset.tooltip = t("tab");
    button.setAttribute("aria-label", t("tab"));
    button.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      CalendarWindow.open();
    });
    li.append(button);
    const scenes = menu.querySelector('[data-tab="scenes"]')?.closest("li");
    const chat = menu.querySelector('[data-tab="chat"]')?.closest("li");
    if (scenes) scenes.after(li);
    else if (chat) chat.after(li);
    else menu.prepend(li);
  } catch (err) {
    log.error("adding the calendar button failed", err);
  }
});

/* -------------------------------------------------- */
/*  ready: the stylesheet probe and the API           */
/* -------------------------------------------------- */

/**
 * Party Stash's probe: Foundry v14 bundles module CSS, so the honest question is whether a rule
 * of ours reaches an element. The probe class gives `flex-direction: column`, which no bare div
 * has; when it does not, the stylesheet is loaded directly.
 */
Hooks.once("ready", () => {
  if (!setting("enabled")) return;
  try {
    const probe = document.createElement("div");
    probe.className = "harptos-css-probe";
    document.body.append(probe);
    const applied = getComputedStyle(probe).flexDirection === "column";
    probe.remove();
    if (!applied && !document.querySelector(`link[data-${MODULE_ID}-fallback]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = foundry.utils.getRoute(`modules/${MODULE_ID}/styles/harptos.css`);
      link.setAttribute(`data-${MODULE_ID}-fallback`, "true");
      document.head.append(link);
      log.warn("the manifest stylesheet is not in the cascade; loading it directly.");
    }
  } catch (err) {
    log.error("the stylesheet probe failed", err);
  }

  if (!isInstalled() && game.user.isGM) ui.notifications.warn(t("notReadyGm"));

  const module = game.modules.get(MODULE_ID);
  if (module) {
    module.api = {
      /** Open the calendar window on today's page. */
      open: () => CalendarWindow.open(),
      /** Today: `{ year, month, day }` (month 0 to 11) or `{ year, festival }`; null off the calendar. */
      today,
      /** Today in the system's words: "20 Flamerule, 1492 DR". */
      todayText,
      /** A date in this module's words. */
      dateText,
      /** The first festival after today: `{ key, year, after, days }`. */
      nextFestival: () => {
        const now = today();
        return now ? nextFestival(now) : null;
      },
      /** Can this user change the date? */
      canSetDate,
      /** GM: set the date, keeping the time of day. */
      setDate,
      /** GM: move the date by whole days. */
      advanceDays
    };
  }
});
