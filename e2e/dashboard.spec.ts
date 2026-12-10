import { expect, firefox, test } from "@playwright/test";
import {
  forecastJson,
  forecastWithoutVisibility,
  mockForecast,
  setupLocationStub,
} from "./helpers";
test("timeline selection, hour detail, profiles, windows, limits and display units", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(
    page.locator("p", { hasText: "Select a drone profile" }).first(),
  ).toBeVisible();
  await expect(page.getByRole("list", { name: "Flight windows" })).toBeEmpty();
  await page.getByLabel("Drone profile").selectOption("dji-neo-2");
  await expect(
    page.getByRole("button", { name: "6 Dec 2026 10:00 Favourable" }),
  ).toBeVisible();
  const firstSlot = page
    .locator(".timeline-hour")
    .filter({ hasText: "Favourable" })
    .first();
  await firstSlot.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".timeline-hour[aria-pressed=true]")).toContainText(
    "Favourable",
  );
  await expect(page.getByText("Wind by height")).toBeVisible();
  await expect(
    page.getByText("180 m wind shown for information only."),
  ).toBeVisible();
  await expect(
    page.getByLabel("Assessment altitude").locator("option"),
  ).toHaveCount(3);
  await expect(
    page.getByText("Favourable window", { exact: false }).first(),
  ).toBeVisible();
  await page.getByLabel("Assessment altitude").selectOption("120");
  await expect(page.getByText("Unknown at 120 m")).toBeVisible();
  await expect(page.getByText("No favourable window identified")).toBeVisible();
  await expect(page.getByText(/Pilot review required/).first()).toBeVisible();
  await page.getByText("Settings", { exact: true }).click();
  await page.getByLabel("Sustained wind limit (km/h)").fill("50");
  await expect(page.getByText(/profile-invalid/).first()).toBeVisible();
  await expect(
    page.getByText(/must be finite, positive/).first(),
  ).toBeVisible();
  await page.getByLabel("Assessment altitude").selectOption("10");
  await page.getByLabel("Sustained wind limit (km/h)").fill("3.6");
  await expect(page.locator(".timeline-hour[aria-pressed=true]")).toContainText(
    "Unfavourable",
  );
  await page.getByLabel("Sustained wind limit (km/h)").fill("");
  await expect(page.locator(".timeline-hour[aria-pressed=true]")).toContainText(
    "Favourable",
  );
  const windowCountDaylight = await page
    .getByRole("list", { name: "Flight windows" })
    .getByRole("listitem")
    .count();
  await page.getByLabel("Daylight filter").uncheck();
  const windowCountAllHours = await page
    .getByRole("list", { name: "Flight windows" })
    .getByRole("listitem")
    .count();
  expect(windowCountAllHours).not.toBe(windowCountDaylight);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.getByLabel("Wind display").selectOption("m/s");
  const statuses = await page.locator(".timeline-hour").allInnerTexts();
  await expect(page.locator("body")).not.toContainText(
    /\b(safe|approved|cleared|authori[sz]ed|legal|waterproof|within limits)\b/i,
  );
  expect(statuses.length).toBeGreaterThan(0);
});

test("DST timeline skips the missing local hour", async ({ page }) => {
  await page.clock.setFixedTime(new Date(1806149400000));
  await mockForecast(page, "dst");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(
    page.getByRole("button", { name: /28 Mar 2027 00:00/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /28 Mar 2027 02:00/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /28 Mar 2027 01:00/ }),
  ).toHaveCount(0);
});
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page);
  await setupLocationStub(page);
});
test("map card uses Leaflet with OSM attribution and a marker", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const map = page.locator(".leaflet-container");
  await map.scrollIntoViewIfNeeded();
  await expect(map).toBeVisible();
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(1);
  await expect(map.locator(".leaflet-tile-loaded").first()).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(map.locator(".leaflet-control-attribution")).toContainText(
    "© OpenStreetMap contributors",
  );
  await expect(
    map.getByRole("link", { name: "OpenStreetMap" }),
  ).toHaveAttribute("href", "https://www.openstreetmap.org/copyright");
});

