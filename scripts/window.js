/**
 * The calendar window: two months of the Calendar of Harptos side by side (the page and the one
 * after it), today marked, every festival a green day in the grid with its info on mouseover and
 * a banner under its month, the next festival named. Anyone turns the months; only a GM's window has
 * the two buttons that move the date. One window per client, reused.
 */

import { log, MODULE_ID, t } from "./common.js";
import { addDays, fromDayOfYear, MONTHS, monthOf, monthPage, nextFestival, stepMonth, toDayOfYear } from "./decide/harptos.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** The table's date, from the module's own setting. */
function today() {
  const stored = game.settings.get(MODULE_ID, "date");
  return fromDayOfYear(Number(stored?.year), Number(stored?.day)) ?? { year: 1492, month: 6, day: 20 };
}

/** A date in words: "20 Flamerule, 1492 DR", or "Midsummer, 1492 DR". */
function dateText(date) {
  if (date.festival) return t("date.festival", { festival: t(`festivals.${date.festival}`), year: date.year });
  return t("date.day", { day: date.day, month: t(`months.${MONTHS[date.month]}`), year: date.year });
}

/** One month for the template: its name, year, tendays, and the festival days that follow it. */
function monthContext({ year, month }, now) {
  const page = monthPage(year, month, { today: now });
  const monthName = t(`months.${page.key}`);
  return {
    month: monthName,
    year: t("year", { year }),
    tendays: page.tendays.map(row => row.days),
    festivals: page.festivals.map(f => ({
      ...f,
      name: t(`festivals.${f.festival}`),
      info: t(`festivalInfo.${f.festival}`, { month: monthName })
    }))
  };
}

export class CalendarWindow extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "harptos-calendar",
    classes: ["harptos"],
    tag: "section",
    window: { title: `${MODULE_ID}.title`, icon: "fa-solid fa-calendar-days", resizable: false },
    position: { width: 1120, height: "auto" },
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
    return this.#view ?? { year: now.year, month: monthOf(now) };
  }

  async _prepareContext() {
    const now = today();
    const view = this.#page(now);
    const next = nextFestival(now);
    return {
      gm: game.user.isGM,
      today: dateText(now),
      next: next
        ? t(next.days === 1 ? "next.tomorrow" : "next.inDays", { festival: t(`festivals.${next.key}`), days: next.days })
        : "",
      months: [view, stepMonth(view, 1)].map(m => monthContext(m, now))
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
