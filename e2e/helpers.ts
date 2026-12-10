import type { Page } from "@playwright/test";
import corkFixture from "../src/adapters/openmeteo/__fixtures__/forecast-cork.json" with { type: "json" };
import dstFixture from "../src/adapters/openmeteo/__fixtures__/forecast-dst.json" with { type: "json" };
import geocodingFixture from "../src/adapters/openmeteo/__fixtures__/geocoding-cork.json" with { type: "json" };
type JsonObject = Record<string, unknown>;
export type ForecastVariant = "default" | "dst" | "favourable";
function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function forecastJson(variant: ForecastVariant = "default"): JsonObject {
  const source: unknown = variant === "dst" ? dstFixture : corkFixture;
  if (!isObject(source)) throw new Error("Forecast fixture must be an object");
  const body: JsonObject = structuredClone(source);
  if (variant !== "favourable") return body;
  const hourlyValue = body.hourly;
  if (!isObject(hourlyValue)) throw new Error("Fixture hourly data is missing");
  for (const [key, value] of Object.entries(hourlyValue)) {
    if (!Array.isArray(value) || key === "time") continue;
    const favourableValues = value.map(() =>
      key.includes("temperature")
        ? 15
        : key.includes("visibility")
          ? 20000
          : key.includes("wind_speed")
            ? 2
            : key.includes("wind_gusts")
              ? 3
              : key.includes("weather_code")
                ? 1
                : 0,
    );
    Reflect.set(hourlyValue, key, favourableValues);
  }
  return body;
}
export function forecastWithoutVisibility(): JsonObject {
  const body = forecastJson("default");
  const current = body.current;
  if (!isObject(current)) throw new Error("Fixture current data is missing");
  Reflect.deleteProperty(current, "visibility");
  return body;
}
export async function mockForecast(
  page: Page,
  variant: ForecastVariant = "default",
) {
  const body = forecastJson(variant);
  await page.route("https://api.open-meteo.com/v1/forecast**", (route) =>
    route.fulfill({ json: body }),
  );
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    (route) => route.fulfill({ json: geocodingFixture }),
  );
}
export async function setupLocationStub(
  page: Page,
  outcome: "denied" | "success" = "denied",
) {
  await page.addInitScript((stubOutcome) => {
    let calls = 0;
    Object.defineProperty(window, "geoCalls", {
      value: 0,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(navigator.geolocation, "getCurrentPosition", {
      configurable: true,
      value: (_success: PositionCallback, error?: PositionErrorCallback) => {
        calls += 1;
        Reflect.set(window, "geoCalls", calls);
        if (stubOutcome === "success") {
          const position: GeolocationPosition = {
            coords: {
              latitude: 51.50451,
              longitude: -0.12345,
              accuracy: 10,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: () => ({}),
            },
            timestamp: Date.now(),
            toJSON: () => ({}),
          };
          _success(position);
          return;
        }
        error?.({
          code: 1,
          message: "denied",
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        });
      },
    });
  }, outcome);
}
