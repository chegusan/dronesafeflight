import { expect, test } from "@playwright/test";
import { mockForecast, setupLocationStub } from "./helpers";
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page);
  await setupLocationStub(page);
});
test("search shows matching locations and selected forecast attribution", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText(
      "Meteorological guidance only — airspace restrictions not verified",
    ),
  ).toBeVisible();
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await expect(
    page.getByRole("button", { name: /Cork, Munster, Ireland/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(page.getByText(/51\.90, -8\.47 · Europe\/Dublin/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toHaveAttribute("href", "https://open-meteo.com/");
});
test("geolocation is requested only after pressing its button and manual search remains available", async ({
  page,
}) => {
  await page.goto("/");
  expect(await page.evaluate(() => Reflect.get(window, "geoCalls"))).toBe(0);
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByText(/permission was denied/)).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, "geoCalls"))).toBe(1);
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(page.getByText(/Selected: Cork/)).toBeVisible();
});
test("keeps hostile place names as text and contains no prohibited copy", async ({
  page,
}) => {
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    (route) =>
      route.fulfill({
        json: {
          results: [
            {
              name: "<img src=x onerror=alert(1)>",
              latitude: 51,
              longitude: -8,
            },
          ],
        },
      }),
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await expect(page.getByText("<img src=x onerror=alert(1)>")).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(
    /\b(safe|approved|cleared|authori[sz]ed|legal|waterproof)\b/i,
  );
});
test("retains previous data after refresh fails", async ({ page }) => {
  let calls = 0;
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      calls += 1;
      if (calls > 1) await route.fulfill({ status: 500 });
      else await route.continue();
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(page.getByText("Temperature")).toBeVisible();
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByText(/Refresh failed/)).toBeVisible();
  await expect(page.getByText("Temperature")).toBeVisible();
});
