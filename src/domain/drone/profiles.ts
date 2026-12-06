export interface ManufacturerFact {
  label: string;
  value: string;
  sourceUrl: string;
  reviewed: string;
}

export interface UserLimits {
  sustainedWindMaxMps?: number;
  gustMaxMps?: number;
  minTempC?: number;
  maxTempC?: number;
}

export interface DroneProfile {
  id: string;
  manufacturer: "DJI";
  model: string;
  facts: ManufacturerFact[];
  waterResistance: "None published";
  userLimits: UserLimits;
}

export const BUILT_IN_PROFILES: readonly DroneProfile[] = [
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
];

export function validateProfile(
  profile: DroneProfile,
): { ok: true } | { ok: false; problems: string[] } {
  const problems: string[] = [];
  const limits = profile.userLimits;
  const wind = limits.sustainedWindMaxMps;
  const gust = limits.gustMaxMps;
  const minTemp = limits.minTempC;
  const maxTemp = limits.maxTempC;
  if (
    wind !== undefined &&
    (!Number.isFinite(wind) || wind <= 0 || wind > 30 / 3.6)
  )
    problems.push(
      "sustainedWindMaxMps must be finite, positive, and no greater than the default",
    );
  if (
    gust !== undefined &&
    (!Number.isFinite(gust) || gust <= 0 || gust > 35 / 3.6)
  )
    problems.push(
      "gustMaxMps must be finite, positive, and no greater than the default",
    );
  if (minTemp !== undefined && (!Number.isFinite(minTemp) || minTemp < -10))
    problems.push("minTempC must be finite and no lower than the default");
  if (maxTemp !== undefined && (!Number.isFinite(maxTemp) || maxTemp > 40))
    problems.push("maxTempC must be finite and no higher than the default");
  if (minTemp !== undefined && maxTemp !== undefined && minTemp >= maxTemp)
    problems.push("minTempC must be lower than maxTempC");
  return problems.length === 0 ? { ok: true } : { ok: false, problems };
}
