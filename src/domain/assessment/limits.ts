import type { EffectiveLimits } from "./types";
import type { UserLimits } from "../drone/profiles";

export const DEFAULT_LIMITS: EffectiveLimits = {
  windCautionMps: 20 / 3.6,
  windUnfavMps: 30 / 3.6,
  gustCautionMps: 25 / 3.6,
  gustUnfavMps: 35 / 3.6,
  tempUnfavBelowC: -10,
  tempFavFromC: 5,
  tempFavToC: 35,
  tempUnfavAboveC: 40,
};

export function effectiveLimits(u: UserLimits): EffectiveLimits {
  const wind = u.sustainedWindMaxMps;
  const gust = u.gustMaxMps;
  const minTemp = u.minTempC;
  const maxTemp = u.maxTempC;
  const windBound =
    wind === undefined
      ? DEFAULT_LIMITS.windUnfavMps
      : Math.min(wind, DEFAULT_LIMITS.windUnfavMps);
  const gustBound =
    gust === undefined
      ? DEFAULT_LIMITS.gustUnfavMps
      : Math.min(gust, DEFAULT_LIMITS.gustUnfavMps);
  const lowerTempBound =
    minTemp === undefined
      ? DEFAULT_LIMITS.tempUnfavBelowC
      : Math.max(minTemp, DEFAULT_LIMITS.tempUnfavBelowC);
  const upperTempBound =
    maxTemp === undefined
      ? DEFAULT_LIMITS.tempUnfavAboveC
      : Math.min(maxTemp, DEFAULT_LIMITS.tempUnfavAboveC);
  return {
    windCautionMps: Math.min(DEFAULT_LIMITS.windCautionMps, windBound),
    windUnfavMps: windBound,
    gustCautionMps: Math.min(DEFAULT_LIMITS.gustCautionMps, gustBound),
    gustUnfavMps: gustBound,
    tempUnfavBelowC: lowerTempBound,
    tempFavFromC: Math.max(DEFAULT_LIMITS.tempFavFromC, lowerTempBound),
    tempFavToC: Math.min(DEFAULT_LIMITS.tempFavToC, upperTempBound),
    tempUnfavAboveC: upperTempBound,
  };
}
