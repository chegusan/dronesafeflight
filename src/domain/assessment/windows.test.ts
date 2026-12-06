import { describe, expect, it } from "vitest";
import { parseForecast } from "../../adapters/openmeteo/forecast";
import corkFixture from "../../adapters/openmeteo/__fixtures__/forecast-cork.json";
import { assessForecast } from "./assess";
import { favourableSlot } from "./__fixtures__/slot";
import type { Forecast, HourlySlot, Reading } from "../weather/types";
import { BUILT_IN_PROFILES } from "../drone/profiles";

const location = {
  name: "Cork",
  latitude: 51.9,
  longitude: -8.48,
  country: "Ireland",
  admin1: "Munster",
  timezone: "Europe/Dublin",
  source: "geocoding" as const,
};
function baseForecast(): Forecast {
  const result = parseForecast(corkFixture, {
    location,
    retrievedAt: 1796483869000,
    requestUrl: "fixture://forecast",
  });
  if (!result.ok) throw new Error("fixture should parse");
  return result.value;
}
function must<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("Expected fixture value");
  return value;
}
function withSlots(
  base: Forecast,
  hourly: HourlySlot[],
  patch: Partial<Forecast> = {},
): Forecast {
  return {
    ...base,
    hourly,
    retrievedAt: hourly[0]?.time ?? base.retrievedAt,
    ...patch,
  };
}
const reading = (value: number): Reading => ({ ok: true, value });
function windows(
  forecast: Forecast,
  start: number,
  altitudeM: 10 | 120 = 10,
  daylightFilter = false,
) {
  return assessForecast(forecast, {
    now: start,
    altitudeM,
    profile: BUILT_IN_PROFILES[0] ?? null,
    daylightFilter,
  });
}

