import { describe, expect, it, vi } from "vitest";
import { buildForecastUrl, fetchForecast, parseForecast } from "./forecast";
import type { Location } from "../../domain/location/types";
import fixture from "./__fixtures__/forecast-cork.json";
import dstFixture from "./__fixtures__/forecast-dst.json";
import kolkataFixture from "./__fixtures__/forecast-kolkata-grid.json";

const cork: Location = {
  name: "Cork",
  latitude: 51.9,
  longitude: -8.48,
  country: "Ireland",
  admin1: "Munster",
  timezone: "Europe/Dublin",
  source: "geocoding",
};
const parse = (json: unknown = fixture) =>
  parseForecast(json, {
    location: cork,
    retrievedAt: 1796483869000,
    requestUrl: "fixture://forecast",
  });
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new Error("Expected object");
  return value;
}
function array(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("Expected array");
  return value;
}
const variant = (edit: (copy: Record<string, unknown>) => void) => {
  const copy = JSON.parse(JSON.stringify(fixture));
  if (!isRecord(copy)) throw new Error("Invalid fixture");
  edit(copy);
  return copy;
};
const hourly = (copy: Record<string, unknown>) => object(copy.hourly);
const values = (copy: Record<string, unknown>, key: string) =>
  array(hourly(copy)[key]);