test("card deck pager and timeline arrows navigate at tablet width", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 820, height: 1180 },
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();

  const pager = page.getByRole("navigation", { name: "Dashboard cards" });
  await expect(pager.getByRole("button")).toHaveCount(3);
  await expect(
    pager.getByRole("button", { name: "Hour detail" }),
  ).toHaveAttribute("aria-current", "true");
  await pager.getByRole("button", { name: "Map" }).click();
  await expect(pager.getByRole("button", { name: "Map" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  const timeline = page.locator(".timeline");
  await expect(
    page.getByRole("button", { name: "Earlier hours" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => {
      const arrow = document
        .querySelector(".timeline-arrow-left")
        ?.getBoundingClientRect();
      const selected = document
        .querySelector('.timeline-hour[aria-pressed="true"]')
        ?.getBoundingClientRect();
      if (!arrow || !selected) return true;
      return !(
        arrow.right <= selected.left ||
        arrow.left >= selected.right ||
        arrow.bottom <= selected.top ||
        arrow.top >= selected.bottom
      );
    }),
  ).toBe(false);
  const before = await timeline.evaluate((element) => element.scrollLeft);
  await page.getByRole("button", { name: "Later hours" }).click();
  await expect
    .poll(() => timeline.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(before);
  expect(
    await timeline.evaluate(
      (element) => getComputedStyle(element).scrollbarWidth,
    ),
  ).toBe("none");
  const wheel = await timeline.evaluate((element) => {
    element.scrollLeft = 0;
    const event = new WheelEvent("wheel", {
      bubbles: true,
      cancelable: true,
      deltaY: 160,
    });
    element.dispatchEvent(event);
    return {
      prevented: event.defaultPrevented,
      scrollLeft: element.scrollLeft,
    };
  });
  expect(wheel.prevented).toBe(true);
  expect(wheel.scrollLeft).toBeGreaterThan(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(pager).toBeHidden();
  await context.close();
});

test("collapsed hour cards use horizontal labels and show 10 m wind", async ({
  page,
}) => {
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const card = page.locator(".timeline-hour").nth(1);
  await expect(card.locator(".timeline-collapsed-wind")).toHaveText("7 km/h");
  expect(
    await card
      .locator(".timeline-collapsed-time")
      .evaluate((element) => getComputedStyle(element).writingMode),
  ).toBe("horizontal-tb");
  expect(
    await card.evaluate((element) => element.getBoundingClientRect().width),
  ).toBe(80);
  await expect(card.locator(".status-mark span")).toHaveClass("sr-only");
  await card.click();
  await expect(card.locator(".status-mark span")).not.toHaveClass("sr-only");
});

test("deck cards keep headers visible while their bodies scroll", async ({
  page,
}) => {
  await mockForecast(page, "favourable");
  await page.setViewportSize({ width: 820, height: 900 });
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await page.getByLabel("Drone profile").selectOption("dji-mini-5-pro");
  const card = page.locator("#day");
  const header = card.locator(".card-panel-head");
  const body = card.locator(".card-panel-body");
  await expect(body).toBeVisible();
  expect(
    await card.evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(612);
  expect(
    await body.evaluate(
      (element) => getComputedStyle(element).overflowY === "auto",
    ),
  ).toBe(true);
  expect(
    await body.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true);
  const headerTop = await header.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  expect(
    await header.evaluate((element) => element.getBoundingClientRect().top),
  ).toBe(headerTop);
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
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(page.getByText(/51\.90, -8\.47 · Europe\/Dublin/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toHaveAttribute("href", "https://open-meteo.com/");
  await expect(page.getByRole("link", { name: "Privacy" })).toHaveAttribute(
    "href",
    "/privacy.html",
  );
  await expect(
    page.getByRole("link", { name: "Cookies & storage" }),
  ).toHaveAttribute("href", "/cookies.html");
  await expect(page.getByRole("link", { name: "Terms" })).toHaveAttribute(
    "href",
    "/terms.html",
  );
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
      else await route.fulfill({ json: forecastJson() });
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const current = page.getByRole("region", { name: "Current conditions" });
  await expect(current.getByText("Temperature")).toBeVisible();
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByText(/Refresh failed/)).toBeVisible();
  await expect(current.getByText("Temperature")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText(/retrieved .*\d{2}:\d{2}/);
  await expect(page.getByText(/Forecast age: 0 min · Recent/)).toBeVisible();
});

test("search handles empty results and then returns usable place results", async ({
  page,
}) => {
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    async (route) => {
      if (
        new URL(route.request().url()).searchParams.get("name") === "Atlantis"
      ) {
        await route.fulfill({ json: { results: [] } });
      } else {
        await route.fulfill({
          path: "src/adapters/openmeteo/__fixtures__/geocoding-cork.json",
        });
      }
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Atlantis");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await expect(page.getByText('No places found for "Atlantis"')).toBeVisible();
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await expect(
    page.getByRole("button", { name: /Cork, Munster, Ireland/ }),
  ).toBeVisible();
});

test("selected place coordinates are used for forecast requests", async ({
  page,
}) => {
  const request = page.waitForRequest(
    (entry) =>
      entry.url().startsWith("https://api.open-meteo.com/v1/forecast?") &&
      new URL(entry.url()).searchParams.get("latitude") === "51.89797" &&
      new URL(entry.url()).searchParams.get("longitude") === "-8.47061",
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await request;
  await expect(
    page.getByText(/Selected: Cork, Munster, Ireland/),
  ).toBeVisible();
  await expect(page.getByText(/Europe\/Dublin/)).toBeVisible();
});

test("DSF-TC-DAT-001 preferences persist without forecast data or history", async ({
  page,
}) => {
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await page.getByLabel("Drone profile").selectOption("dji-mini-5-pro");
  await page.getByLabel("Wind display").selectOption("m/s");
  await page.getByLabel("Daylight filter").uncheck();
  await page.reload();
  await expect(
    page.getByText(/Selected: Cork, Munster, Ireland/),
  ).toBeVisible();
  await expect(page.getByLabel("Drone profile")).toHaveValue("dji-mini-5-pro");
  await expect(page.getByLabel("Wind display")).toHaveValue("m/s");
  await expect(page.getByLabel("Daylight filter")).not.toBeChecked();
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("dsf.preferences.v1") ?? "{}"),
  );
  expect(Object.keys(stored).sort()).toEqual([
    "daylight",
    "lastLocation",
    "profileId",
    "unit",
  ]);
  expect(JSON.stringify(stored)).not.toMatch(
    /forecast|history|retrievedAt|userLimits/i,
  );
});

test("DSF-TC-CACHE-001 offline refresh retains provenance and offline reload has no weather", async ({
  page,
  context,
}) => {
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(
    page.getByRole("region", { name: "Current conditions" }),
  ).toBeVisible();
  const priorFooter = await page.locator("footer").innerText();
  await page.route("https://api.open-meteo.com/v1/forecast**", (route) =>
    route.abort("internetdisconnected"),
  );
  await context.setOffline(true);
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByText(/Refresh failed:/)).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Current conditions" }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText(priorFooter);
  await expect(page.getByText(/Forecast age: 0 min · Recent/)).toBeVisible();
  await context.setOffline(false);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => false,
    });
  });
  await page.reload();
  await expect(page.getByText("Offline — no forecast available")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Current conditions" }),
  ).toHaveCount(0);
  await expect(page.locator(".weather-grid strong")).toHaveCount(0);
});

test("current weather values show units and missing visibility as Unavailable", async ({
  page,
}) => {
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      await route.fulfill({ json: forecastWithoutVisibility() });
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const weather = page
    .getByRole("region", { name: "Current conditions" })
    .locator(".weather-grid");
  await expect(weather.getByText("Temperature")).toBeVisible();
  await expect(weather.getByText(/-?\d+(?:\.\d+)? °C/)).toBeVisible();
  await expect(weather.getByText("Wind", { exact: true })).toBeVisible();
  await expect(weather.getByText(/\d+\.\d m\/s \(\d+ km\/h\)/)).toBeVisible();
  await expect(weather.getByText("Visibility", { exact: true })).toBeVisible();
  await expect(weather.getByText("Unavailable", { exact: true })).toBeVisible();
  await expect(
    weather.getByText("Precipitation", { exact: true }),
  ).toBeVisible();
  await expect(weather.getByText(/\d+(?:\.\d+)? mm/)).toBeVisible();
});

test("attribution shows retrieval time and age", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toHaveAttribute("href", "https://open-meteo.com/");
  await expect(page.locator("footer")).toContainText(/retrieved .*\d{2}:\d{2}/);
  await expect(page.getByText(/Forecast age: 0 min · Recent/)).toBeVisible();
});

test("shows incomplete coverage when an hourly slot is missing", async ({
  page,
}) => {
  const incomplete = forecastJson();
  const hourly = incomplete.hourly as Record<string, unknown>;
  for (const [key, values] of Object.entries(hourly)) {
    if (Array.isArray(values)) values.splice(12, 1);
    else throw new Error(`Hourly fixture field ${key} is not an array`);
  }
  await page.route("https://api.open-meteo.com/v1/forecast**", (route) =>
    route.fulfill({ json: incomplete }),
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(
    page.getByText(/Forecast incomplete: 1 hours missing/),
  ).toBeVisible();
});

test("refresh makes a second request and retains the successful forecast on HTTP failure", async ({
  page,
}) => {
  let calls = 0;
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      calls += 1;
      if (calls === 1) await route.fulfill({ json: forecastJson() });
      else await route.fulfill({ status: 500 });
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const current = page.getByRole("region", { name: "Current conditions" });
  await expect(current.getByText("Temperature")).toBeVisible();
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect.poll(() => calls).toBe(2);
  await expect(page.getByText(/Refresh failed/)).toBeVisible();
  await expect(current.getByText("Temperature")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText(/retrieved .*\d{2}:\d{2}/);
  await expect(page.getByText(/Forecast age: 0 min · Recent/)).toBeVisible();
});

test("dashboard has no account sign-up or login prompts", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/\b(sign[ -]?up|log[ -]?in|create account)\b/i);
  expect(body).not.toMatch(
    /\b(safe|approved|cleared|authori[sz]ed|legal|waterproof)\b/i,
  );
});

const forecastErrors = [
  {
    name: "HTTP error",
    expected: /weather service returned an HTTP error/i,
    respond: (route: import("@playwright/test").Route) =>
      route.fulfill({ status: 500 }),
  },
  {
    name: "network error",
    expected: /network or browser blocked the request/i,
    respond: (route: import("@playwright/test").Route) => route.abort(),
  },
  {
    name: "schema error",
    expected: /unexpected format/i,
    respond: (route: import("@playwright/test").Route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "{invalid json",
      }),
  },
  {
    name: "provider error",
    expected: /weather service reported an error/i,
    respond: (route: import("@playwright/test").Route) =>
      route.fulfill({
        status: 400,
        json: { error: true, reason: "fixture provider error" },
      }),
  },
] as const;
for (const scenario of forecastErrors) {
  test(`forecast ${scenario.name} message leaves location search usable`, async ({
    page,
  }) => {
    await page.route(
      "https://api.open-meteo.com/v1/forecast**",
      scenario.respond,
    );
    await page.goto("/");
    await page.getByLabel("Search for a place").fill("Cork");
    await page.getByRole("button", { name: "Search for a place" }).click();
    await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
    await expect(page.getByText(scenario.expected)).toBeVisible();
    await page.getByLabel("Search for a place").fill("Cork");
    await page.getByRole("button", { name: "Search for a place" }).click();
    await expect(
      page.getByRole("button", { name: /Cork, Munster, Ireland/ }),
    ).toBeVisible();
  });
}

