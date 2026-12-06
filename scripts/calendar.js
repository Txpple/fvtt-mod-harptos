/**
 * The world's clock on the Calendar of Harptos, and the two ways through it: reading today and
 * (a GM) writing it.
 *
 * There is one date in the world, Foundry's own (`game.time.worldTime`, the core `time` setting
 * every client is sent). This file only says how that number of seconds reads: it installs a
 * calendar into `CONFIG.time`, so everything that formats the world's time (the system, another
 * module's date stamp) reads the same day this module's window shows.
 *
 * The calendar is dnd5e's own Calendar of Harptos (its month and festival names, its formatters)
 * with the years counted from 0 DR and Shieldmeet in every year the four divides. dnd5e's copy
 * counts from 1501 DR and Foundry's leap rule holds no leap year before a calendar's first, so
 * as shipped no year before 1501 has a Shieldmeet: 1492 DR would run a day short.
 */

import { log, MODULE_ID } from "./common.js";
import { fromDayOfYear, toDayOfYear } from "./decide/harptos.js";

/** dnd5e's id for its Calendar of Harptos (CONFIG.DND5E.calendar.calendars). */
const DND5E_HARPTOS = "harptos";

/** How this module knows the world's calendar is the one it installed. */
const MARK = `${MODULE_ID}.calendar`;

/** The years as this module counts them: the year shown is the year stored. */
export const YEARS = { yearZero: 0, firstWeekday: 0, leapYear: { leapStart: 0, leapInterval: 4 } };

/** dnd5e's Harptos with this module's years; null when the system has none to start from. */
export function harptosConfig(calendars = globalThis.CONFIG?.DND5E?.calendar?.calendars) {
  const entry = Array.isArray(calendars) ? calendars.find(c => c?.value === DND5E_HARPTOS) : null;
  if (!entry?.config) return null;
  const config = structuredClone(entry.config);
  config.years = structuredClone(YEARS);
  config.description = MARK;
  return { config, calendarClass: entry.class ?? null };
}

/**
 * Put the world's clock on the calendar. Safe to call again: Foundry rebuilds its calendar from
 * `CONFIG.time` each time. Returns whether the calendar is in place.
 */
export function installCalendar() {
  try {
    if (isInstalled()) return true;
    const built = harptosConfig();
    if (!built) {
      log.warn("the system offers no Calendar of Harptos to build on; the world's calendar is left as it is.");
      return false;
    }
    CONFIG.time.worldCalendarConfig = built.config;
    if (built.calendarClass) CONFIG.time.worldCalendarClass = built.calendarClass;
    game.time.initializeCalendar();
    return isInstalled();
  } catch (err) {
    log.error("installing the Calendar of Harptos failed", err);
    return false;
  }
}

/** Is the world's calendar the one this module installs? */
export function isInstalled() {
  const cal = game.time?.calendar;
  return !!cal && cal.description === MARK && cal.years?.yearZero === 0;
}

/** The world's time as the calendar reads it now. */
function components() {
  return game.time.calendar.timeToComponents(game.time.worldTime);
}

/** Today, as a date of decide/harptos.js; null while the calendar is not this module's. */
export function today() {
  if (!isInstalled()) return null;
  const c = components();
  return fromDayOfYear(c.year, c.day);
}

/** Today in words, as the system's own formatter writes it ("20 Flamerule, 1492 DR"). */
export function todayText() {
  try {
    return String(game.time.calendar.format(game.time.worldTime, "formatMonthDayYear"));
  } catch {
    return "";
  }
}

/** Can this user change the world's date? Foundry refuses the write for anyone else as well. */
export const canSetDate = () => !!game.user?.isGM && game.user.can("SETTINGS_MODIFY");

/** Set the world's date, keeping the time of day. A GM's write; anyone else is refused. */
export async function setDate(date) {
  if (!canSetDate()) throw new Error("Only a GM can change the date.");
  if (!isInstalled()) throw new Error("The world is not on the Calendar of Harptos.");
  const day = toDayOfYear(date);
  if (day === null) throw new Error("That is not a day of the Calendar of Harptos.");
  const { hour, minute, second } = components();
  await game.time.set({ year: date.year, day, hour, minute, second });
  return today();
}

/** Move the world's date on by whole days (back, for a negative count). A GM's write. */
export async function advanceDays(count) {
  if (!canSetDate()) throw new Error("Only a GM can change the date.");
  if (!Number.isInteger(count) || count === 0) return today();
  const { hoursPerDay = 24, minutesPerHour = 60, secondsPerMinute = 60 } = game.time.calendar.days ?? {};
  await game.time.advance(count * hoursPerDay * minutesPerHour * secondsPerMinute);
  return today();
}
