import { describe, expect, it } from "vitest";
import type { AltitudeM, EffectiveLimits, Freshness } from "./types";
import { DEFAULT_LIMITS } from "./limits";
import { assessSlot, freshnessOf } from "./assess";
import { favourableSlot, withField } from "./__fixtures__/slot";

const fresh: Freshness = { band: "recent", ageMin: 0 };
const assess = (
  slot = favourableSlot(0),
  altitudeM: AltitudeM = 10,
  limits: EffectiveLimits = DEFAULT_LIMITS,
  freshness: Freshness = fresh,
) => assessSlot(slot, { altitudeM, limits, freshness });
const statusFor = (field: string, value: number, altitudeM: AltitudeM = 10) =>
  assess(withField(favourableSlot(0), field, { ok: true, value }), altitudeM)
    .status;

describe("slot assessment", () => {
  it("applies sustained-wind boundaries at every selectable altitude", () => {
    expect(
      assess(
        withField(favourableSlot(0), "windSpeedMps[10]", {
          ok: true,
          value: 20 / 3.6 - 1e-9,
        }),
      ).reasons,
    ).toEqual([]);
    for (const altitude of [10, 80, 120] as const) {
      expect(
        statusFor(`windSpeedMps[${altitude}]`, 20 / 3.6 - 1e-9, altitude),
      ).toBe(altitude === 10 ? "favourable" : "caution");
      expect(statusFor(`windSpeedMps[${altitude}]`, 20 / 3.6, altitude)).toBe(
        "caution",
      );
      expect(
        statusFor(`windSpeedMps[${altitude}]`, 30 / 3.6 - 1e-9, altitude),
      ).toBe("caution");
      expect(statusFor(`windSpeedMps[${altitude}]`, 30 / 3.6, altitude)).toBe(
        "unfavourable",
      );
    }
    expect(statusFor("windSpeedMps[10]", 19.9 / 3.6)).toBe("favourable");
    expect(statusFor("windSpeedMps[10]", 20 / 3.6)).toBe("caution");
    expect(statusFor("windSpeedMps[10]", 30 / 3.6)).toBe("unfavourable");
  });

  it("applies surface-gust boundaries", () => {
    expect(statusFor("windGusts10mMps", 25 / 3.6 - 1e-9)).toBe("favourable");
    expect(statusFor("windGusts10mMps", 25 / 3.6)).toBe("caution");
    expect(statusFor("windGusts10mMps", 35 / 3.6)).toBe("unfavourable");
  });

  it("assesses precipitation amount, ignores precipitation code, and rejects missing or negative amounts", () => {
    expect(statusFor("precipitationMm", 0)).toBe("favourable");
    expect(statusFor("precipitationMm", 0.01)).toBe("unfavourable");
    expect(
      assess(
        withField(favourableSlot(0), "weatherCode", { ok: true, value: 61 }),
      ).status,
    ).toBe("favourable");
    expect(
      assess(
        withField(favourableSlot(0), "precipitationMm", {
          ok: false,
          reason: "absent",
        }),
      ).status,
    ).toBe("insufficient");
    expect(statusFor("precipitationMm", -0.1)).toBe("insufficient");
  });

  it("assesses optional precipitation probability", () => {
    expect(statusFor("precipitationProbabilityPct", 19.9)).toBe("favourable");
    expect(statusFor("precipitationProbabilityPct", 20)).toBe("caution");
    expect(statusFor("precipitationProbabilityPct", 59.9)).toBe("caution");
    expect(statusFor("precipitationProbabilityPct", 60)).toBe("unfavourable");
    const result = assess(
      withField(favourableSlot(0), "precipitationProbabilityPct", {
        ok: false,
        reason: "null",
      }),
    );
    expect(result.status).toBe("favourable");
    expect(result.info).toContainEqual({
      code: "unavailable-optional",
      field: "precipitationProbabilityPct",
    });
  });

  it("assesses temperature boundaries", () => {
    const cases: readonly [number, string][] = [
      [-10.0001, "unfavourable"],
      [-10, "caution"],
      [4.9999, "caution"],
      [5, "favourable"],
      [35, "favourable"],
      [35.0001, "caution"],
      [40, "caution"],
      [40.0001, "unfavourable"],
    ];
    for (const [value, expected] of cases)
      expect(statusFor("temperatureC", value)).toBe(expected);
  });

  it("assesses optional visibility boundaries", () => {
    expect(statusFor("visibilityM", 1999.9)).toBe("unfavourable");
    expect(statusFor("visibilityM", 2000)).toBe("caution");
    expect(statusFor("visibilityM", 4999.9)).toBe("caution");
    expect(statusFor("visibilityM", 5000)).toBe("favourable");
    const result = assess(
      withField(favourableSlot(0), "visibilityM", {
        ok: false,
        reason: "malformed",
      }),
    );
    expect(result.status).toBe("favourable");
    expect(result.info).toContainEqual({
      code: "unavailable-optional",
      field: "visibilityM",
    });
  });

  it("maps storm and unknown weather codes", () => {
    for (const code of [95, 96, 99])
      expect(statusFor("weatherCode", code)).toBe("unfavourable");
    expect(
      assess(
        withField(favourableSlot(0), "weatherCode", { ok: true, value: 4 }),
      ).reasons,
    ).toContainEqual(
      expect.objectContaining({ code: "weather-code-unknown", value: 4 }),
    );
    expect(statusFor("weatherCode", 2.5)).toBe("insufficient");
    expect(statusFor("weatherCode", 45)).toBe("favourable");
  });

  it("never invents gusts for altitude and retains known adverse 10 m gust", () => {
    expect(assess().status).toBe("favourable");
    for (const altitude of [80, 120] as const) {
      const result = assess(favourableSlot(0), altitude);
      expect(result.status).toBe("caution");
      expect(result.reasons).toContainEqual(
        expect.objectContaining({
          code: "gust-unknown-at-altitude",
          field: `windGusts[${altitude}]`,
        }),
      );
    }
    expect(
      assess(
        withField(favourableSlot(0), "windGusts10mMps", {
          ok: true,
          value: 35 / 3.6,
        }),
        120,
      ).status,
    ).toBe("unfavourable");
    expect(
      assess(favourableSlot(0), 80).reasons.some(
        (reason) =>
          reason.field === "windGusts[80]" && reason.value !== undefined,
      ),
    ).toBe(false);
  });

  it("reports missing critical data, preserves adverse findings, and combines by precedence", () => {
    const critical = [
      "windSpeedMps[10]",
      "windGusts10mMps",
      "precipitationMm",
      "temperatureC",
      "weatherCode",
    ];
    for (const field of critical) {
      const result = assess(
        withField(favourableSlot(0), field, { ok: false, reason: "absent" }),
      );
      expect(result.status).toBe("insufficient");
      expect(result.reasons).toContainEqual(
        expect.objectContaining({ code: "missing-critical", field }),
      );
    }
    const combined = assess(
      withField(
        withField(favourableSlot(0), "windSpeedMps[10]", {
          ok: false,
          reason: "absent",
        }),
        "precipitationMm",
        { ok: true, value: 1 },
      ),
    );
    expect(combined.status).toBe("unfavourable");
    expect(combined.reasons.map((reason) => reason.code)).toEqual(
      expect.arrayContaining(["missing-critical", "precipitation"]),
    );
    expect(assess(favourableSlot(0)).status).toBe("favourable");
    expect(
      assess(
        withField(favourableSlot(0), "precipitationProbabilityPct", {
          ok: true,
          value: 20,
        }),
      ).status,
    ).toBe("caution");
    expect(
      assess(
        withField(favourableSlot(0), "weatherCode", { ok: true, value: 4 }),
      ).status,
    ).toBe("insufficient");
    expect(
      assess(
        withField(favourableSlot(0), "precipitationMm", { ok: true, value: 1 }),
      ).status,
    ).toBe("unfavourable");
  });

  it("treats non-finite readings as missing critical or unavailable optional", () => {
    const critical = [
      "windSpeedMps[10]",
      "windGusts10mMps",
      "precipitationMm",
      "temperatureC",
      "weatherCode",
    ];
    for (const field of critical) {
      const result = assess(
        withField(favourableSlot(0), field, { ok: true, value: Number.NaN }),
      );
      expect(result.status).toBe("insufficient");
      expect(result.reasons).toContainEqual(
        expect.objectContaining({ code: "missing-critical", field }),
      );
    }
    const infinitePrecipitation = assess(
      withField(favourableSlot(0), "precipitationMm", {
        ok: true,
        value: Number.POSITIVE_INFINITY,
      }),
    );
    expect(infinitePrecipitation.status).toBe("insufficient");
    expect(infinitePrecipitation.reasons).toContainEqual(
      expect.objectContaining({
        code: "missing-critical",
        field: "precipitationMm",
      }),
    );
    for (const field of [
      "visibilityM",
      "precipitationProbabilityPct",
    ] as const) {
      const result = assess(
        withField(favourableSlot(0), field, { ok: true, value: Number.NaN }),
      );
      expect(result.status).toBe("favourable");
      expect(result.info).toContainEqual({
        code: "unavailable-optional",
        field,
      });
    }
  });

  it("applies freshness boundaries and clock-skew policy", () => {
    expect(freshnessOf(0, 30 * 60_000)).toEqual({ band: "recent", ageMin: 30 });
    expect(
      assess(favourableSlot(0), 10, DEFAULT_LIMITS, freshnessOf(0, 30 * 60_000))
        .status,
    ).toBe("favourable");
    const ageing = freshnessOf(0, 30 * 60_000 + 1_000);
    expect(ageing).toEqual({ band: "ageing", ageMin: 30 });
    expect(
      assess(favourableSlot(0), 10, DEFAULT_LIMITS, ageing).reasons,
    ).toContainEqual(
      expect.objectContaining({ code: "forecast-ageing", value: 30 }),
    );
    expect(freshnessOf(0, 120 * 60_000).band).toBe("ageing");
    const stale = freshnessOf(0, 120 * 60_000 + 1_000);
    expect(stale.band).toBe("stale");
    expect(assess(favourableSlot(0), 10, DEFAULT_LIMITS, stale).status).toBe(
      "insufficient",
    );
    const adverseStale = assess(
      withField(favourableSlot(0), "precipitationMm", { ok: true, value: 1 }),
      10,
      DEFAULT_LIMITS,
      stale,
    );
    expect(adverseStale.status).toBe("unfavourable");
    expect(adverseStale.reasons.map((reason) => reason.code)).toEqual([
      "precipitation",
      "forecast-stale",
    ]);
    expect(freshnessOf(1, 0)).toEqual({ band: "unknown" });
    expect(
      assess(favourableSlot(0), 10, DEFAULT_LIMITS, { band: "unknown" }).status,
    ).toBe("insufficient");
  });

  it("attaches rule, status, code, and compared values to emitted reasons", () => {
    const result = assess(
      withField(favourableSlot(0), "precipitationMm", { ok: true, value: 1 }),
    );
    for (const reason of result.reasons) {
      expect(reason.code).toBeDefined();
      expect(reason.status).not.toBe("favourable");
      expect(reason.rule).toBeDefined();
      expect(reason.value).toBeDefined();
    }
  });
});
