import { describe, expect, it } from "vitest";
import { DEFAULT_LIMITS, effectiveLimits } from "./limits";

describe("effective limits (AD-013)", () => {
  it("keeps defaults and tightens wind and temperature bounds", () => {
    expect(effectiveLimits({})).toEqual(DEFAULT_LIMITS);
    expect(effectiveLimits({ sustainedWindMaxMps: 15 / 3.6 })).toMatchObject({
      windCautionMps: 15 / 3.6,
      windUnfavMps: 15 / 3.6,
    });
    expect(effectiveLimits({ gustMaxMps: 5 / 3.6 })).toMatchObject({
      gustCautionMps: 5 / 3.6,
      gustUnfavMps: 5 / 3.6,
    });
    expect(effectiveLimits({ sustainedWindMaxMps: 25 / 3.6 })).toMatchObject({
      windCautionMps: 20 / 3.6,
      windUnfavMps: 25 / 3.6,
    });
    expect(effectiveLimits({ minTempC: 0 })).toMatchObject({
      tempUnfavBelowC: 0,
      tempFavFromC: 5,
    });
    expect(effectiveLimits({ maxTempC: 30 })).toMatchObject({
      tempFavToC: 30,
      tempUnfavAboveC: 30,
    });
  });
});
