import {
  addDays,
  daysBetween,
  daysInYear,
  festivalsAfter,
  festivalsIn,
  fromDayOfYear,
  isLeapYear,
  monthOf,
  monthPage,
  nextFestival,
  sameDate,
  stepMonth,
  toDayOfYear
} from "../scripts/decide/harptos.js";

const FLAMERULE = 6;
const ELEASIS = 7;

describe("the year", () => {
  it("holds Shieldmeet in every year the four divides", () => {
    expect([1488, 1492, 1496, 0].map(isLeapYear)).toEqual([true, true, true, true]);
    expect([1489, 1491, 1493, 1501].map(isLeapYear)).toEqual([false, false, false, false]);
    expect(isLeapYear(-4)).toBe(true);
  });

  it("is 365 days, 366 with Shieldmeet", () => {
    expect(daysInYear(1491)).toBe(365);
    expect(daysInYear(1492)).toBe(366);
  });

  it("lists five festivals, six in a Shieldmeet year", () => {
    expect(festivalsIn(1491).map(f => f.key)).toEqual([
      "midwinter",
      "greengrass",
      "midsummer",
      "highharvestide",
      "feastOfTheMoon"
    ]);
    expect(festivalsAfter(1492, FLAMERULE).map(f => f.key)).toEqual(["midsummer", "shieldmeet"]);
    expect(festivalsAfter(1493, FLAMERULE).map(f => f.key)).toEqual(["midsummer"]);
    expect(festivalsAfter(1492, ELEASIS)).toEqual([]);
  });
});

describe("the day of the year", () => {
  it("counts a festival as the day after its month's thirtieth", () => {
    expect(toDayOfYear({ year: 1492, month: 0, day: 1 })).toBe(0);
    expect(toDayOfYear({ year: 1492, month: 0, day: 30 })).toBe(29);
    expect(toDayOfYear({ year: 1492, festival: "midwinter" })).toBe(30);
    expect(toDayOfYear({ year: 1492, month: 1, day: 1 })).toBe(31);
  });

  it("matches Foundry's count for 20 Flamerule: 181 days of months and two festivals before it", () => {
    expect(toDayOfYear({ year: 1492, month: FLAMERULE, day: 20 })).toBe(6 * 30 + 2 + 19);
  });

  it("puts Shieldmeet after Midsummer, and 1 Eleasis after both", () => {
    const midsummer = toDayOfYear({ year: 1492, festival: "midsummer" });
    expect(toDayOfYear({ year: 1492, festival: "shieldmeet" })).toBe(midsummer + 1);
    expect(toDayOfYear({ year: 1492, month: ELEASIS, day: 1 })).toBe(midsummer + 2);
    expect(toDayOfYear({ year: 1493, month: ELEASIS, day: 1 })).toBe(
      toDayOfYear({ year: 1493, festival: "midsummer" }) + 1
    );
  });

  it("refuses Shieldmeet in a year without one, and days no month has", () => {
    expect(toDayOfYear({ year: 1493, festival: "shieldmeet" })).toBeNull();
    expect(toDayOfYear({ year: 1492, month: 0, day: 31 })).toBeNull();
    expect(toDayOfYear({ year: 1492, month: 12, day: 1 })).toBeNull();
    expect(toDayOfYear(null)).toBeNull();
  });

  it("round-trips every day of both kinds of year", () => {
    for (const year of [1492, 1493]) {
      for (let d = 0; d < daysInYear(year); d++)
        expect(toDayOfYear(fromDayOfYear(year, d))).toBe(d);
      expect(fromDayOfYear(year, daysInYear(year))).toBeNull();
      expect(fromDayOfYear(year, -1)).toBeNull();
    }
  });

  it("ends the year on 30 Nightal", () => {
    expect(fromDayOfYear(1492, 365)).toEqual({ year: 1492, month: 11, day: 30 });
    expect(fromDayOfYear(1493, 364)).toEqual({ year: 1493, month: 11, day: 30 });
  });
});

