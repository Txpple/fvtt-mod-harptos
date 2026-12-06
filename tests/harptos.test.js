import {
  addDays,
  DAYS_PER_YEAR,
  daysBetween,
  feastOn,
  feastsIn,
  fromDayOfYear,
  monthPage,
  nextFeast,
  sameDate,
  stepMonth,
  toDayOfYear
} from "../scripts/decide/harptos.js";

const TARSAKH = 3;
const FLAMERULE = 6;
const ELEASIS = 7;
const ELEINT = 8;

describe("the year", () => {
  it("is twelve months of thirty days, with no days between them", () => {
    expect(DAYS_PER_YEAR).toBe(360);
    expect(toDayOfYear({ year: 1492, month: 0, day: 1 })).toBe(0);
    expect(toDayOfYear({ year: 1492, month: 1, day: 1 })).toBe(30);
    expect(toDayOfYear({ year: 1492, month: FLAMERULE, day: 20 })).toBe(199);
    expect(fromDayOfYear(1492, 359)).toEqual({ year: 1492, month: 11, day: 30 });
  });

  it("refuses days no month has", () => {
    expect(toDayOfYear({ year: 1492, month: 0, day: 31 })).toBeNull();
    expect(toDayOfYear({ year: 1492, month: 12, day: 1 })).toBeNull();
    expect(toDayOfYear({ year: 1492, festival: "midsummer" })).toBeNull();
    expect(toDayOfYear(null)).toBeNull();
    expect(fromDayOfYear(1492, 360)).toBeNull();
    expect(fromDayOfYear(1492, -1)).toBeNull();
  });

  it("round-trips every day", () => {
    for (let d = 0; d < DAYS_PER_YEAR; d++) expect(toDayOfYear(fromDayOfYear(1492, d))).toBe(d);
  });
});

describe("the feasts", () => {
  it("are the spring feast on 29 Tarsakh, the midsummer feast on 30 Flamerule, the harvest feast on 30 Eleint", () => {
    expect(feastOn({ year: 1492, month: TARSAKH, day: 29 })?.key).toBe("springFeast");
    expect(feastOn({ year: 1492, month: FLAMERULE, day: 30 })?.key).toBe("midsummerFeast");
    expect(feastOn({ year: 1492, month: ELEINT, day: 30 })?.key).toBe("harvestFeast");
    expect(feastOn({ year: 1492, month: FLAMERULE, day: 29 })).toBeNull();
  });

  it("fall in three months only, none in winter", () => {
    const months = Array.from({ length: 12 }, (_, m) => feastsIn(m).length);
    expect(months).toEqual([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0]);
  });
});

describe("moving through days", () => {
  it("steps from 30 Flamerule to 1 Eleasis", () => {
    expect(addDays({ year: 1492, month: FLAMERULE, day: 30 }, 1)).toEqual({
      year: 1492,
      month: ELEASIS,
      day: 1
    });
    expect(addDays({ year: 1492, month: ELEASIS, day: 1 }, -1)).toEqual({
      year: 1492,
      month: FLAMERULE,
      day: 30
    });
  });

  it("crosses the year both ways", () => {
    expect(addDays({ year: 1492, month: 11, day: 30 }, 1)).toEqual({
      year: 1493,
      month: 0,
      day: 1
    });
    expect(addDays({ year: 1493, month: 0, day: 1 }, -1)).toEqual({
      year: 1492,
      month: 11,
      day: 30
    });
    expect(addDays({ year: 1492, month: 0, day: 1 }, 720)).toEqual({
      year: 1494,
      month: 0,
      day: 1
    });
  });

  it("counts the days between two dates, either way and across years", () => {
    const a = { year: 1492, month: FLAMERULE, day: 20 };
    expect(daysBetween(a, { year: 1492, month: FLAMERULE, day: 30 })).toBe(10);
    expect(daysBetween({ year: 1492, month: FLAMERULE, day: 30 }, a)).toBe(-10);
    expect(daysBetween({ year: 1492, month: 11, day: 30 }, { year: 1493, month: 0, day: 1 })).toBe(
      1
    );
    expect(daysBetween(a, a)).toBe(0);
  });
});

describe("the next feast", () => {
  it("is the midsummer feast, ten days on, from 20 Flamerule 1492", () => {
    expect(nextFeast({ year: 1492, month: FLAMERULE, day: 20 })).toEqual({
      key: "midsummerFeast",
      year: 1492,
      month: FLAMERULE,
      day: 30,
      days: 10
    });
  });

  it("is never today: on the midsummer feast it is the harvest feast", () => {
    expect(nextFeast({ year: 1492, month: FLAMERULE, day: 30 })).toMatchObject({
      key: "harvestFeast",
      days: 60
    });
  });

  it("is next year's spring feast after the harvest feast", () => {
    expect(nextFeast({ year: 1492, month: ELEINT, day: 30 })).toMatchObject({
      key: "springFeast",
      year: 1493
    });
  });
});

describe("a page", () => {
  it("is three tendays of ten, today and the feast marked", () => {
    const today = { year: 1492, month: FLAMERULE, day: 20 };
    const page = monthPage(1492, FLAMERULE, { today });
    expect(page.key).toBe("flamerule");
    expect(page.tendays.map(t => t.days.length)).toEqual([10, 10, 10]);
    const days = page.tendays.flatMap(t => t.days);
    expect(days.filter(d => d.today).map(d => d.day)).toEqual([20]);
    expect(days.filter(d => d.feast).map(d => [d.day, d.feast])).toEqual([[30, "midsummerFeast"]]);
    expect(page.feasts.map(f => f.key)).toEqual(["midsummerFeast"]);
  });

  it("has no feast in most months", () => {
    const page = monthPage(1492, ELEASIS);
    expect(page.feasts).toEqual([]);
    expect(page.tendays.flatMap(t => t.days).some(d => d.feast)).toBe(false);
  });

  it("turns over the year", () => {
    expect(stepMonth({ year: 1492, month: 11 }, 1)).toEqual({ year: 1493, month: 0 });
    expect(stepMonth({ year: 1492, month: 0 }, -1)).toEqual({ year: 1491, month: 11 });
  });

  it("tells two dates apart", () => {
    expect(sameDate({ year: 1492, month: 6, day: 20 }, { year: 1492, month: 6, day: 20 })).toBe(
      true
    );
    expect(sameDate({ year: 1492, month: 6, day: 20 }, { year: 1492, month: 6, day: 21 })).toBe(
      false
    );
    expect(sameDate(null, { year: 1492, month: 6, day: 20 })).toBe(false);
  });
});
