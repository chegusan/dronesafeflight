import type { Page } from "@playwright/test";
export type ForecastVariant = "default" | "dst" | "favourable";
export async function mockForecast(
  page: Page,
  variant: ForecastVariant = "default",
) {
  const fixture =
    variant === "dst" ? "forecast-dst.json" : "forecast-cork.json";
  await page.route("https://api.open-meteo.com/v1/forecast**", (route) =>
    route.fulfill({ path: `src/adapters/openmeteo/__fixtures__/${fixture}` }),
  );
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    (route) =>
      route.fulfill({
        path: "src/adapters/openmeteo/__fixtures__/geocoding-cork.json",
      }),
  );
}
export async function setupLocationStub(page: Page) {
  await page.addInitScript(() => {
    let calls = 0;
    Object.defineProperty(window, "geoCalls", { value: 0, writable: true });
    Object.defineProperty(navigator.geolocation, "getCurrentPosition", {
      value: (_success: PositionCallback, error?: PositionErrorCallback) => {
        calls += 1;
        Reflect.set(window, "geoCalls", calls);
        error?.(
          Object.assign(new Error("denied"), {
            code: 1 as const,
            PERMISSION_DENIED: 1 as const,
            POSITION_UNAVAILABLE: 2 as const,
            TIMEOUT: 3 as const,
          }),
        );
      },
    });
  });
}
