import { describe, expect, it } from "vitest";
import { BUILT_IN_PROFILES, validateProfile } from "./profiles";
import { effectiveLimits } from "../assessment/limits";

describe("built-in drone profiles", () => {
  it("matches D-010 and keeps facts separate from user limits", () => {
    expect(BUILT_IN_PROFILES).toEqual([
      {
        id: "dji-neo-2",
        manufacturer: "DJI",
        model: "Neo 2",
        facts: [
          {
            label: "Max wind speed resistance",
            value: "10.7 m/s (Level 5)",
            sourceUrl: "https://www.dji.com/my/neo-2/specs",
            reviewed: "2026-12-05",
          },
          {
            label: "Operating temperature",
            value: "−10 to 40 °C",
            sourceUrl: "https://www.dji.com/my/neo-2/specs",
            reviewed: "2026-12-05",
          },
        ],
        waterResistance: "None published",
        userLimits: {},
      },
      {
        id: "dji-mini-5-pro",
        manufacturer: "DJI",
        model: "Mini 5 Pro",
        facts: [
          {
            label: "Max wind speed resistance",
            value: "12 m/s",
            sourceUrl: "https://www.dji.com/ca/mini-5-pro/specs",
            reviewed: "2026-12-05",
          },
          {
            label: "Operating temperature",
            value: "−10 to 40 °C",
            sourceUrl: "https://www.dji.com/ca/mini-5-pro/specs",
            reviewed: "2026-12-05",
          },
          {
            label: "EU class",
            value: "C0",
            sourceUrl: "https://www.dji.com/ca/mini-5-pro/specs",
            reviewed: "2026-12-05",
          },
        ],
        waterResistance: "None published",
        userLimits: {},
      },
    ]);
    const profile = BUILT_IN_PROFILES[0];
    expect(profile).toBeDefined();
    if (profile === undefined) throw new Error("Missing built-in profile");
    expect(validateProfile(profile)).toEqual({ ok: true });
    expect(profile.facts).not.toBe(profile.userLimits);
    const before = effectiveLimits(profile.userLimits);
    const firstFact = profile.facts[0];
    expect(firstFact).toBeDefined();
    if (firstFact === undefined) throw new Error("Missing profile fact");
    firstFact.value = "changed reference fact";
    expect(effectiveLimits(profile.userLimits)).toEqual(before);
  });

  it("rejects non-finite, non-positive, relaxing and inverted limits", () => {
    const base = BUILT_IN_PROFILES[0];
    expect(base).toBeDefined();
    if (base === undefined) throw new Error("Missing built-in profile");
    const invalidProfiles = [
      { ...base, userLimits: { sustainedWindMaxMps: Number.NaN } },
      { ...base, userLimits: { gustMaxMps: 0 } },
      { ...base, userLimits: { sustainedWindMaxMps: 40 / 3.6 } },
      { ...base, userLimits: { minTempC: -11 } },
      { ...base, userLimits: { maxTempC: 41 } },
      { ...base, userLimits: { minTempC: 10, maxTempC: 5 } },
    ];
    for (const profile of invalidProfiles)
      expect(validateProfile(profile).ok).toBe(false);
  });
});