describe("P02-B windows and daylight", () => {
  it("DSF-TC-WINDOW-001 never bridges before-grid slots, gaps, non-candidates or stale forecasts", () => {
    const base = baseForecast();
    const t = Date.parse("2026-12-05T15:00:00Z");
    const favourable = [
      favourableSlot(t - 3_600_000),
      favourableSlot(t),
      favourableSlot(t + 2 * 3_600_000),
    ];
    expect(windows(withSlots(base, favourable), t).favourableWindows).toEqual(
      [],
    );
    const adverse = {
      ...favourableSlot(t + 3_600_000),
      precipitationMm: reading(1),
    };
    expect(
      windows(
        withSlots(base, [
          favourableSlot(t),
          adverse,
          favourableSlot(t + 2 * 3_600_000),
        ]),
        t,
      ).favourableWindows,
    ).toEqual([]);
    const stale = {
      ...base,
      retrievedAt: t - 121 * 60_000,
      hourly: [favourableSlot(t), favourableSlot(t + 3_600_000)],
    };
    expect(windows(stale, t).favourableWindows).toEqual([]);
    expect(windows(stale, t).pilotReviewWindows).toEqual([]);
  });

  it("DSF-TC-WINDOW-002 creates independent maximal favourable and pilot-review runs", () => {
    const base = baseForecast();
    const t = Date.parse("2026-12-05T15:00:00Z");
    const pair = [favourableSlot(t), favourableSlot(t + 3_600_000)];
    expect(windows(withSlots(base, pair), t).favourableWindows).toMatchObject([
      { kind: "favourable", start: t, end: t + 2 * 3_600_000, slotCount: 2 },
    ]);
    expect(
      windows(withSlots(base, [must(pair[0])]), t).favourableWindows,
    ).toEqual([]);
    const high = windows(withSlots(base, pair), t, 120);
    expect(high.favourableWindows).toEqual([]);
    expect(high.pilotReviewWindows[0]?.reasons).toContainEqual(
      expect.objectContaining({ code: "gust-unknown-at-altitude" }),
    );
    expect(high.noFavourableWindow).toBe(true);
    const caution = {
      ...favourableSlot(t + 2 * 3_600_000),
      windSpeedMps: { ...favourableSlot(t).windSpeedMps, 10: reading(6) },
    };
    const run = windows(
      withSlots(base, [
        must(pair[0]),
        must(pair[1]),
        caution,
        favourableSlot(t + 3 * 3_600_000),
        favourableSlot(t + 4 * 3_600_000),
      ]),
      t,
    );
    expect(run.favourableWindows).toHaveLength(2);
    expect(run.pilotReviewWindows).toMatchObject([
      { start: t, end: t + 5 * 3_600_000, slotCount: 5 },
    ]);
  });

  it("DSF-TC-DAY-001 filters whole daylight hours without changing weather statuses", () => {
    const base = baseForecast();
    const t = base.hourly[0]?.time ?? 0;
    const daylightSlots = [favourableSlot(t), favourableSlot(t + 3_600_000)];
    const daily = [
      {
        date: t,
        sunrise: reading(t - 3_600_000),
        sunset: reading(t + 5 * 3_600_000),
      },
    ];
    const forecast = withSlots(base, daylightSlots, { daily });
    const on = windows(forecast, t, 10, true);
    const off = windows(forecast, t);
    expect(on.slots).toEqual(off.slots);
    expect(on.favourableWindows).toHaveLength(1);
    expect(off.daylight.unavailableSlots).toEqual([]);
    const noDaily = windows(
      withSlots(base, daylightSlots, { daily: [] }),
      t,
      10,
      true,
    );
    expect(noDaily.daylight.unavailableSlots).toEqual([t, t + 3_600_000]);
    expect(noDaily.favourableWindows).toEqual([]);
    const partialHour = withSlots(base, [favourableSlot(t)], {
      daily: [
        {
          date: t,
          sunrise: reading(t + 24 * 60_000),
          sunset: reading(t + 4 * 3_600_000),
        },
      ],
    });
    expect(windows(partialHour, t, 10, true).daylight.unavailableSlots).toEqual(
      [],
    );
    expect(windows(partialHour, t, 10, true).favourableWindows).toEqual([]);
  });

  it("DSF-TC-DAY-001 exercises six invalid/missing daylight inputs with unaffected control windows", () => {
    const base = baseForecast();
    const dayA = Date.parse("2026-12-06T09:00:00Z");
    const dayB = Date.parse("2026-12-07T09:00:00Z");
    const slots = [
      favourableSlot(dayA),
      favourableSlot(dayA + 3_600_000),
      favourableSlot(dayB),
      favourableSlot(dayB + 3_600_000),
    ];
    const daily = [
      {
        date: dayA,
        sunrise: reading(dayA - 3_600_000),
        sunset: reading(dayA + 5 * 3_600_000),
      },
      {
        date: dayB,
        sunrise: reading(dayB - 3_600_000),
        sunset: reading(dayB + 5 * 3_600_000),
      },
    ];
    const cases: {
      label: string;
      patch: Partial<Forecast>;
      absentTimezone?: boolean;
      bad: number[];
      validTimezone?: string;
    }[] = [
      {
        label: "timezone absent",
        patch: {},
        absentTimezone: true,
        bad: slots.map((slot) => slot.time),
        validTimezone: "Europe/Dublin",
      },
      {
        label: "timezone empty",
        patch: { timezone: "" },
        bad: slots.map((slot) => slot.time),
        validTimezone: "Europe/Dublin",
      },
      {
        label: "timezone invalid",
        patch: { timezone: "Not/AZone" },
        bad: slots.map((slot) => slot.time),
        validTimezone: "Europe/Dublin",
      },
      {
        label: "sunrise absent",
        patch: {
          daily: [
            must(daily[0]),
            { ...must(daily[1]), sunrise: { ok: false, reason: "absent" } },
          ],
        },
        bad: [dayB, dayB + 3_600_000],
      },
      {
        label: "sunrise invalid",
        patch: {
          daily: [
            must(daily[0]),
            { ...must(daily[1]), sunrise: { ok: false, reason: "malformed" } },
          ],
        },
        bad: [dayB, dayB + 3_600_000],
      },
      {
        label: "sunset absent",
        patch: {
          daily: [
            { ...must(daily[0]), sunset: { ok: false, reason: "absent" } },
            must(daily[1]),
          ],
        },
        bad: [dayA, dayA + 3_600_000],
      },
      {
        label: "sunset invalid",
        patch: {
          daily: [
            { ...must(daily[0]), sunset: { ok: false, reason: "malformed" } },
            must(daily[1]),
          ],
        },
        bad: [dayA, dayA + 3_600_000],
      },
    ];
    for (const testCase of cases) {
      const f = withSlots(base, slots, {
        timezone: "Europe/Dublin",
        daily,
        ...testCase.patch,
      });
      if (testCase.absentTimezone) Reflect.deleteProperty(f, "timezone");
      const enabled = windows(f, dayA, 10, true);
      const disabled = windows(f, dayA);
      expect(enabled.daylight.unavailableSlots, testCase.label).toEqual(
        testCase.bad,
      );
      for (const time of testCase.bad) {
        expect(
          [...enabled.favourableWindows, ...enabled.pilotReviewWindows].some(
            (window) => window.start <= time && time < window.end,
          ),
          testCase.label,
        ).toBe(false);
      }
      expect(enabled.slots, testCase.label).toEqual(disabled.slots);
      expect(disabled.daylight.unavailableSlots, testCase.label).toEqual([]);
      if (testCase.validTimezone === undefined) {
        const goodDate = testCase.bad.includes(dayB) ? dayA : dayB;
        expect(enabled.daylight.unavailableSlots, testCase.label).not.toContain(
          goodDate,
        );
        expect(
          enabled.favourableWindows.some((window) => window.start === goodDate),
          testCase.label,
        ).toBe(true);
      }
      if (testCase.validTimezone !== undefined) {
        const control = windows(
          withSlots(base, slots, { timezone: testCase.validTimezone, daily }),
          dayA,
          10,
          true,
        );
        expect(control.daylight.unavailableSlots).toEqual([]);
        expect(control.favourableWindows.length).toBeGreaterThan(0);
      }
    }
  });

  it("DSF-TC-DAY-001 accepts valid Intl timezones beyond canonical names", () => {
    const base = baseForecast();
    const t = Date.parse("2026-12-06T09:00:00Z");
    const slots = [favourableSlot(t), favourableSlot(t + 3_600_000)];
    const daily = [
      {
        date: t,
        sunrise: reading(t - 3_600_000),
        sunset: reading(t + 5 * 3_600_000),
      },
    ];
    for (const timezone of ["Asia/Kolkata", "UTC", "Europe/Kyiv"]) {
      const result = windows(
        withSlots(base, slots, { timezone, daily }),
        t,
        10,
        true,
      );
      expect(result.daylight.unavailableSlots, timezone).toEqual([]);
      expect(result.favourableWindows.length, timezone).toBeGreaterThan(0);
    }
    for (const timezone of ["", "Not/AZone"]) {
      const result = windows(
        withSlots(base, slots, { timezone, daily }),
        t,
        10,
        true,
      );
      expect(result.daylight.unavailableSlots, timezone).toEqual([
        t,
        t + 3_600_000,
      ]);
      expect(result.favourableWindows).toEqual([]);
    }
  });
});