test("forecast timeout message leaves location search usable", async ({
  page,
}) => {
  test.setTimeout(20_000);
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    () => new Promise<void>(() => {}),
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect(page.getByText(/request timed out/i)).toBeVisible({
    timeout: 15_000,
  });
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await expect(
    page.getByRole("button", { name: /Cork, Munster, Ireland/ }),
  ).toBeVisible();
});

test("does not show the previous place forecast after a new place request fails", async ({
  page,
}) => {
  let forecastRequests = 0;
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      forecastRequests += 1;
      if (forecastRequests === 1) {
        await route.fulfill({ json: forecastJson() });
      } else {
        await route.fulfill({ status: 500 });
      }
    },
  );
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    async (route) => {
      const query = new URL(route.request().url()).searchParams.get("name");
      await route.fulfill({
        json:
          query === "Georgia"
            ? {
                results: [
                  {
                    name: "Cork",
                    admin1: "Georgia",
                    country: "United States",
                    latitude: 33.21679,
                    longitude: -83.86324,
                  },
                ],
              }
            : {
                results: [
                  {
                    name: "Cork",
                    admin1: "Munster",
                    country: "Ireland",
                    latitude: 51.89797,
                    longitude: -8.47061,
                  },
                ],
              },
      });
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Ireland");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const current = page.getByRole("region", { name: "Current conditions" });
  await expect(current.getByText("0.0 °C", { exact: true })).toBeVisible();
  await page.getByLabel("Search for a place").fill("Georgia");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page
    .getByRole("button", { name: /Cork, Georgia, United States/ })
    .click();
  await expect(
    page.getByText("The weather service returned an HTTP error.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(current.getByText("0.0 °C", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/Selected: Cork, Munster, Ireland/),
  ).toBeVisible();
  await expect(
    page.getByText(/Selected: Cork, Georgia, United States/),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Weather data by Open-Meteo.com" }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText(/retrieved .*\d{2}:\d{2}/);
  await expect(page.getByText(/Forecast age: 0 min · Recent/)).toBeVisible();
});

test("ignores a slow earlier forecast after a newer place succeeds", async ({
  page,
}) => {
  let releaseEarlier: (() => void) | undefined;
  let requestCount = 0;
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      requestCount += 1;
      if (requestCount === 1) {
        await new Promise<void>((resolve) => {
          releaseEarlier = resolve;
        });
        await route.fulfill({ json: forecastJson() });
      } else {
        const newer = forecastJson("favourable");
        const current = newer.current as Record<string, unknown>;
        current.temperature_2m = 15;
        await route.fulfill({ json: newer });
      }
    },
  );
  await page.route(
    "https://geocoding-api.open-meteo.com/v1/search**",
    async (route) => {
      const query = new URL(route.request().url()).searchParams.get("name");
      await route.fulfill({
        json: {
          results: [
            query === "Ireland"
              ? {
                  name: "Cork",
                  admin1: "Munster",
                  country: "Ireland",
                  latitude: 51.89797,
                  longitude: -8.47061,
                }
              : {
                  name: "Cork",
                  admin1: "Georgia",
                  country: "United States",
                  latitude: 33.21679,
                  longitude: -83.86324,
                },
          ],
        },
      });
    },
  );
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Ireland");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await expect.poll(() => requestCount).toBe(1);
  await page.getByLabel("Search for a place").fill("Georgia");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page
    .getByRole("button", { name: /Cork, Georgia, United States/ })
    .click();
  await expect.poll(() => requestCount).toBe(2);
  await expect(
    page.getByText(/Selected: Cork, Georgia, United States/),
  ).toBeVisible();
  const current = page.getByRole("region", { name: "Current conditions" });
  await expect(current.getByText("15.0 °C", { exact: true })).toBeVisible();
  releaseEarlier?.();
  await expect(page.getByText(/Selected: Cork, Munster, Ireland/)).toHaveCount(
    0,
  );
  await expect(current.getByText("15.0 °C", { exact: true })).toBeVisible();
});

