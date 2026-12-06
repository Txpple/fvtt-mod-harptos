/**
 * The calendar window: one page of the Calendar of Harptos at a time, today marked, every
 * festival labelled, the next festival named. Anyone turns the pages; only a GM's window has the
 * strip that changes the date. One window per client, reused.
 *
 * The page being looked at is this window's own state: turning it writes nothing. The date is the
 * world's (calendar.js), so a GM's change redraws every open window through `updateWorldTime`.
 */

import { advanceDays, canSetDate, isInstalled, setDate, today } from "./calendar.js";
import { log, MODULE_ID, t } from "./common.js";
import {
  DAYS_PER_MONTH,
  FESTIVALS,
  festivalsIn,
  MONTHS,
  monthOf,
  monthPage,
  nextFestival,
  sameDate,
  stepMonth,
  toDayOfYear
} from "./decide/harptos.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** A date in words: "20 Flamerule, 1492 DR", or "Midsummer, 1492 DR". */
export function dateText(date) {
  if (!date) return "";
  if (date.festival) return t("date.festival", { festival: t(`festivals.${date.festival}.name`), year: date.year });
  return t("date.day", { day: date.day, month: t(`months.${MONTHS[date.month]}.name`), year: date.year });
}

/** How far off a festival is, in a player's words. */
function awayText(days) {
  if (days === 1) return t("next.tomorrow");
  return t("next.inDays", { days });
}

/** Where a festival falls: "after 30 Flamerule". */
function whereText(festival) {
  const f = FESTIVALS.find(x => x.key === festival);
  if (!f) return "";
  if (f.leapOnly) return t("festivals.shieldmeet.where");
  return t("where", { day: DAYS_PER_MONTH, month: t(`months.${MONTHS[f.after]}.name`) });
}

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
      home: CalendarWindow.#onHome,
      jump: CalendarWindow.#onJump,
      pick: CalendarWindow.#onPick,
      step: CalendarWindow.#onStep,
      set: CalendarWindow.#onSet
    }
  };

  static PARTS = {
    page: { template: `modules/${MODULE_ID}/templates/calendar.hbs` }
  };

  /** The one window of this client. */
  static #instance = null;

  /** The page shown: `{ year, month }`; null follows today. */
  #view = null;

  /** The date a GM has picked to set, if any. */
  #picked = null;

  /** Open the window on today's page (or bring it forward). */
  static open() {
    CalendarWindow.#instance ??= new CalendarWindow();
    const app = CalendarWindow.#instance;
    if (!app.rendered) {
      app.#view = null;
      app.#picked = null;
    }
    app.render({ force: true }).catch(err => log.error("opening the calendar failed", err));
    return app;
  }

  /** The date changed: an open window redraws. */
  static refresh() {
    const app = CalendarWindow.#instance;
    if (app?.rendered) app.render().catch(err => log.error("redrawing the calendar failed", err));
  }

  /** The page to draw: the one turned to, else today's. */
  #page(now) {
    if (this.#view) return this.#view;
    if (now) return { year: now.year, month: monthOf(now) };
    return { year: 0, month: 0 };
  }

  async _prepareContext() {
    const ready = isInstalled();
    const now = ready ? today() : null;
    if (!ready || !now) return { ready: false, gm: !!game.user?.isGM };

    const view = this.#page(now);
    const gm = canSetDate();
    const picked = gm ? this.#picked : null;
    const page = monthPage(view.year, view.month, { today: now, picked });
    const label = date => ({
      ...date,
      name: date.festival ? t(`festivals.${date.festival}.name`) : String(date.day),
      note: date.festival ? t(`festivals.${date.festival}.note`) : "",
      title: dateText(date) + (date.today ? ` (${t("today.mark")})` : "")
    });

    const upcoming = nextFestival(now);
    const onPage = now.year === view.year && monthOf(now) === view.month;

    return {
      ready: true,
      gm,
      today: {
        text: dateText(now),
        festival: now.festival ? t(`festivals.${now.festival}.note`) : ""
      },
      next: upcoming
        ? {
            name: t(`festivals.${upcoming.key}.name`),
            away: awayText(upcoming.days),
            where: whereText(upcoming.key),
            year: upcoming.year,
            month: upcoming.after
          }
        : null,
      month: {
        name: t(`months.${page.key}.name`),
        common: t(`months.${page.key}.common`),
        year: t("year", { year: view.year }),
        shieldmeet: page.leapYear ? t("shieldmeetYear") : ""
      },
      onPage,
      tendays: page.tendays.map(row => ({
        label: t(`tendays.${row.index}`),
        days: row.days.map(label)
      })),
      festivals: page.festivals.map(label),
      yearFestivals: festivalsIn(view.year).map(f => {
        const date = { year: view.year, festival: f.key };
        return {
          key: f.key,
          name: t(`festivals.${f.key}.name`),
          where: whereText(f.key),
          month: f.after,
          today: sameDate(date, now),
          here: f.after === view.month
        };
      }),
      yearHeading: t("festivalsOf", { year: view.year }),
      viewYear: view.year,
      picked: picked
        ? { text: dateText(picked), isToday: sameDate(picked, now) }
        : null
    };
  }

  /* -------------------------------------------- */
  /*  Turning the pages: anyone                   */
  /* -------------------------------------------- */

  static #onTurn(_event, target) {
    const now = today();
    this.#view = stepMonth(this.#page(now), target.dataset.action === "prev" ? -1 : 1);
    return this.render();
  }

  static #onHome() {
    this.#view = null;
    return this.render();
  }

  /** A festival in the year's list: turn to the page it is on. */
  static #onJump(_event, target) {
    const year = Number(target.dataset.year);
    const month = Number(target.dataset.month);
    if (!Number.isInteger(year) || !Number.isInteger(month)) return;
    this.#view = { year, month };
    return this.render();
  }

  /* -------------------------------------------- */
  /*  Changing the date: a GM                     */
  /* -------------------------------------------- */

  /** A click on a day picks it for the strip's Set button; a second click lets it go. */
  static #onPick(_event, target) {
    if (!canSetDate()) return;
    const year = Number(target.dataset.year);
    const date = target.dataset.festival
      ? { year, festival: target.dataset.festival }
      : { year, month: Number(target.dataset.month), day: Number(target.dataset.day) };
    if (toDayOfYear(date) === null) return;
    this.#picked = sameDate(this.#picked, date) ? null : date;
    return this.render();
  }

  static async #onStep(_event, target) {
    if (!canSetDate()) return;
    const days = Number(target.dataset.days);
    if (!Number.isInteger(days) || !days) return;
    try {
      this.#view = null;
      this.#picked = null;
      await advanceDays(days);
    } catch (err) {
      log.error("changing the date failed", err);
      ui.notifications.error(t("gm.failed"));
    }
  }

  static async #onSet() {
    if (!canSetDate() || !this.#picked) return;
    const date = this.#picked;
    const now = today();
    if (sameDate(date, now)) return;
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: t("gm.confirmTitle") },
      content: `<p>${t("gm.confirm", { from: dateText(now), to: dateText(date) })}</p>`,
      rejectClose: false
    });
    if (!ok) return;
    try {
      this.#view = null;
      this.#picked = null;
      await setDate(date);
    } catch (err) {
      log.error("setting the date failed", err);
      ui.notifications.error(t("gm.failed"));
    }
  }
}
