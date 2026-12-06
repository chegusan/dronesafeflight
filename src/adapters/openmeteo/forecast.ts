import type { Location } from "../../domain/location/types";
import { isValidCoordinate } from "../../domain/location/types";
import type {
  CoverageProblem,
  CurrentConditions,
  DailySun,
  Forecast,
  HourlySlot,
  Reading,
  WindHeightM,
} from "../../domain/weather/types";
import { errorResult, requestJson, type Result } from "./errors";

const hourlyFields = [
  "temperature_2m",
  "relative_humidity_2m",
  "dew_point_2m",
  "apparent_temperature",
  "precipitation",
  "precipitation_probability",
  "weather_code",
  "cloud_cover",
  "visibility",
  "wind_speed_10m",
  "wind_speed_80m",
  "wind_speed_120m",
  "wind_speed_180m",
  "wind_direction_10m",
  "wind_direction_80m",
  "wind_direction_120m",
  "wind_direction_180m",
  "wind_gusts_10m",
] as const;
const currentFields = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "visibility",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
] as const;
const expectedUnits: Record<string, string> = {
  temperature_2m: "°C",
  relative_humidity_2m: "%",
  dew_point_2m: "°C",
  apparent_temperature: "°C",
  precipitation: "mm",
  precipitation_probability: "%",
  weather_code: "wmo code",
  cloud_cover: "%",
  visibility: "m",
  wind_speed_10m: "m/s",
  wind_speed_80m: "m/s",
  wind_speed_120m: "m/s",
  wind_speed_180m: "m/s",
  wind_direction_10m: "°",
  wind_direction_80m: "°",
  wind_direction_120m: "°",
  wind_direction_180m: "°",
  wind_gusts_10m: "m/s",
  time: "unixtime",
  sunrise: "unixtime",
  sunset: "unixtime",
  is_day: "",
  interval: "seconds",
};
type Obj = Record<string, unknown>;
type Envelope = Obj & {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  hourly: Obj & { time: number[] };
  hourly_units: Obj;
};
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const int = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v);
function reading(obj: Obj, key: string, index?: number): Reading {
  if (!(key in obj)) return { ok: false, reason: "absent" };
  const value =
    index === undefined
      ? obj[key]
      : Array.isArray(obj[key])
        ? obj[key][index]
        : undefined;
  if (value === null) return { ok: false, reason: "null" };
  return typeof value === "number" && Number.isFinite(value)
    ? { ok: true, value }
    : { ok: false, reason: "malformed" };
}
function validEnvelope(v: unknown): v is Envelope {
  return (
    isObj(v) &&
    typeof v.latitude === "number" &&
    Number.isFinite(v.latitude) &&
    typeof v.longitude === "number" &&
    Number.isFinite(v.longitude) &&
    typeof v.utc_offset_seconds === "number" &&
    Number.isFinite(v.utc_offset_seconds) &&
    typeof v.timezone === "string" &&
    v.timezone.length > 0 &&
    isObj(v.hourly) &&
    isObj(v.hourly_units) &&
    Array.isArray(v.hourly.time) &&
    v.hourly.time.every(int)
  );
}
function validUnits(root: Obj, dataKey: string, unitsKey: string): boolean {
  const data = root[dataKey];
  if (!isObj(data)) return true;
  const units = root[unitsKey];
  if (!isObj(units)) return false;
  return Object.keys(data).every(
    (key) => key in expectedUnits && units[key] === expectedUnits[key],
  );
}
function slot(data: Obj, index: number, time: number): HourlySlot {
  const speed = (height: WindHeightM) =>
    reading(data, `wind_speed_${height}m`, index);
  const direction = (height: WindHeightM) =>
    reading(data, `wind_direction_${height}m`, index);
  return {
    time,
    temperatureC: reading(data, "temperature_2m", index),
    apparentTemperatureC: reading(data, "apparent_temperature", index),
    relativeHumidityPct: reading(data, "relative_humidity_2m", index),
    dewPointC: reading(data, "dew_point_2m", index),
    precipitationMm: reading(data, "precipitation", index),
    precipitationProbabilityPct: reading(
      data,
      "precipitation_probability",
      index,
    ),
    weatherCode: reading(data, "weather_code", index),
    cloudCoverPct: reading(data, "cloud_cover", index),
    visibilityM: reading(data, "visibility", index),
    windSpeedMps: {
      10: speed(10),
      80: speed(80),
      120: speed(120),
      180: speed(180),
    },
    windDirectionDeg: {
      10: direction(10),
      80: direction(80),
      120: direction(120),
      180: direction(180),
    },
    windGusts10mMps: reading(data, "wind_gusts_10m", index),
  };
}
function current(value: unknown): CurrentConditions | null {
  if (!isObj(value) || !int(value.time) || !int(value.interval)) return null;
  const isDay = value.is_day === 1 ? true : value.is_day === 0 ? false : null;
  return {
    time: value.time * 1000,
    intervalS: value.interval,
    isDay,
    temperatureC: reading(value, "temperature_2m"),
    relativeHumidityPct: reading(value, "relative_humidity_2m"),
    apparentTemperatureC: reading(value, "apparent_temperature"),
    precipitationMm: reading(value, "precipitation"),
    weatherCode: reading(value, "weather_code"),
    cloudCoverPct: reading(value, "cloud_cover"),
    visibilityM: reading(value, "visibility"),
    windSpeed10mMps: reading(value, "wind_speed_10m"),
    windDirection10mDeg: reading(value, "wind_direction_10m"),
    windGusts10mMps: reading(value, "wind_gusts_10m"),
  };
}
function daily(value: unknown): DailySun[] {
  if (
    !isObj(value) ||
    !Array.isArray(value.time) ||
    !value.time.every(int) ||
    !Array.isArray(value.sunrise) ||
    !Array.isArray(value.sunset) ||
    value.sunrise.length !== value.time.length ||
    value.sunset.length !== value.time.length
  )
    return [];
  return value.time.map((date, index) => ({
    date: date * 1000,
    sunrise: epochReading(value, "sunrise", index),
    sunset: epochReading(value, "sunset", index),
  }));
}
function epochReading(data: Obj, key: string, index: number): Reading {
  const value = reading(data, key, index);
  return value.ok ? { ok: true, value: value.value * 1000 } : value;
}
export function buildForecastUrl(location: Location): string {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(location.latitude));
  url.searchParams.set("longitude", String(location.longitude));
  url.searchParams.set("hourly", hourlyFields.join(","));
  url.searchParams.set("current", currentFields.join(","));
  url.searchParams.set("daily", "sunrise,sunset");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("timeformat", "unixtime");
  url.searchParams.set("wind_speed_unit", "ms");
  url.searchParams.set("forecast_hours", "73");
  url.searchParams.set("forecast_days", "4");
  return url.toString();
}
export function parseForecast(
  json: unknown,
  ctx: { location: Location; retrievedAt: number; requestUrl: string },
): Result<Forecast> {
  if (!validEnvelope(json))
    return errorResult("schema", "Invalid forecast envelope");
  for (const [key, value] of Object.entries(json.hourly))
    if (
      key !== "time" &&
      Array.isArray(value) &&
      value.length !== json.hourly.time.length
    )
      return errorResult(
        "schema",
        "Hourly field length does not match hourly.time",
      );
  if (
    !validUnits(json, "hourly", "hourly_units") ||
    !validUnits(json, "current", "current_units") ||
    !validUnits(json, "daily", "daily_units")
  )
    return errorResult("units", "Provider units do not match requested units");
  const data = json.hourly;
  const epochs = data.time;
  const counts = new Map<number, number>();
  for (const epoch of epochs) counts.set(epoch, (counts.get(epoch) ?? 0) + 1);
  const start = Math.floor(ctx.retrievedAt / 3600000) * 3600000;
  const times = Array.from(
    { length: 73 },
    (_, index) => start + index * 3600000,
  );
  const grid = new Set(times);
  const problems: CoverageProblem[] = [];
  if (
    epochs.some((epoch, index) => {
      const previous = epochs[index - 1];
      return previous !== undefined && epoch < previous;
    })
  )
    problems.push({ kind: "unordered" });
  for (const [epoch, count] of counts)
    if (count > 1) problems.push({ kind: "duplicate", time: epoch * 1000 });
  for (const epoch of new Set(epochs))
    if (!grid.has(epoch * 1000))
      problems.push({ kind: "unexpected", time: epoch * 1000 });
  const slots = new Map<number, HourlySlot>();
  epochs.forEach((epoch, index) => {
    const ms = epoch * 1000;
    if (grid.has(ms) && counts.get(epoch) === 1)
      slots.set(ms, slot(data, index, ms));
  });
  for (const time of times)
    if (!slots.has(time)) problems.push({ kind: "missing", time });
  const hourly = [...slots.values()].sort((a, b) => a.time - b.time);
  const currentUnits = stringRecord(json.current_units);
  const dailyUnits = stringRecord(json.daily_units);
  const hourlyUnits = stringRecord(json.hourly_units);
  return {
    ok: true,
    value: {
      provider: "Open-Meteo",
      requestUrl: ctx.requestUrl,
      retrievedAt: ctx.retrievedAt,
      location: ctx.location,
      providerLatitude: json.latitude,
      providerLongitude: json.longitude,
      timezone: json.timezone,
      utcOffsetSeconds: json.utc_offset_seconds,
      units: { hourly: hourlyUnits, current: currentUnits, daily: dailyUnits },
      coverage: {
        start,
        end: times[72] ?? start,
        expectedSlots: 73,
        complete: problems.length === 0,
        problems,
      },
      current: current(json.current),
      hourly,
      daily: daily(json.daily),
    },
  };
}
function stringRecord(value: unknown): Record<string, string> {
  if (!isObj(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, item] of Object.entries(value))
    if (typeof item === "string") result[key] = item;
  return result;
}
export async function fetchForecast(
  location: Location,
  deps: { fetch?: typeof fetch; now?: () => number; timeoutMs?: number } = {},
): Promise<Result<Forecast>> {
  if (!isValidCoordinate(location.latitude, location.longitude))
    return errorResult("invalid-input", "Invalid coordinates");
  const url = buildForecastUrl(location);
  const response = await requestJson(
    url,
    deps.fetch ?? globalThis.fetch,
    deps.timeoutMs ?? 10000,
  );
  if (!response.ok) return response;
  return parseForecast(response.value, {
    location,
    retrievedAt: (deps.now ?? Date.now)(),
    requestUrl: url,
  });
}
