import type { Forecast } from "../weather/types";
import type { Freshness, Reason, SlotAssessment, Window } from "./types";

const hourMs = 3_600_000;
function isValidTimeZone(tz: unknown): boolean {
  if (typeof tz !== "string" || tz.length === 0) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function daylightOf(
  forecast: Forecast,
  times: number[],
  filter: boolean,
): { filter: boolean; unavailableSlots: number[]; daylightSlots: number[] } {
  if (!filter) return { filter, unavailableSlots: [], daylightSlots: times };
  const timezone = forecast.timezone;
  const validTimezone = isValidTimeZone(timezone);
  const daylightSlots: number[] = [];
  const unavailableSlots: number[] = [];
  for (const time of times) {
    if (!validTimezone) {
      unavailableSlots.push(time);
      continue;
    }
    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(time);
    const daily = forecast.daily.find(
      (entry) =>
        new Intl.DateTimeFormat("en-CA", {
          timeZone: timezone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(entry.date) === date,
    );
    if (
      daily === undefined ||
      !daily.sunrise.ok ||
      !daily.sunset.ok ||
      !Number.isFinite(daily.sunrise.value) ||
      !Number.isFinite(daily.sunset.value)
    ) {
      unavailableSlots.push(time);
      continue;
    }
    if (daily.sunrise.value <= time && time + hourMs <= daily.sunset.value)
      daylightSlots.push(time);
  }
  return { filter, unavailableSlots, daylightSlots };
}

export function findWindows(
  slots: SlotAssessment[],
  input: {
    start: number;
    daylightFilter: boolean;
    unavailableSlots: number[];
    daylightSlots?: number[];
    freshness: Freshness;
  },
): { favourableWindows: Window[]; pilotReviewWindows: Window[] } {
  if (input.freshness.band === "stale" || input.freshness.band === "unknown")
    return { favourableWindows: [], pilotReviewWindows: [] };
  const allowed = new Set(input.daylightSlots ?? slots.map(({ time }) => time));
  const unavailable = new Set(input.unavailableSlots);
  const eligible = slots.filter(
    (slot) => allowed.has(slot.time) && !unavailable.has(slot.time),
  );
  const runs = (
    accept: (slot: SlotAssessment) => boolean,
  ): SlotAssessment[][] => {
    const result: SlotAssessment[][] = [];
    let run: SlotAssessment[] = [];
    for (const slot of eligible) {
      const previous = run.at(-1);
      if (
        !accept(slot) ||
        (previous !== undefined && slot.time - previous.time !== hourMs)
      ) {
        if (run.length >= 2) result.push(run);
        run = [];
      }
      if (accept(slot)) run.push(slot);
    }
    if (run.length >= 2) result.push(run);
    return result;
  };
  const toWindow = (kind: Window["kind"], run: SlotAssessment[]): Window => {
    const reasons: Reason[] = [];
    const seen = new Set<string>();
    for (const slot of run)
      for (const reason of slot.reasons) {
        if (reason.status !== "caution") continue;
        const key = `${reason.code}\u0000${reason.field ?? ""}`;
        if (!seen.has(key)) {
          seen.add(key);
          reasons.push(reason);
        }
      }
    return {
      kind,
      start: run[0]?.time ?? 0,
      end: (run.at(-1)?.time ?? 0) + hourMs,
      slotCount: run.length,
      reasons,
    };
  };
  const favourableRuns = runs((slot) => slot.status === "favourable");
  const pilotRuns = runs(
    (slot) => slot.status === "favourable" || slot.status === "caution",
  ).filter((run) => run.some((slot) => slot.status === "caution"));
  return {
    favourableWindows: favourableRuns.map((run) => toWindow("favourable", run)),
    pilotReviewWindows: pilotRuns.map((run) => toWindow("pilot-review", run)),
  };
}
