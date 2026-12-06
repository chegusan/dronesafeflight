import { isValidCoordinate, type Location } from "../../domain/location/types";
import { errorResult, requestJson, type Result } from "./errors";
type Obj = Record<string, unknown>;
const isObj = (value: unknown): value is Obj =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export async function searchPlaces(
  query: string,
  deps: { fetch?: typeof fetch; timeoutMs?: number } = {},
): Promise<Result<Location[]>> {
  const name = query.trim();
  if (name.length === 0) return { ok: true, value: [] };
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=10&language=en&format=json`;
  const response = await requestJson(
    url,
    deps.fetch ?? globalThis.fetch,
    deps.timeoutMs ?? 10000,
  );
  if (!response.ok) return response;
  if (!isObj(response.value))
    return errorResult("schema", "Invalid geocoding response");
  if (!("results" in response.value)) return { ok: true, value: [] };
  if (!Array.isArray(response.value.results))
    return errorResult("schema", "Invalid geocoding results");
  const places: Location[] = [];
  for (const item of response.value.results) {
    if (
      !isObj(item) ||
      typeof item.name !== "string" ||
      typeof item.latitude !== "number" ||
      typeof item.longitude !== "number" ||
      !isValidCoordinate(item.latitude, item.longitude)
    )
      continue;
    const place: Location = {
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      source: "geocoding",
    };
    if (typeof item.country === "string") place.country = item.country;
    if (typeof item.admin1 === "string") place.admin1 = item.admin1;
    if (typeof item.timezone === "string") place.timezone = item.timezone;
    if (typeof item.elevation === "number" && Number.isFinite(item.elevation))
      place.elevationM = item.elevation;
    if (typeof item.id === "number" && Number.isFinite(item.id))
      place.providerId = item.id;
    places.push(place);
  }
  return { ok: true, value: places };
}
