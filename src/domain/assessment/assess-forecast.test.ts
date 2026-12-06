import { describe, expect, it } from "vitest";
import { parseForecast } from "../../adapters/openmeteo/forecast";
import corkFixture from "../../adapters/openmeteo/__fixtures__/forecast-cork.json";
import dstFixture from "../../adapters/openmeteo/__fixtures__/forecast-dst.json";
import { assessForecast } from "./assess";
import { favourableSlot } from "./__fixtures__/slot";
import type { Forecast, HourlySlot } from "../weather/types";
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
function parsed(raw: unknown = corkFixture): Forecast {
  const result = parseForecast(raw, {
    location,
    retrievedAt: 1796483869000,
    requestUrl: "fixture://forecast",
  });
  if (!result.ok) throw new Error("fixture should parse");
  return result.value;
}
function onGrid(
  base: Forecast,
  slots: HourlySlot[],
  now: number,
  patch: Partial<Forecast> = {},
): Forecast {
  return { ...base, hourly: slots, ...patch };
}
function must<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("Expected fixture value");
  return value;
}
const opts = {
  altitudeM: 10 as const,
  profile: BUILT_IN_PROFILES[0] ?? null,
  daylightFilter: false,
};

describe("P02-B forecast assessment", () => {
  it("DSF-TC-FCT-001 grids at floorHour(now), ignores extras, reports missing slots and accepts DST coverage", () => {
    const base = parsed();
    const start = base.hourly[0]?.time ?? 0;
    for (const now of [start, start + 17 * 60_000]) {
      const a = assessForecast(base, { ...opts, now });
      expect(a.slots[0]?.time).toBe(start);
      expect(a.coverage).toEqual({ complete: true, missing: [] });
    }
    const altered = onGrid(
      base,
      [
        favourableSlot(start - 3_600_000),
        ...base.hourly,
        favourableSlot(start + 73 * 3_600_000),
      ],
      start,
    );
    expect(assessForecast(altered, { ...opts, now: start }).slots).toHaveLength(
      73,
    );
    const missingTime = start + 4 * 3_600_000;
    const missing = {
      ...onGrid(
        base,
        base.hourly.filter((slot) => slot.time !== missingTime),
        start,
      ),
      retrievedAt: start,
    };
    expect(assessForecast(missing, { ...opts, now: start }).coverage).toEqual({
      complete: false,
      missing: [missingTime],
    });
    const dst = parsed(dstFixture);
    const dstStart = 1806148800000;
    const dstSlots = Array.from({ length: 73 }, (_, index) =>
      favourableSlot(dstStart + index * 3_600_000),
    );
    const dstAtGrid = { ...dst, hourly: dstSlots, retrievedAt: dstStart };
    expect(
      assessForecast(dstAtGrid, { ...opts, now: dstStart }).coverage.complete,
    ).toBe(true);
  });

  it("DSF-TC-PROFILE-004 applies null and invalid profile reasons after weather checks, retaining adverse precedence", () => {
    const base = parsed();
    const start = base.hourly[0]?.time ?? 0;
    const slots = [favourableSlot(start), favourableSlot(start + 3_600_000)];
    const forecast = { ...onGrid(base, slots, start), retrievedAt: start };
    const noProfile = assessForecast(forecast, {
      ...opts,
      profile: null,
      now: start,
    });
    expect(noProfile.slots.map((slot) => slot.status)).toEqual([
      "insufficient",
      "insufficient",
    ]);
    expect(noProfile.slots[0]?.reasons.at(-1)).toMatchObject({
      code: "no-profile",
      status: "insufficient",
      rule: "SRS-DRN-006",
      field: "profile",
    });
    expect(noProfile.favourableWindows).toEqual([]);
    expect(noProfile.noFavourableWindow).toBe(true);
    const baseProfile = must(BUILT_IN_PROFILES[0]);
    const invalidProfile = { ...baseProfile, userLimits: { gustMaxMps: 0 } };
    const invalid = assessForecast(forecast, {
      ...opts,
      profile: invalidProfile,
      now: start,
    });
    expect(invalid.slots[0]?.reasons.at(-1)?.code).toBe("profile-invalid");
    const invalidProfileGust = {
      ...must(slots[0]),
      windGusts10mMps: { ok: true as const, value: 3 },
    };
    const invalidProfileAssessment = assessForecast(
      { ...onGrid(base, [invalidProfileGust], start), retrievedAt: start },
      { ...opts, profile: invalidProfile, now: start },
    );
    expect(invalidProfileAssessment.slots[0]?.status).not.toBe("unfavourable");
    expect(
      invalidProfileAssessment.slots[0]?.reasons.some(
        (reason) => reason.code === "gust-10m",
      ),
    ).toBe(false);
    const adverseSlot = {
      ...must(slots[0]),
      precipitationMm: { ok: true as const, value: 1 },
    };
    const adverse = assessForecast(
      { ...onGrid(base, [adverseSlot], start), retrievedAt: start },
      { ...opts, profile: null, now: start },
    );
    expect(adverse.slots[0]).toMatchObject({
      status: "unfavourable",
      reasons: expect.arrayContaining([
        expect.objectContaining({ code: "precipitation" }),
        expect.objectContaining({ code: "no-profile" }),
      ]),
    });
    const strict = { ...baseProfile, userLimits: { gustMaxMps: 5 / 3.6 } };
    const control = {
      ...must(slots[0]),
      windGusts10mMps: { ok: true as const, value: 1 },
    };
    expect(
      assessForecast(
        { ...onGrid(base, [control], start), retrievedAt: start },
        { ...opts, profile: strict, now: start },
      ).slots[0]?.reasons.some((reason) => reason.code === "profile-invalid"),
    ).toBe(false);
  });

  it("DSF-TC-ASM-002 is deterministic and DSF-TC-ASM-004 carries the ruleset version", () => {
    const forecast = parsed();
    const now = forecast.hourly[0]?.time ?? 0;
    expect(assessForecast(forecast, { ...opts, now })).toEqual(
      assessForecast(forecast, { ...opts, now }),
    );
    expect(assessForecast(forecast, { ...opts, now }).rulesetVersion).toBe(
      "DSF-SAR-001 v1.1",
    );
  });
});