test("geolocation success selects the returned coordinates as the place", async ({
  page,
}) => {
  await setupLocationStub(page, "success");
  let requestUrl = "";
  await page.route(
    "https://api.open-meteo.com/v1/forecast**",
    async (route) => {
      requestUrl = route.request().url();
      await route.fulfill({ json: forecastJson() });
    },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByText(/Selected: 51\.50, -0\.12/)).toBeVisible();
  await expect.poll(() => requestUrl).not.toBe("");
  const request = new URL(requestUrl);
  expect(request.searchParams.get("latitude")).toBe("51.5");
  expect(request.searchParams.get("longitude")).toBe("-0.12");
  await expect
    .poll(() =>
      page.evaluate(() => {
        const stored = JSON.parse(
          localStorage.getItem("dsf.preferences.v1") ?? "{}",
        );
        return stored.lastLocation;
      }),
    )
    .toMatchObject({ latitude: 51.5, longitude: -0.12 });
  await expect(
    page
      .getByRole("region", { name: "Current conditions" })
      .getByText("0.0 °C", { exact: true }),
  ).toBeVisible();
});

test("mobile 390px layout has no horizontal overflow and supports touch tap", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).tap();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).tap();
  await page.getByLabel("Drone profile").selectOption("dji-neo-2");
  const second = page.locator(".timeline-hour").nth(1);
  await second.tap();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await context.close();
});

