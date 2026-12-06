import type { HourlySlot, Reading } from "../weather/types";
import type {
  AltitudeM,
  EffectiveLimits,
  Freshness,
  Reason,
  SlotAssessment,
  Status,
} from "./types";
import { PRECEDENCE } from "./types";

const minuteMs = 60_000;
const hourMs = 3_600_000;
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
  classify: (value: number) => { status: Status; limit?: number } | null,
  reasons: Reason[],
  missingStatus: Status = "insufficient",
): number | undefined {
  if (!reading.ok) {
    if (missingStatus === "insufficient")
      reasons.push(
        reason("missing-critical", "insufficient", "SR-DATA-001", field),
      );
    return undefined;
  }
  const result = classify(reading.value);
  if (result !== null && result.status !== "favourable")
    reasons.push(
      reason(code, result.status, rule, field, reading.value, result.limit),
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
        ? { status: "insufficient", limit: 0 }
        : value > 0
          ? { status: "unfavourable", limit: 0 }
          : null,
    reasons,
  );
  if (slot.precipitationMm.ok && slot.precipitationMm.value < 0) {
    const last = reasons[reasons.length - 1];
    if (last?.code === "precipitation") {
      reasons.pop();
      reasons.push(
        reason(
          "missing-critical",
          "insufficient",
          "SR-DATA-001",
          "precipitationMm",
          slot.precipitationMm.value,
          0,
        ),
      );
    }
  }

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
    "favourable",
  );
  if (!slot.precipitationProbabilityPct.ok)
    info.push({
      code: "unavailable-optional",
      field: "precipitationProbabilityPct",
    });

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
    "favourable",
  );
  if (!slot.visibilityM.ok)
    info.push({ code: "unavailable-optional", field: "visibilityM" });

  checkReading(
    slot.weatherCode,
    "weatherCode",
    "thunderstorm",
    "SR-STORM-002",
    (value) => {
      if (value === 95 || value === 96 || value === 99)
        return { status: "unfavourable", limit: value };
      if (!Number.isInteger(value) || !wmoCodes.has(value))
        return { status: "insufficient", limit: value };
      return null;
    },
    reasons,
  );
  if (
    slot.weatherCode.ok &&
    !(
      slot.weatherCode.value === 95 ||
      slot.weatherCode.value === 96 ||
      slot.weatherCode.value === 99
    ) &&
    (!Number.isInteger(slot.weatherCode.value) ||
      !wmoCodes.has(slot.weatherCode.value))
  ) {
    const last = reasons[reasons.length - 1];
    if (last?.code === "thunderstorm") {
      reasons.pop();
      reasons.push(
        reason(
          "weather-code-unknown",
          "insufficient",
          "SR-STORM-002",
          "weatherCode",
          slot.weatherCode.value,
        ),
      );
    }
  }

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

export function slotDurationMs(): number {
  return hourMs;
}
