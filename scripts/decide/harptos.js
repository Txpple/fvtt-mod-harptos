/**
 * Halruaa's calendar as arithmetic: no Foundry, no strings a player reads. Twelve months of thirty
 * days (three tendays), 360 days every year: Halruaa keeps none of Harptos's days between the
 * months (the DM, 2026-12-06).
 *
 * Its holidays are Lirrin's three feasts, each on a day of its month: the spring feast on
 * 29 Tarsakh, the midsummer feast on 30 Flamerule, the harvest feast on 30 Eleint. No winter feast.
 *
 * A date is `{ year, month, day }` (month 0 to 11, day 1 to 30). The day of the year (0-based) is
 * this module's own count, stored in its own setting, and nothing else in Foundry reads it.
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

/** The holidays, in the order they fall: the month (0 to 11) and day each is kept. */
export const FEASTS = [
  { key: "springFeast", month: 3, day: 29 },
  { key: "midsummerFeast", month: 6, day: 30 },
  { key: "harvestFeast", month: 8, day: 30 }
];

export const DAYS_PER_MONTH = 30;
export const DAYS_PER_TENDAY = 10;
export const DAYS_PER_YEAR = MONTHS.length * DAYS_PER_MONTH;

const isDate = date =>
  !!date &&
  Number.isInteger(date.year) &&
  Number.isInteger(date.month) &&
  date.month >= 0 &&
  date.month < MONTHS.length &&
  Number.isInteger(date.day) &&
  date.day >= 1 &&
  date.day <= DAYS_PER_MONTH;

/** The feast kept on a date, or null. */
export const feastOn = date =>
  (date && FEASTS.find(f => f.month === date.month && f.day === date.day)) ?? null;

/** The feasts kept in a month, in order. */
export const feastsIn = month => FEASTS.filter(f => f.month === month);

/** A date's day of the year, 0-based; null for a date no month holds. */
export const toDayOfYear = date =>
  isDate(date) ? date.month * DAYS_PER_MONTH + (date.day - 1) : null;

/** The date a day of the year (0-based) is; null outside the year. */
export function fromDayOfYear(year, dayOfYear) {
  if (!Number.isInteger(year) || !Number.isInteger(dayOfYear)) return null;
  if (dayOfYear < 0 || dayOfYear >= DAYS_PER_YEAR) return null;
  return { year, month: Math.floor(dayOfYear / DAYS_PER_MONTH), day: (dayOfYear % DAYS_PER_MONTH) + 1 };
}

const absolute = date => date.year * DAYS_PER_YEAR + toDayOfYear(date);

/** A date some days on (or back, for a negative count), across years. */
export function addDays(date, count) {
  if (!isDate(date) || !Number.isInteger(count)) return null;
  const at = absolute(date) + count;
  const year = Math.floor(at / DAYS_PER_YEAR);
  return fromDayOfYear(year, at - year * DAYS_PER_YEAR);
}

/** Whole days from one date to another: positive when `to` is later. */
export const daysBetween = (from, to) =>
  isDate(from) && isDate(to) ? absolute(to) - absolute(from) : null;

export const sameDate = (a, b) =>
  !!a && !!b && a.year === b.year && a.month === b.month && a.day === b.day;

/** The first feast after a date (never the date itself): `{ key, year, month, day, days }`. */
export function nextFeast(date) {
  if (!isDate(date)) return null;
  for (let year = date.year; year <= date.year + 1; year++) {
    for (const f of FEASTS) {
      const days = daysBetween(date, { year, month: f.month, day: f.day });
      if (days > 0) return { key: f.key, year, month: f.month, day: f.day, days };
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
 * One page of the calendar: a month's three tendays, each day marked when it is today or a feast,
 * and the feasts the month keeps.
 */
export function monthPage(year, month, { today = null } = {}) {
  const tendays = [];
  for (let t = 0; t < DAYS_PER_MONTH / DAYS_PER_TENDAY; t++) {
    const days = [];
    for (let d = 1; d <= DAYS_PER_TENDAY; d++) {
      const date = { year, month, day: t * DAYS_PER_TENDAY + d };
      days.push({ ...date, today: sameDate(date, today), feast: feastOn(date)?.key ?? null });
    }
    tendays.push({ index: t, days });
  }
  const feasts = feastsIn(month).map(f => ({ ...f, today: sameDate({ year, month: f.month, day: f.day }, today) }));
  return { year, month, key: MONTHS[month], tendays, feasts };
}
