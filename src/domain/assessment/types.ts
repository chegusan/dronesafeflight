export const RULESET_VERSION = "DSF-SAR-001 v1.1";
export type Status = "favourable" | "caution" | "unfavourable" | "insufficient";
export const PRECEDENCE: Record<Status, number> = {
  favourable: 0,
  caution: 1,
  insufficient: 2,
  unfavourable: 3,
};
export type AltitudeM = 10 | 80 | 120;
export type ReasonCode =
  | "wind"
  | "gust-10m"
  | "gust-unknown-at-altitude"
  | "precipitation"
  | "precipitation-probability"
  | "temperature"
  | "visibility"
  | "thunderstorm"
  | "weather-code-unknown"
  | "missing-critical"
  | "unavailable-optional"
  | "forecast-ageing"
  | "forecast-stale"
  | "freshness-unknown"
  | "no-profile"
  | "profile-invalid";
export interface Reason {
  code: ReasonCode;
  status: Status;
  field?: string;
  value?: number;
  limit?: number;
  rule?: string;
}
export interface Info {
  code: "unavailable-optional";
  field: "precipitationProbabilityPct" | "visibilityM";
}
export interface SlotAssessment {
  time: number;
  status: Status;
  reasons: Reason[];
  info: Info[];
}
export type Freshness =
  { band: "recent" | "ageing" | "stale"; ageMin: number } | { band: "unknown" };
export interface Window {
  kind: "favourable" | "pilot-review";
  start: number;
  end: number;
  slotCount: number;
  reasons: Reason[];
}
export interface Assessment {
  rulesetVersion: typeof RULESET_VERSION;
  now: number;
  altitudeM: AltitudeM;
  profileId: string | null;
  freshness: Freshness;
  coverage: { complete: boolean; missing: number[] };
  slots: SlotAssessment[];
  daylight: { filter: boolean; unavailableSlots: number[] };
  favourableWindows: Window[];
  pilotReviewWindows: Window[];
  noFavourableWindow: boolean;
}
export interface EffectiveLimits {
  windCautionMps: number;
  windUnfavMps: number;
  gustCautionMps: number;
  gustUnfavMps: number;
  tempUnfavBelowC: number;
  tempFavFromC: number;
  tempFavToC: number;
  tempUnfavAboveC: number;
}
