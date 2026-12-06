import type { Reason, ReasonCode, Status } from "../domain/assessment/types";
export function localTime(time: number, timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(time);
}
export function localDate(time: number, timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    dateStyle: "medium",
  }).format(time);
}
export function localHourLabel(time: number, timezone: string): string {
  return `${localDate(time, timezone)} ${localTime(time, timezone)}`;
}
export function windText(mps: number, unit: "km/h" | "m/s" = "km/h"): string {
  const kmh = Math.round(mps * 3.6);
  return unit === "m/s"
    ? `${mps.toFixed(1)} m/s`
    : `${mps.toFixed(1)} m/s (${kmh} km/h)`;
}
export function temperatureText(celsius: number): string {
  return `${celsius.toFixed(1)} °C`;
}
export const reasonCopy: Record<ReasonCode, string> = {
  wind: "Sustained wind",
  "gust-10m": "10 m surface gust",
  "gust-unknown-at-altitude":
    "Gusts at the selected altitude are unknown — only 10 m surface gust available",
  precipitation: "Precipitation",
  "precipitation-probability": "Precipitation probability",
  temperature: "Temperature",
  visibility: "Visibility",
  thunderstorm: "Thunderstorm indication",
  "weather-code-unknown": "Unrecognized weather code",
  "missing-critical": "Required weather data unavailable",
  "unavailable-optional": "Optional weather value unavailable",
  "forecast-ageing": "Forecast retrieved",
  "forecast-stale": "Forecast stale",
  "freshness-unknown": "Forecast freshness unavailable",
  "no-profile": "Select a drone profile",
  "profile-invalid": "Profile limits are invalid",
};
export function reasonText(reason: Reason, altitude: number): string {
  return reason.code === "gust-unknown-at-altitude"
    ? `Gusts at ${altitude} m unknown — only 10 m surface gust available`
    : reasonCopy[reason.code];
}
export const statusLabel: Record<Status, string> = {
  favourable: "Favourable",
  caution: "Caution",
  unfavourable: "Unfavourable",
  insufficient: "Insufficient data",
};