describe("Open-Meteo forecast adapter", () => {
  it("DSF-TC-DATA-001 preserves provenance, provider metadata, units, and fixture coverage", () => {
    const result = parse();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toMatchObject({
      provider: "Open-Meteo",
      requestUrl: "fixture://forecast",
      retrievedAt: 1796483869000,
      location: cork,
      providerLatitude: 51.9,
      providerLongitude: -8.48,
      timezone: "Europe/Dublin",
      utcOffsetSeconds: 0,
      units: {
        hourly: fixture.hourly_units,
        current: fixture.current_units,
        daily: fixture.daily_units,
      },
      coverage: {
        start: 1796482800000,
        end: 1796742000000,
        expectedSlots: 73,
        complete: true,
        problems: [],
      },
    });
  });
  it("DSF-TC-DATA-001 maps every hourly/current field, unix daily times, is_day variants, and empty daily", () => {
    const result = parse();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const slot = result.value.hourly[0];
    const expectedHourly = [
      "temperatureC",
      "relativeHumidityPct",
      "dewPointC",
      "apparentTemperatureC",
      "precipitationMm",
      "precipitationProbabilityPct",
      "weatherCode",
      "cloudCoverPct",
      "visibilityM",
      "windSpeedMps.10",
      "windSpeedMps.80",
      "windSpeedMps.120",
      "windSpeedMps.180",
      "windDirectionDeg.10",
      "windDirectionDeg.80",
      "windDirectionDeg.120",
      "windDirectionDeg.180",
      "windGusts10mMps",
    ];
    expect(slot).toBeDefined();
    expect(
      expectedHourly.map((path) =>
        path.split(".").reduce((v: unknown, key) => object(v)[key], slot),
      ),
    ).toEqual(expectedHourly.map(() => ({ ok: true, value: 0 })));
    expect(result.value.current).toMatchObject({
      time: 1796483700000,
      intervalS: 900,
      isDay: true,
      temperatureC: { ok: true, value: 0 },
      relativeHumidityPct: { ok: true, value: 0 },
      apparentTemperatureC: { ok: true, value: 0 },
      precipitationMm: { ok: true, value: 0 },
      weatherCode: { ok: true, value: 0 },
      cloudCoverPct: { ok: true, value: 0 },
      visibilityM: { ok: true, value: 0 },
      windSpeed10mMps: { ok: true, value: 0 },
      windDirection10mDeg: { ok: true, value: 0 },
      windGusts10mMps: { ok: true, value: 0 },
    });
    expect(result.value.daily[0]?.sunrise).toEqual({
      ok: true,
      value: 1796459068000,
    });
    for (const [providerValue, expected] of [
      [0, false],
      [undefined, null],
      [null, null],
      [2, null],
      ["1", null],
    ] as const) {
      const next = variant(() => {});
      if (providerValue === undefined) delete object(next.current).is_day;
      else object(next.current).is_day = providerValue;
      const parsed = parse(next);
      expect(parsed.ok && parsed.value.current?.isDay).toBe(expected);
    }
    const emptyDaily = variant((copy) => {
      object(copy.daily).time = [];
      object(copy.daily).sunrise = [];
      object(copy.daily).sunset = [];
    });
    const empty = parse(emptyDaily);
    expect(empty.ok && empty.value.daily).toEqual([]);
  });
  it("DSF-TC-DATA-002 requests canonical units and rejects bad or missing units only for present fields", () => {
    const url = new URL(buildForecastUrl(cork));
    expect(url.searchParams.get("wind_speed_unit")).toBe("ms");
    expect(url.searchParams.get("timeformat")).toBe("unixtime");
    expect(url.searchParams.get("forecast_hours")).toBe("73");
    expect(url.searchParams.get("timezone")).toBe("auto");
    const wrong = variant((copy) => {
      object(copy.hourly_units).wind_speed_80m = "km/h";
    });
    expect(parse(wrong)).toMatchObject({ ok: false, error: { kind: "units" } });
    const missingUnit = variant((copy) => {
      delete object(copy.hourly_units).temperature_2m;
    });
    expect(parse(missingUnit)).toMatchObject({
      ok: false,
      error: { kind: "units" },
    });
    const absentField = variant((copy) => {
      delete object(copy.hourly).dew_point_2m;
      delete object(copy.hourly_units).dew_point_2m;
    });
    expect(parse(absentField).ok).toBe(true);
  });
  it("DSF-TC-DATA-003 builds strict 73-slot coverage and handles duplicate, unordered, missing, off-grid, malformed, Kolkata, and DST epochs", () => {
    const result = parse();
    expect(result.ok && result.value.coverage.complete).toBe(true);
    expect(result.ok && result.value.hourly).toHaveLength(73);
    if (result.ok)
      expect(result.value.hourly.map((slot) => slot.time)).toEqual(
        [...result.value.hourly.map((slot) => slot.time)].sort((a, b) => a - b),
      );
    const duplicate = variant((copy) => {
      values(copy, "time")[5] = values(copy, "time")[4];
    });
    const dupResult = parse(duplicate);
    expect(dupResult.ok && dupResult.value.coverage.problems).toContainEqual({
      kind: "duplicate",
      time: 1796497200000,
    });
    expect(
      dupResult.ok &&
        dupResult.value.hourly.some((slot) => slot.time === 1796497200000),
    ).toBe(false);
    expect(dupResult.ok && dupResult.value.coverage.problems).toContainEqual({
      kind: "missing",
      time: 1796497200000,
    });
    expect(dupResult.ok && dupResult.value.coverage.problems).toContainEqual({
      kind: "missing",
      time: 1796500800000,
    });
    const swapped = variant((copy) => {
      const times = values(copy, "time");
      [times[4], times[5]] = [times[5], times[4]];
    });
    const swapResult = parse(swapped);
    expect(swapResult.ok && swapResult.value.coverage.problems).toEqual([
      { kind: "unordered" },
    ]);
    expect(
      swapResult.ok && swapResult.value.hourly.map((slot) => slot.time),
    ).toEqual([...Array(73)].map((_, i) => (1796482800 + i * 3600) * 1000));
    const missing = variant((copy) => {
      for (const key of Object.keys(hourly(copy)))
        if (key !== "time")
          object(copy.hourly)[key] = values(copy, key).filter(
            (_, i) => i !== 4,
          );
      object(copy.hourly).time = values(copy, "time").filter((_, i) => i !== 4);
    });
    expect(parse(missing).ok).toBe(true);
    const lengthMismatch = variant((copy) => {
      values(copy, "temperature_2m").pop();
    });
    expect(parse(lengthMismatch)).toMatchObject({
      ok: false,
      error: { kind: "schema" },
    });
    const offGrid = variant((copy) => {
      const times = values(copy, "time");
      const epoch = times[4];
      if (typeof epoch === "number") times[4] = epoch + 1800;
    });
    expect(parse(offGrid).ok).toBe(true);
    const off = parse(offGrid);
    expect(off.ok && off.value.coverage.problems).toContainEqual({
      kind: "unexpected",
      time: 1796499000000,
    });
    expect(off.ok && off.value.coverage.problems).toContainEqual({
      kind: "missing",
      time: 1796497200000,
    });
    const nonInteger = variant((copy) => {
      values(copy, "time")[0] = 1.5;
    });
    expect(parse(nonInteger)).toMatchObject({
      ok: false,
      error: { kind: "schema" },
    });
    const kolkata = parseForecast(kolkataFixture, {
      location: cork,
      retrievedAt: 1796483869000,
      requestUrl: "fixture://kolkata",
    });
    expect(
      kolkata.ok &&
        kolkata.value.coverage.problems.filter((p) => p.kind === "unexpected"),
    ).toHaveLength(73);
    expect(
      kolkata.ok &&
        kolkata.value.coverage.problems.filter((p) => p.kind === "missing"),
    ).toHaveLength(73);
    const dst = parseForecast(dstFixture, {
      location: cork,
      retrievedAt: 1806149400000,
      requestUrl: "fixture://dst",
    });
    expect(dst.ok && dst.value.coverage.complete).toBe(true);
    expect(dst.ok && dst.value.hourly).toHaveLength(73);
    expect(
      dst.ok &&
        dst.value.hourly.every(
          (slot, i, slots) =>
            i === 0 || slot.time - (slots[i - 1]?.time ?? 0) === 3600000,
        ),
    ).toBe(true);
  });
  it("DSF-TC-DATA-004 preserves zero/null/absent/malformed readings and lenient current/daily blocks", () => {
    for (const key of ["wind_speed_120m", "wind_gusts_10m", "precipitation"]) {
      const zero = variant((copy) => {
        values(copy, key).fill(0);
      });
      const parsedZero = parse(zero);
      if (!parsedZero.ok) throw new Error("Expected parsed forecast");
      const actual =
        key === "wind_speed_120m"
          ? parsedZero.value.hourly[0]?.windSpeedMps[120]
          : key === "wind_gusts_10m"
            ? parsedZero.value.hourly[0]?.windGusts10mMps
            : parsedZero.value.hourly[0]?.precipitationMm;
      expect(actual).toEqual({ ok: true, value: 0 });
      const nulled = variant((copy) => {
        values(copy, key).fill(null);
      });
      const parsedNull = parse(nulled);
      expect(parsedNull.ok).toBe(true);
      if (parsedNull.ok)
        expect(readingFor(parsedNull.value.hourly[0], key)).toEqual({
          ok: false,
          reason: "null",
        });
      const removed = variant((copy) => {
        delete object(copy.hourly)[key];
      });
      const parsedAbsent = parse(removed);
      expect(parsedAbsent.ok).toBe(true);
      if (parsedAbsent.ok)
        expect(
          parsedAbsent.value.hourly.every(
            (item) => object(readingFor(item, key)).reason === "absent",
          ),
        ).toBe(true);
      const malformed = variant((copy) => {
        values(copy, key).fill("abc");
      });
      const parsedMalformed = parse(malformed);
      expect(parsedMalformed.ok).toBe(true);
      if (parsedMalformed.ok)
        expect(readingFor(parsedMalformed.value.hourly[0], key)).toEqual({
          ok: false,
          reason: "malformed",
        });
      const nonFinite = variant((copy) => {
        values(copy, key).fill(Number.POSITIVE_INFINITY);
      });
      const parsedNonFinite = parse(nonFinite);
      expect(parsedNonFinite.ok).toBe(true);
      if (parsedNonFinite.ok)
        expect(readingFor(parsedNonFinite.value.hourly[0], key)).toEqual({
          ok: false,
          reason: "malformed",
        });
    }
    const noCurrent = variant((copy) => {
      delete copy.current;
    });
    expect(parse(noCurrent)).toMatchObject({
      ok: true,
      value: { current: null },
    });
    const noDaily = variant((copy) => {
      delete copy.daily;
    });
    expect(parse(noDaily)).toMatchObject({ ok: true, value: { daily: [] } });
  });
  it("maps envelope and HTTP/provider/network/timeout/invalid-input errors with bounded messages", async () => {
    expect(parse("not-json")).toMatchObject({
      ok: false,
      error: { kind: "schema" },
    });
    expect(
      parse(
        variant((copy) => {
          object(copy.hourly).time = [1.5];
        }),
      ).ok,
    ).toBe(false);
    const badCoords = { ...cork, latitude: 95 };
    const noFetch = vi.fn();
    expect(await fetchForecast(badCoords, { fetch: noFetch })).toMatchObject({
      ok: false,
      error: { kind: "invalid-input" },
    });
    expect(noFetch).not.toHaveBeenCalled();
    const response = (body: unknown, status: number) =>
      new Response(JSON.stringify(body), { status });
    expect(
      await fetchForecast(cork, {
        fetch: vi.fn(async () => response({}, 500)),
      }),
    ).toMatchObject({ ok: false, error: { kind: "http", status: 500 } });
    expect(
      await fetchForecast(cork, {
        fetch: vi.fn(async () => new Response("not-json", { status: 200 })),
      }),
    ).toMatchObject({ ok: false, error: { kind: "schema" } });
    expect(
      await fetchForecast(cork, {
        fetch: vi.fn(async () => response({ error: true, reason: "bad" }, 400)),
      }),
    ).toMatchObject({ ok: false, error: { kind: "provider", status: 400 } });
    expect(
      await fetchForecast(cork, {
        fetch: vi.fn(async () => {
          throw new TypeError("offline");
        }),
      }),
    ).toMatchObject({ ok: false, error: { kind: "network" } });
    const timeoutFetch = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Timeout", "TimeoutError")),
          ),
        ),
    );
    expect(
      await fetchForecast(cork, { fetch: timeoutFetch, timeoutMs: 10 }),
    ).toMatchObject({ ok: false, error: { kind: "timeout" } });
    const longError = await fetchForecast(cork, {
      fetch: vi.fn(async () =>
        response({ error: true, reason: "x".repeat(250) }, 200),
      ),
    });
    expect(longError.ok ? "" : longError.error.message).toHaveLength(200);
  });
  it("returns schema for invalid envelope and length mismatches", () => {
    const mismatch = variant((copy) => {
      values(copy, "temperature_2m").pop();
    });
    expect(parse(mismatch)).toMatchObject({
      ok: false,
      error: { kind: "schema" },
    });
    for (const value of [
      null,
      {},
      { ...fixture, latitude: Number.NaN },
      { ...fixture, timezone: "" },
      { ...fixture, hourly_units: undefined },
    ])
      expect(parse(value)).toMatchObject({
        ok: false,
        error: { kind: "schema" },
      });
  });
});

function readingFor(slot: unknown, key: string): unknown {
  if (!isRecord(slot)) throw new Error("Expected hourly slot");
  if (key === "wind_speed_120m") return object(slot.windSpeedMps)[120];
  if (key === "wind_gusts_10m") return slot.windGusts10mMps;
  return slot.precipitationMm;
}
