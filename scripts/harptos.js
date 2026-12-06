/**
 * Open Roll 5e: Harptos — the entry point (module.json's `esmodules`).
 *
 * A calendar button on the sidebar's strip, directly after Scenes, opens the Calendar of Harptos
 * (window.js) on the table's date. The date is this module's own world setting and nothing else:
 * it never touches Foundry's world time, the system's calendar or any timer. Anyone reads it and
 * turns the months; only a GM can write a world setting, so only a GM moves it.
 */

import { log, MODULE_ID, t } from "./common.js";
import { CalendarWindow } from "./window.js";

const BUTTON_ID = "harptos-calendar-button";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "date", {
    scope: "world",
    config: false,
    type: Object,
    // 20 Flamerule 1492 DR: the year and the day of the year, counted from 0 (decide/harptos.js).
    default: { year: 1492, day: 199 },
    onChange: () => CalendarWindow.refresh()
  });

  const load = foundry.applications?.handlebars?.loadTemplates ?? loadTemplates;
  load([`modules/${MODULE_ID}/templates/calendar.hbs`]).catch(err => log.error("preloading the template failed", err));
});

/**
 * One button on the sidebar's strip, directly after Scenes (after Chat for a player, who has no
 * Scenes tab). It is not a tab: the sidebar never switches for it. Its painted picture shows only
 * while Card Catalogue paints the other tabs (its class on the body); alone, the glyph.
 */
Hooks.on("renderSidebar", app => {
  try {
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
    const after = menu.querySelector('[data-tab="scenes"]')?.closest("li") ?? menu.querySelector('[data-tab="chat"]')?.closest("li");
    if (after) after.after(li);
    else menu.prepend(li);
  } catch (err) {
    log.error("adding the calendar button failed", err);
  }
});

/** Party Stash's probe: when Foundry's bundled stylesheet misses this module's, load it directly. */
Hooks.once("ready", () => {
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
    }
  } catch (err) {
    log.error("the stylesheet probe failed", err);
  }
});