describe("moving through days", () => {
  it("steps from 30 Flamerule through Midsummer and Shieldmeet to 1 Eleasis", () => {
    const start = { year: 1492, month: FLAMERULE, day: 30 };
    expect(addDays(start, 1)).toEqual({ year: 1492, festival: "midsummer" });
    expect(addDays(start, 2)).toEqual({ year: 1492, festival: "shieldmeet" });
    expect(addDays(start, 3)).toEqual({ year: 1492, month: ELEASIS, day: 1 });
    expect(addDays({ year: 1493, month: FLAMERULE, day: 30 }, 2)).toEqual({
      year: 1493,
      month: ELEASIS,
      day: 1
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
    expect(addDays({ year: 1492, month: 0, day: 1 }, 366 + 365)).toEqual({
      year: 1494,
      month: 0,
      day: 1
    });
  });

  it("counts the days between two dates, either way and across years", () => {
    const a = { year: 1492, month: FLAMERULE, day: 20 };
    expect(daysBetween(a, { year: 1492, festival: "midsummer" })).toBe(11);
    expect(daysBetween({ year: 1492, festival: "midsummer" }, a)).toBe(-11);
    expect(
      daysBetween({ year: 1492, month: 11, day: 30 }, { year: 1493, festival: "midwinter" })
    ).toBe(31);
    expect(daysBetween(a, a)).toBe(0);
  });
});

describe("the next festival", () => {
  it("is Midsummer, eleven days on, from 20 Flamerule 1492", () => {
    expect(nextFestival({ year: 1492, month: FLAMERULE, day: 20 })).toEqual({
      key: "midsummer",
      year: 1492,
      after: FLAMERULE,
      days: 11
    });
  });

  it("is never today: on Midsummer it is Shieldmeet, tomorrow", () => {
    expect(nextFestival({ year: 1492, festival: "midsummer" })).toMatchObject({
      key: "shieldmeet",
      days: 1
    });
    expect(nextFestival({ year: 1493, festival: "midsummer" })).toMatchObject({
      key: "highharvestide"
    });
  });

  it("is next year's Midwinter after the Feast of the Moon", () => {
    expect(nextFestival({ year: 1492, month: 11, day: 30 })).toEqual({
      key: "midwinter",
      year: 1493,
      after: 0,
      days: 31
    });
  });
});

describe("a page", () => {
  it("is three tendays of ten with the festivals that follow", () => {
    const today = { year: 1492, month: FLAMERULE, day: 20 };
    const page = monthPage(1492, FLAMERULE, { today });
    expect(page.key).toBe("flamerule");
    expect(page.tendays.map(t => t.days.length)).toEqual([10, 10, 10]);
    expect(page.tendays[2].days[9].day).toBe(30);
    expect(page.festivals.map(f => f.festival)).toEqual(["midsummer", "shieldmeet"]);
    const marked = page.tendays.flatMap(t => t.days).filter(d => d.today);
    expect(marked).toHaveLength(1);
    expect(marked[0].day).toBe(20);
  });

  it("marks a festival as today and a picked day as picked", () => {
    const page = monthPage(1492, FLAMERULE, {
      today: { year: 1492, festival: "midsummer" },
      picked: { year: 1492, month: FLAMERULE, day: 3 }
    });
    expect(page.festivals[0].today).toBe(true);
    expect(page.festivals[1].today).toBe(false);
    expect(page.tendays[0].days[2].picked).toBe(true);
  });

  it("has no festival after most months", () => {
    expect(monthPage(1492, ELEASIS).festivals).toEqual([]);
  });

  it("turns over the year", () => {
    expect(stepMonth({ year: 1492, month: 11 }, 1)).toEqual({ year: 1493, month: 0 });
    expect(stepMonth({ year: 1492, month: 0 }, -1)).toEqual({ year: 1491, month: 11 });
    expect(stepMonth({ year: 1492, month: 6 }, 1)).toEqual({ year: 1492, month: 7 });
  });

  it("shows a festival under the month it follows", () => {
    expect(monthOf({ year: 1492, festival: "shieldmeet" })).toBe(FLAMERULE);
    expect(monthOf({ year: 1492, month: 2, day: 4 })).toBe(2);
  });

  it("tells two dates apart", () => {
    expect(
      sameDate({ year: 1492, festival: "midsummer" }, { year: 1492, festival: "midsummer" })
    ).toBe(true);
    expect(
      sameDate({ year: 1492, festival: "midsummer" }, { year: 1493, festival: "midsummer" })
    ).toBe(false);
    expect(sameDate({ year: 1492, month: 6, day: 20 }, { year: 1492, month: 6, day: 21 })).toBe(
      false
    );
    expect(sameDate(null, { year: 1492, month: 6, day: 20 })).toBe(false);
  });
});
