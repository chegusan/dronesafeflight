import type { Forecast } from "../weather/types";
import { DEFAULT_LIMITS, effectiveLimits } from "./limits";
import { validateProfile, type DroneProfile } from "../drone/profiles";
import { daylightOf, findWindows } from "./windows";
import type { HourlySlot, Reading } from "../weather/types";
import {
  RULESET_VERSION,
  type AltitudeM,
  type Assessment,
  type EffectiveLimits,
  type Freshness,
  type Reason,
  type SlotAssessment,
  type Status,
} from "./types";
import { PRECEDENCE } from "./types";

const minuteMs = 60_000;
const wmoCodes = new Set([
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77,
  80, 81, 82, 85, 86, 95, 96, 99,
]);

export function freshnessOf(retrievedAt: number, now: number): Freshness {
  const age = now - retrievedAt;
  if (age < 0) return { band: "unknown" };
  const ageMin = Math.floor(age / minuteMs);
  if (age <= 30 * minuteMs) return { band: "recent", ageMin };
  if (age <= 120 * minuteMs) return { band: "ageing", ageMin };
  return { band: "stale", ageMin };
}

function reason(
  code: Reason["code"],
  status: Status,
  rule: string,
  field: string,
  value?: number,
  limit?: number,
): Reason {
  return {
    code,
    status,
    rule,
    field,
    ...(value === undefined ? {} : { value }),
    ...(limit === undefined ? {} : { limit }),
  };
}

function checkReading(
  reading: Reading,
  field: string,
  code: Reason["code"],
  rule: string,
  classify: (value: number) => {
    status: Status;
    limit?: number;
    code?: Reason["code"];
  } | null,
  reasons: Reason[],
  info: SlotAssessment["info"],
  optional = false,
  optionalField?: "precipitationProbabilityPct" | "visibilityM",
): number | undefined {
  if (!reading.ok || !Number.isFinite(reading.value)) {
    if (optional && optionalField !== undefined)
      info.push({ code: "unavailable-optional", field: optionalField });
    else
      reasons.push(
        reason("missing-critical", "insufficient", "SR-DATA-001", field),
      );
    return undefined;
  }
  const result = classify(reading.value);
  if (result !== null && result.status !== "favourable")
    reasons.push(
      reason(
        result.code ?? code,
        result.status,
        result.code === "missing-critical" ? "SR-DATA-001" : rule,
        field,
        reading.value,
        result.limit,
      ),
    );
  return reading.value;
}

function statusOf(reasons: Reason[]): Status {
  return reasons.reduce<Status>(
    (highest, item) =>
      PRECEDENCE[item.status] > PRECEDENCE[highest] ? item.status : highest,
    "favourable",
  );
}

