/**
 * The calendar window: one month of Halruaa's calendar at a time, today marked, each feast day
 * green with its info on mouseover and a banner under its month, the next feast named. Anyone
 * turns the months; only a GM's window has the two buttons that move the date. One window per
 * client, reused.
 */

import { log, MODULE_ID, t } from "./common.js";
import { addDays, fromDayOfYear, MONTHS, monthPage, nextFeast, stepMonth, toDayOfYear } from "./decide/harptos.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** The table's date, from the module's own setting. */
function today() {
  const stored = game.settings.get(MODULE_ID, "date");
  return fromDayOfYear(Number(stored?.year), Number(stored?.day)) ?? { year: 1492, month: 6, day: 20 };
}

/** A date in words: "20 Flamerule, 1492 DR". */
const dateText = date => t("date", { day: date.day, month: t(`months.${MONTHS[date.month]}`), year: date.year });

/** A feast in the window: its name and what a mouseover says. */
const feastText = f => ({ name: t(`feasts.${f.key}.name`), info: t(`feasts.${f.key}.info`) });

export class CalendarWindow extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "harptos-calendar",
    classes: ["harptos"],
    tag: "section",
    window: { title: `${MODULE_ID}.title`, icon: "fa-solid fa-calendar-days", resizable: false },
    position: { width: 620, height: "auto" },
    actions: {
      prev: CalendarWindow.#onTurn,
      next: CalendarWindow.#onTurn,
      step: CalendarWindow.#onStep
    }
  };

  static PARTS = {
    page: { template: `modules/${MODULE_ID}/templates/calendar.hbs` }
  };

  static #instance = null;

  /** The month shown: `{ year, month }`; null shows today's. Turning it writes nothing. */
  #view = null;

  static open() {
    CalendarWindow.#instance ??= new CalendarWindow();
    const app = CalendarWindow.#instance;
    if (!app.rendered) app.#view = null;
    app.render({ force: true }).catch(err => log.error("opening the calendar failed", err));
  }

  static refresh() {
    const app = CalendarWindow.#instance;
    if (app?.rendered) app.render().catch(err => log.error("redrawing the calendar failed", err));
  }

  #page(now) {
    return this.#view ?? { year: now.year, month: now.month };
  }

  async _prepareContext() {
    const now = today();
    const view = this.#page(now);
    const page = monthPage(view.year, view.month, { today: now });
    const next = nextFeast(now);
    return {
      gm: game.user.isGM,
      today: dateText(now),
      next: next
        ? t(next.days === 1 ? "next.tomorrow" : "next.inDays", { feast: t(`feasts.${next.key}.name`), days: next.days })
        : "",
      month: t(`months.${page.key}`),
      year: t("year", { year: view.year }),
      tendays: page.tendays.map(row =>
        row.days.map(d => (d.feast ? { ...d, ...feastText({ key: d.feast }) } : d))
      ),
      feasts: page.feasts.map(f => ({ ...f, ...feastText(f) }))
    };
  }

  static #onTurn(_event, target) {
    this.#view = stepMonth(this.#page(today()), target.dataset.action === "prev" ? -1 : 1);
    return this.render();
  }

  /** A GM moves the date a day forward or back; Foundry refuses a world setting from anyone else. */
  static async #onStep(_event, target) {
    if (!game.user.isGM) return;
    const date = addDays(today(), Number(target.dataset.days));
    if (!date) return;
    this.#view = null;
    try {
      await game.settings.set(MODULE_ID, "date", { year: date.year, day: toDayOfYear(date) });
    } catch (err) {
      log.error("changing the date failed", err);
    }
  }
}
