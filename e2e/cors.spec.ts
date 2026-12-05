import { expect, test } from "@playwright/test";

const hourly =
  "temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,precipitation_probability,weather_code,cloud_cover,visibility,wind_speed_10m,wind_speed_80m,wind_speed_120m,wind_speed_180m,wind_direction_10m,wind_direction_80m,wind_direction_120m,wind_direction_180m,wind_gusts_10m";
const current =
  "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m";
const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=51.8985&longitude=-8.4756&hourly=${hourly}&current=${current}&daily=sunrise,sunset&timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_hours=73&forecast_days=4`;
const geocodingUrl =
  "https://geocoding-api.open-meteo.com/v1/search?name=Cork&count=10&language=en&format=json";

test("Open-Meteo forecast and geocoding are accessible from the browser origin", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "DroneSafeFlight" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Meteorological guidance only — airspace restrictions not verified",
    ),
  ).toBeVisible();

  const observed = await page.evaluate(
    async ({ forecastUrl, geocodingUrl }) => {
      const [forecastResponse, geocodingResponse] = await Promise.all([
        fetch(forecastUrl),
        fetch(geocodingUrl),
      ]);
      const [forecast, geocoding] = await Promise.all([
        forecastResponse.json(),
        geocodingResponse.json(),
      ]);

      return {
        forecastStatus: forecastResponse.status,
        geocodingStatus: geocodingResponse.status,
        hourlyCount: forecast.hourly.time.length,
        windSpeedUnit: forecast.hourly_units.wind_speed_10m,
        currentVisibility: forecast.current.visibility,
        firstPlace: geocoding.results[0],
      };
    },
    { forecastUrl, geocodingUrl },
  );

  console.log(
    JSON.stringify({
      browserVersion: browser.version(),
      forecastUrl,
      geocodingUrl,
      observed,
    }),
  );
  expect(observed.forecastStatus).toBe(200);
  expect(observed.geocodingStatus).toBe(200);
  expect(observed.hourlyCount).toBe(73);
  expect(observed.windSpeedUnit).toBe("m/s");
  expect(typeof observed.currentVisibility).toBe("number");
  expect(observed.firstPlace).toEqual(
    expect.objectContaining({
      name: expect.any(String),
      latitude: expect.any(Number),
      longitude: expect.any(Number),
      timezone: expect.any(String),
      country: expect.any(String),
      admin1: expect.any(String),
    }),
  );
});