export function assessSlot(
  slot: HourlySlot,
  ctx: { altitudeM: AltitudeM; limits: EffectiveLimits; freshness: Freshness },
): SlotAssessment {
  const reasons: Reason[] = [];
  const info: SlotAssessment["info"] = [];
  const windField = `windSpeedMps[${ctx.altitudeM}]`;
  checkReading(
    slot.windSpeedMps[ctx.altitudeM],
    windField,
    "wind",
    "SR-WIND-001",
    (value) =>
      value < ctx.limits.windCautionMps
        ? null
        : value < ctx.limits.windUnfavMps
          ? { status: "caution", limit: ctx.limits.windCautionMps }
          : { status: "unfavourable", limit: ctx.limits.windUnfavMps },
    reasons,
    info,
  );

  checkReading(
    slot.windGusts10mMps,
    "windGusts10mMps",
    "gust-10m",
    "SR-GUST-001",
    (value) =>
      value < ctx.limits.gustCautionMps
        ? null
        : value < ctx.limits.gustUnfavMps
          ? { status: "caution", limit: ctx.limits.gustCautionMps }
          : { status: "unfavourable", limit: ctx.limits.gustUnfavMps },
    reasons,
    info,
  );
  if (ctx.altitudeM !== 10)
    reasons.push(
      reason(
        "gust-unknown-at-altitude",
        "caution",
        "SR-ALT-003",
        `windGusts[${ctx.altitudeM}]`,
      ),
    );

  checkReading(
    slot.precipitationMm,
    "precipitationMm",
    "precipitation",
    "SR-RAIN-001",
    (value) =>
      value < 0
        ? { status: "insufficient", limit: 0, code: "missing-critical" }
        : value > 0
          ? { status: "unfavourable", limit: 0 }
          : null,
    reasons,
    info,
  );

  checkReading(
    slot.precipitationProbabilityPct,
    "precipitationProbabilityPct",
    "precipitation-probability",
    "SR-RAIN-002",
    (value) =>
      value < 20
        ? null
        : value < 60
          ? { status: "caution", limit: 20 }
          : { status: "unfavourable", limit: 60 },
    reasons,
    info,
    true,
    "precipitationProbabilityPct",
  );

  checkReading(
    slot.temperatureC,
    "temperatureC",
    "temperature",
    "SR-TEMP-001",
    (value) =>
      value < ctx.limits.tempUnfavBelowC
        ? { status: "unfavourable", limit: ctx.limits.tempUnfavBelowC }
        : value > ctx.limits.tempUnfavAboveC
          ? { status: "unfavourable", limit: ctx.limits.tempUnfavAboveC }
          : value >= ctx.limits.tempFavFromC && value <= ctx.limits.tempFavToC
            ? null
            : {
                status: "caution",
                limit:
                  value < ctx.limits.tempFavFromC
                    ? ctx.limits.tempFavFromC
                    : ctx.limits.tempFavToC,
              },
    reasons,
    info,
  );

  checkReading(
    slot.visibilityM,
    "visibilityM",
    "visibility",
    "SR-VIS-001",
    (value) =>
      value < 2000
        ? { status: "unfavourable", limit: 2000 }
        : value < 5000
          ? { status: "caution", limit: 5000 }
          : null,
    reasons,
    info,
    true,
    "visibilityM",
  );

  checkReading(
    slot.weatherCode,
    "weatherCode",
    "thunderstorm",
    "SR-STORM-002",
    (value) => {
      if (value === 95 || value === 96 || value === 99)
        return { status: "unfavourable", limit: value };
      if (!Number.isInteger(value) || !wmoCodes.has(value))
        return {
          status: "insufficient",
          code: "weather-code-unknown",
        };
      return null;
    },
    reasons,
    info,
  );

  if (ctx.freshness.band === "unknown")
    reasons.push(
      reason("freshness-unknown", "insufficient", "SR-DATA-004", "retrievedAt"),
    );
  if (ctx.freshness.band === "ageing")
    reasons.push(
      reason(
        "forecast-ageing",
        "caution",
        "SR-DATA-004",
        "retrievedAt",
        ctx.freshness.ageMin,
      ),
    );
  if (ctx.freshness.band === "stale")
    reasons.push(
      reason(
        "forecast-stale",
        "insufficient",
        "SR-DATA-004",
        "retrievedAt",
        ctx.freshness.ageMin,
      ),
    );

  return { time: slot.time, status: statusOf(reasons), reasons, info };
}

export function assessForecast(
  forecast: Forecast,
  input: {
    now: number;
    altitudeM: AltitudeM;
    profile: DroneProfile | null;
    daylightFilter: boolean;
  },
): Assessment {
  const start = Math.floor(input.now / 3_600_000) * 3_600_000;
  const grid = Array.from(
    { length: 73 },
    (_, index) => start + index * 3_600_000,
  );
  const byTime = new Map(forecast.hourly.map((slot) => [slot.time, slot]));
  const slots = grid.flatMap((time) => {
    const slot = byTime.get(time);
    return slot === undefined ? [] : [slot];
  });
  const missing = grid.filter((time) => !byTime.has(time));
  const profileValid =
    input.profile !== null && validateProfile(input.profile).ok;
  const profileId =
    input.profile === null || !profileValid ? null : input.profile.id;
  const limits =
    profileValid && input.profile !== null
      ? effectiveLimits(input.profile.userLimits)
      : DEFAULT_LIMITS;
  const freshness = freshnessOf(forecast.retrievedAt, input.now);
  const assessments: SlotAssessment[] = slots.map((slot) => {
    const assessment = assessSlot(slot, {
      altitudeM: input.altitudeM,
      limits,
      freshness,
    });
    if (profileValid) return assessment;
    const code = input.profile === null ? "no-profile" : "profile-invalid";
    const profileReason: Reason = {
      code,
      status: "insufficient",
      rule: input.profile === null ? "SRS-DRN-006" : "SR-DATA-006",
      field: "profile",
    };
    return {
      ...assessment,
      status:
        assessment.status === "unfavourable" ? "unfavourable" : "insufficient",
      reasons: [...assessment.reasons, profileReason],
    };
  });
  const daylight = daylightOf(
    forecast,
    assessments.map(({ time }) => time),
    input.daylightFilter,
  );
  const windows = findWindows(assessments, {
    start,
    daylightFilter: input.daylightFilter,
    unavailableSlots: daylight.unavailableSlots,
    daylightSlots: daylight.daylightSlots,
    freshness,
  });
  return {
    rulesetVersion: RULESET_VERSION,
    now: input.now,
    altitudeM: input.altitudeM,
    profileId,
    freshness,
    coverage: { complete: missing.length === 0, missing },
    slots: assessments,
    daylight: {
      filter: daylight.filter,
      unavailableSlots: daylight.unavailableSlots,
    },
    favourableWindows: windows.favourableWindows,
    pilotReviewWindows: windows.pilotReviewWindows,
    noFavourableWindow: windows.favourableWindows.length === 0,
  };
}