test("DSF-TC-WEA-002 hour detail shows sunrise and sunset in local time, Unavailable when missing", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  const detail = page.locator(".hour-detail");
  await expect(
    detail.locator(".metric-tile", { hasText: "Sunrise" }),
  ).toContainText("08:24");
  await expect(
    detail.locator(".metric-tile", { hasText: "Sunset" }),
  ).toContainText("16:24");

  const body = forecastJson("favourable") as {
    daily: { sunset: (number | null)[] };
  };
  body.daily.sunset = body.daily.sunset.map(() => null);
  await page.route("https://api.open-meteo.com/v1/forecast**", (route) =>
    route.fulfill({ json: body }),
  );
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(
    detail.locator(".metric-tile", { hasText: "Sunset" }),
  ).toContainText("Unavailable");
  await expect(
    detail.locator(".metric-tile", { hasText: "Sunrise" }),
  ).toContainText("08:24");
});

test("DSF-TC-FCT-004, DSF-TC-PROFILE-001 and DSF-TC-DATA-002 limitation copy, sourced facts and unit-invariant statuses", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(1796483869000));
  await mockForecast(page, "favourable");
  await page.goto("/");
  await page.getByLabel("Search for a place").fill("Cork");
  await page.getByRole("button", { name: "Search for a place" }).click();
  await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
  await page.getByLabel("Drone profile").selectOption("dji-mini-5-pro");
  await expect(page.locator("body")).toContainText(
    "does not guarantee continuous suitable conditions",
  );
  await expect(page.locator("body")).toContainText(
    "Forecasts are estimates and may differ",
  );
  await page.locator("summary", { hasText: "Settings" }).click();
  await expect(
    page.getByText("Manufacturer facts (reference only)"),
  ).toBeVisible();
  const sources = page.getByRole("link", { name: "Manufacturer source" });
  expect(await sources.count()).toBeGreaterThan(0);
  for (const href of await sources.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href") ?? ""),
  ))
    expect(href).toMatch(/^https:\/\//);
  const labels = () =>
    page
      .locator(".timeline-hour")
      .evaluateAll((hours) =>
        hours.map((hour) => hour.getAttribute("aria-label")),
      );
  const before = await labels();
  await page.getByLabel("Wind display").selectOption("m/s");
  expect(await labels()).toEqual(before);
  await page.getByLabel("Wind display").selectOption("km/h");
  expect(await labels()).toEqual(before);
});

