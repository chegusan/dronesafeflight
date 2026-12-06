import type { HourlySlot, Reading } from "../../weather/types";
export function favourableSlot(time: number): HourlySlot {
  const ok = (value: number): Reading => ({ ok: true, value });
  return {
    time,
    temperatureC: ok(15),
    apparentTemperatureC: ok(14),
    relativeHumidityPct: ok(80),
    dewPointC: ok(10),
    precipitationMm: ok(0),
    precipitationProbabilityPct: ok(0),
    weatherCode: ok(1),
    cloudCoverPct: ok(50),
    visibilityM: ok(20000),
    windSpeedMps: { 10: ok(2), 80: ok(2), 120: ok(2), 180: ok(2) },
    windDirectionDeg: { 10: ok(0), 80: ok(0), 120: ok(0), 180: ok(0) },
    windGusts10mMps: ok(3),
  };
}
export function withField(
  slot: HourlySlot,
  path: string,
  reading: Reading,
): HourlySlot {
  if (path.startsWith("windSpeedMps[")) {
    const height = path.slice("windSpeedMps[".length, -1);
    if (height === "10")
      return { ...slot, windSpeedMps: { ...slot.windSpeedMps, 10: reading } };
    if (height === "80")
      return { ...slot, windSpeedMps: { ...slot.windSpeedMps, 80: reading } };
    if (height === "120")
      return { ...slot, windSpeedMps: { ...slot.windSpeedMps, 120: reading } };
    if (height === "180")
      return { ...slot, windSpeedMps: { ...slot.windSpeedMps, 180: reading } };
  }
  if (path === "windGusts10mMps") return { ...slot, windGusts10mMps: reading };
  if (path === "temperatureC") return { ...slot, temperatureC: reading };
  if (path === "precipitationMm") return { ...slot, precipitationMm: reading };
  if (path === "precipitationProbabilityPct")
    return { ...slot, precipitationProbabilityPct: reading };
  if (path === "weatherCode") return { ...slot, weatherCode: reading };
  if (path === "visibilityM") return { ...slot, visibilityM: reading };
  return slot;
}
