import { describe, expect, it } from "vitest";
import type { ReasonCode } from "../domain/assessment/types";
import { copy } from "./copy";
import {
  localTime,
  reasonCopy,
  reasonText,
  statusLabel,
  temperatureText,
  windText,
} from "./format";
const reasons = [
  "wind",
  "gust-10m",
  "gust-unknown-at-altitude",
  "precipitation",
  "precipitation-probability",
  "temperature",
  "visibility",
  "thunderstorm",
  "weather-code-unknown",
  "missing-critical",
  "unavailable-optional",
  "forecast-ageing",
  "forecast-stale",
  "freshness-unknown",
  "no-profile",
  "profile-invalid",
] as const satisfies readonly ReasonCode[];
const values = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "function"
      ? []
      : typeof value === "object" && value !== null
        ? Object.values(value).flatMap(values)
        : [];
describe("display formatting", () => {
  it("formats Dublin's spring DST transition and Kolkata local time", () => {
    expect(localTime(Date.UTC(2027, 2, 28, 1), "Europe/Dublin")).toBe("02:00");
    expect(localTime(Date.UTC(2027, 0, 1), "Asia/Kolkata")).toBe("05:30");
  });
  it("shows wind with its display units", () =>
    expect(windText(20 / 3.6)).toBe("5.6 m/s (20 km/h)"));
  it("rounds temperatures for display", () =>
    expect(temperatureText(12.26)).toBe("12.3 °C"));
  it("describes all reason codes", () => {
    for (const code of reasons)
      expect(reasonText({ code, status: "caution" }, 120)).toBeTruthy();
    expect(Object.keys(reasonCopy)).toHaveLength(reasons.length);
  });
  it("keeps forbidden wording out of every exported copy string", () => {
    const forbidden =
      /\b(safe|approved|cleared|authori[sz]ed|legal|waterproof|within limits)\b/i;
    expect(
      [
        ...values(copy),
        ...values(reasonCopy),
        ...values(statusLabel),
        copy.noPlaces("sample"),
        copy.forecastIncomplete(3),
        copy.coordinatePlace(51, -8),
        copy.refreshError("HTTP response error"),
      ].filter((entry) => forbidden.test(entry)),
    ).toEqual([]);
  });
});