test("deck: Flight windows pager, header link and card click centre the card (tablet and phone, Chromium and Firefox)", async ({
  browser,
  baseURL,
}) => {
  // Firefox computes the deck scroll extent differently; the bug only showed there.
  test.setTimeout(90_000); // four browser/viewport runs in one test
  const ff = await firefox.launch().catch(() => null);
  test.info().annotations.push({
    type: "firefox",
    description: ff ? "ran" : "not installed (npx playwright install firefox)",
  });
  for (const [engine, width, height, hasTouch] of [
    [browser, 1100, 800, false],
    [browser, 390, 844, true],
    ...(ff
      ? ([
          [ff, 900, 900, false],
          [ff, 1100, 800, false],
        ] as const)
      : []),
  ] as const) {
    const context = await engine.newContext({
      viewport: { width, height },
      hasTouch,
      baseURL,
    });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(1796483869000));
    await mockForecast(page, "favourable");
    await page.goto("/");
    await page.getByLabel("Search for a place").fill("Cork");
    await page.getByRole("button", { name: "Search for a place" }).click();
    await page.getByRole("button", { name: /Cork, Munster, Ireland/ }).click();
    const pager = page.getByRole("navigation", { name: "Dashboard cards" });
    const current = (name: string) =>
      expect(pager.getByRole("button", { name })).toHaveAttribute(
        "aria-current",
        "true",
      );
    const centred = (id: string) =>
      expect
        .poll(() =>
          page.evaluate((cardId) => {
            const deck = document.querySelector(".card-deck")!;
            const card = document.getElementById(cardId)!;
            const d = deck.getBoundingClientRect();
            const c = card.getBoundingClientRect();
            return Math.abs(c.left + c.width / 2 - (d.left + d.width / 2));
          }, id),
        )
        .toBeLessThan(24);

    await pager.getByRole("button", { name: "Flight windows" }).click();
    await current("Flight windows");
    await centred("windows");

    await pager.getByRole("button", { name: "Hour detail" }).click();
    await centred("day");
    await page.locator('a[href="#windows"]').first().click();
    await current("Flight windows");
    await centred("windows");

    // Settled, then mid-animation (user taps while the deck is still moving).
    for (const settle of [true, false]) {
      await pager.getByRole("button", { name: "Hour detail" }).click();
      if (!settle) {
        await page.waitForTimeout(250);
        // Click where the card is *now* (a real tap), in one synchronous step.
        await page.evaluate(() => {
          const r = document.getElementById("windows")!.getBoundingClientRect();
          const x = Math.min(r.left + 12, window.innerWidth - 4);
          const y = r.top + r.height / 2;
          document
            .elementFromPoint(x, y)!
            .dispatchEvent(
              new MouseEvent("click", {
                bubbles: true,
                clientX: x,
                clientY: y,
              }),
            );
        });
        await current("Flight windows");
        await centred("windows");
        continue;
      }
      await centred("day");
      const deck = await page.locator(".card-deck").boundingBox();
      const win = await page.locator("#windows").boundingBox();
      const x = Math.min(win!.x + 12, deck!.x + deck!.width - 4);
      const y = win!.y + win!.height / 2;
      if (hasTouch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
      await current("Flight windows");
      await centred("windows");
    }
    await context.close();
  }
  await ff?.close();
});
