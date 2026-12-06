import type { Location } from "../../domain/location/types";

export const PREFERENCES_KEY = "dsf.preferences.v1";
export type PreferenceUnit = "km/h" | "m/s";
export interface Preferences {
  lastLocation: Location | null;
  profileId: "dji-neo-2" | "dji-mini-5-pro" | null;
  unit: PreferenceUnit;
  daylight: boolean;
}
export const DEFAULT_PREFERENCES: Preferences = {
  lastLocation: null,
  profileId: null,
  unit: "km/h",
  daylight: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validLocation(value: unknown): Location | null {
  if (!isRecord(value)) return null;
  const { name, latitude, longitude, country, admin1, timezone, source } =
    value;
  if (
    typeof name !== "string" ||
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    (source !== "geocoding" && source !== "device") ||
    (country !== undefined && typeof country !== "string") ||
    (admin1 !== undefined && typeof admin1 !== "string") ||
    (timezone !== undefined && typeof timezone !== "string")
  )
    return null;
  return {
    name,
    latitude,
    longitude,
    source,
    ...(typeof country === "string" ? { country } : {}),
    ...(typeof admin1 === "string" ? { admin1 } : {}),
    ...(typeof timezone === "string" ? { timezone } : {}),
  };
}
function parsePreferences(value: unknown): Preferences {
  if (!isRecord(value)) return DEFAULT_PREFERENCES;
  const locationValue = value.lastLocation;
  const lastLocation =
    locationValue === null ? null : validLocation(locationValue);
  const profileId = value.profileId;
  const unit = value.unit;
  const daylight = value.daylight;
  if (
    (locationValue !== null && lastLocation === null) ||
    (profileId !== null &&
      profileId !== "dji-neo-2" &&
      profileId !== "dji-mini-5-pro") ||
    (unit !== "km/h" && unit !== "m/s") ||
    typeof daylight !== "boolean"
  )
    return DEFAULT_PREFERENCES;
  return { lastLocation, profileId, unit, daylight };
}
export function readPreferences(storage?: Storage): Preferences {
  try {
    const target = storage ?? window.localStorage;
    const raw = target.getItem(PREFERENCES_KEY);
    if (raw === null) return DEFAULT_PREFERENCES;
    return parsePreferences(JSON.parse(raw) as unknown);
  } catch {
    return DEFAULT_PREFERENCES;
  }
}
export function writePreferences(prefs: Preferences, storage?: Storage): void {
  try {
    const target = storage ?? window.localStorage;
    target.setItem(
      PREFERENCES_KEY,
      JSON.stringify({
        lastLocation: prefs.lastLocation,
        profileId: prefs.profileId,
        unit: prefs.unit,
        daylight: prefs.daylight,
      }),
    );
  } catch {
    // Preferences are optional; storage failures must not interrupt the app.
  }
}
