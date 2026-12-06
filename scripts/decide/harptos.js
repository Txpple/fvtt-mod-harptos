/**
 * The Calendar of Harptos as arithmetic: no Foundry, no strings a player reads. Twelve months of
 * thirty days (three tendays), five festival days that belong to no month, and Shieldmeet, the
 * day after Midsummer once every four years.
 *
 * A date is `{ year, month, day }` (month 0 to 11, day 1 to 30) or `{ year, festival }` (a key of
 * FESTIVALS). The day of the year (0-based) counts the year in order: a month's thirty days, then
 * any festival that follows it. It is the same count Foundry's calendar keeps as `components.day`
 * when the world runs the calendar this module installs (calendar.js), where a festival is day 31
 * of the month before it and Shieldmeet day 32 of Flamerule.
 */

/** The months, in order; each key is a string in lang/en.json. */
export const MONTHS = [
  "hammer",
  "alturiak",
  "ches",
  "tarsakh",
  "mirtul",
  "kythorn",
  "flamerule",
  "eleasis",
  "eleint",
  "marpenoth",
  "uktar",
  "nightal"
];

/** The festivals, in the order they fall; `after` is the month each follows. */
export const FESTIVALS = [
  { key: "midwinter", after: 0 },
  { key: "greengrass", after: 3 },
  { key: "midsummer", after: 6 },
  { key: "shieldmeet", after: 6, leapOnly: true },
  { key: "highharvestide", after: 8 },
  { key: "feastOfTheMoon", after: 10 }
];

export const DAYS_PER_MONTH = 30;
export const DAYS_PER_TENDAY = 10;

/** Shieldmeet falls in every year the four divides (1488, 1492, 1496 DR). */
export const isLeapYear = year => Number.isInteger(year) && ((year % 4) + 4) % 4 === 0;

/** The festivals a year holds: Shieldmeet only in its years. */
export const festivalsIn = year => FESTIVALS.filter(f => !f.leapOnly || isLeapYear(year));

/** The festivals that follow a month in a year, in order. */
export const festivalsAfter = (year, month) => festivalsIn(year).filter(f => f.after === month);

export const daysInYear = year => MONTHS.length * DAYS_PER_MONTH + festivalsIn(year).length;

/** A date's day of the year, 0-based; null for a date the year does not hold. */
export function toDayOfYear(date) {
  if (!date || !Number.isInteger(date.year)) return null;
  const { year } = date;
  if (date.festival) {
    const held = festivalsIn(year);
    const at = held.findIndex(f => f.key === date.festival);
    if (at < 0) return null;
    // Every festival up to and including this one, and every month up to and including the one it follows.
    return (held[at].after + 1) * DAYS_PER_MONTH + at;
  }
  const { month, day } = date;
  if (!Number.isInteger(month) || month < 0 || month >= MONTHS.length) return null;
  if (!Number.isInteger(day) || day < 1 || day > DAYS_PER_MONTH) return null;
  const before = festivalsIn(year).filter(f => f.after < month).length;
  return month * DAYS_PER_MONTH + before + (day - 1);
}

/** The date a day of the year (0-based) is; null outside the year. */
export function fromDayOfYear(year, dayOfYear) {
  if (!Number.isInteger(year) || !Number.isInteger(dayOfYear)) return null;
  if (dayOfYear < 0 || dayOfYear >= daysInYear(year)) return null;
  let left = dayOfYear;
  for (let month = 0; month < MONTHS.length; month++) {
    if (left < DAYS_PER_MONTH) return { year, month, day: left + 1 };
    left -= DAYS_PER_MONTH;
    for (const f of festivalsAfter(year, month)) {
      if (left === 0) return { year, festival: f.key };
      left -= 1;
    }
  }
  return null;
}

/** A date some days on (or back, for a negative count), across years. */
export function addDays(date, count) {
  let dayOfYear = toDayOfYear(date);
  if (dayOfYear === null || !Number.isInteger(count)) return null;
  let { year } = date;
  dayOfYear += count;
  while (dayOfYear < 0) {
    year -= 1;
    dayOfYear += daysInYear(year);
  }
  while (dayOfYear >= daysInYear(year)) {
    dayOfYear -= daysInYear(year);
    year += 1;
  }
  return fromDayOfYear(year, dayOfYear);
}

/** Whole days from one date to another: positive when `to` is later. */
export function daysBetween(from, to) {
  const a = toDayOfYear(from);
  const b = toDayOfYear(to);
  if (a === null || b === null) return null;
  let days = b - a;
  for (let y = from.year; y < to.year; y++) days += daysInYear(y);
  for (let y = to.year; y < from.year; y++) days -= daysInYear(y);
  return days;
}

export const sameDate = (a, b) =>
  !!a && !!b && a.year === b.year && (a.festival ?? null) === (b.festival ?? null) &&
  (a.festival ? true : a.month === b.month && a.day === b.day);

/** The month a date is shown under: its own, or the one a festival follows. */
export function monthOf(date) {
  if (!date) return null;
  if (!date.festival) return date.month;
  return FESTIVALS.find(f => f.key === date.festival)?.after ?? null;
}

/** The first festival after a date (never the date itself): `{ key, year, after, days }`. */
export function nextFestival(date) {
  if (toDayOfYear(date) === null) return null;
  for (let year = date.year; year <= date.year + 1; year++) {
    for (const f of festivalsIn(year)) {
      const days = daysBetween(date, { year, festival: f.key });
      if (days > 0) return { key: f.key, year, after: f.after, days };
    }
  }
  return null;
}

/** The month before or after a page, rolling over the year: `{ year, month }`. */
export function stepMonth({ year, month }, by) {
  const at = year * MONTHS.length + month + by;
  return { year: Math.floor(at / MONTHS.length), month: ((at % MONTHS.length) + MONTHS.length) % MONTHS.length };
}

/**
 * One page of the calendar: a month's three tendays and the festival days that follow it, each
 * cell marked when it is today or the picked date.
 */
export function monthPage(year, month, { today = null, picked = null } = {}) {
  const cell = date => ({ ...date, today: sameDate(date, today), picked: sameDate(date, picked) });
  const tendays = [];
  for (let t = 0; t < DAYS_PER_MONTH / DAYS_PER_TENDAY; t++) {
    const days = [];
    for (let d = 1; d <= DAYS_PER_TENDAY; d++) days.push(cell({ year, month, day: t * DAYS_PER_TENDAY + d }));
    tendays.push({ index: t, days });
  }
  const festivals = festivalsAfter(year, month).map(f => cell({ year, festival: f.key }));
  return { year, month, key: MONTHS[month], leapYear: isLeapYear(year), tendays, festivals };
}
