import type { Reason } from "../domain/assessment/types";
import { copy } from "./copy";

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

export function windNumber(mps: number, unit: "km/h" | "m/s"): string {
  return unit === "m/s" ? mps.toFixed(1) : String(Math.round(mps * 3.6));
}

export function temperatureText(celsius: number): string {
  return `${celsius.toFixed(1)} °C`;
}

export function reasonText(reason: Reason, altitude: number): string {
  return reason.code === "gust-unknown-at-altitude"
    ? copy.gustUnknownAt(altitude)
    : copy.reasons[reason.code];
}

export const reasonCopy = copy.reasons;
export const statusLabel = copy.statuses;
