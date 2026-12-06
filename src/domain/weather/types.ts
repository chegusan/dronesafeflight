import type { Location } from "../location/types";
export type MissingReason = "absent" | "null" | "malformed";
export type Reading =
  { ok: true; value: number } | { ok: false; reason: MissingReason };
export const WIND_HEIGHTS_M = [10, 80, 120, 180] as const;
export type WindHeightM = (typeof WIND_HEIGHTS_M)[number];
export interface HourlySlot {
  time: number;
  temperatureC: Reading;
  apparentTemperatureC: Reading;
  relativeHumidityPct: Reading;
  dewPointC: Reading;
  precipitationMm: Reading;
  precipitationProbabilityPct: Reading;
  weatherCode: Reading;
  cloudCoverPct: Reading;
  visibilityM: Reading;
  windSpeedMps: Record<WindHeightM, Reading>;
  windDirectionDeg: Record<WindHeightM, Reading>;
  windGusts10mMps: Reading;
}
export interface CurrentConditions {
  time: number;
  intervalS: number;
  isDay: boolean | null;
  temperatureC: Reading;
  relativeHumidityPct: Reading;
  apparentTemperatureC: Reading;
  precipitationMm: Reading;
  weatherCode: Reading;
  cloudCoverPct: Reading;
  visibilityM: Reading;
  windSpeed10mMps: Reading;
  windDirection10mDeg: Reading;
  windGusts10mMps: Reading;
}
export interface DailySun {
  date: number;
  sunrise: Reading;
  sunset: Reading;
}
export type CoverageProblem =
  | { kind: "missing" | "duplicate" | "unexpected"; time: number }
  | { kind: "unordered" };
export interface Coverage {
  start: number;
  end: number;
  expectedSlots: 73;
  complete: boolean;
  problems: CoverageProblem[];
}
export interface Forecast {
  provider: "Open-Meteo";
  requestUrl: string;
  retrievedAt: number;
  location: Location;
  providerLatitude: number;
  providerLongitude: number;
  timezone: string;
  utcOffsetSeconds: number;
  units: {
    hourly: Record<string, string>;
    current: Record<string, string>;
    daily: Record<string, string>;
  };
  coverage: Coverage;
  current: CurrentConditions | null;
  hourly: HourlySlot[];
  daily: DailySun[];
}
