import { describe, expect, it, vi } from "vitest";
import { searchPlaces } from "./geocoding";
import fixture from "./__fixtures__/geocoding-cork.json";

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe("Open-Meteo geocoding adapter", () => {
  it("DSF-TC-LOC-002 maps provider results in order and disambiguates by context", async () => {
    const fetch = vi.fn(async () => response(fixture));
    const result = await searchPlaces("Cork", { fetch });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toHaveLength(3);
    expect(
      result.value.map(({ name, country, admin1 }) => [name, country, admin1]),
    ).toEqual([
      ["Cork", "Ireland", "Munster"],
      ["Cork", "United States", "Georgia"],
      ["Cork", "United States", "Kentucky"],
    ]);
    expect(result.value[0]).toMatchObject({
      source: "geocoding",
      latitude: 51.89797,
      longitude: -8.47061,
      providerId: 2965140,
    });
  });
  it("trims empty query without fetching, handles no results, drops invalid coordinates, and encodes Unicode", async () => {
    const noFetch = vi.fn();
    expect(await searchPlaces("  ", { fetch: noFetch })).toEqual({
      ok: true,
      value: [],
    });
    expect(noFetch).not.toHaveBeenCalled();
    expect(
      await searchPlaces("Dublin", {
        fetch: vi.fn(async () => response({ generationtime_ms: 1 })),
      }),
    ).toEqual({ ok: true, value: [] });
    const bad = {
      results: [
        { name: "Bad", latitude: 95, longitude: 0 },
        { latitude: 1, longitude: 1 },
      ],
    };
    expect(
      await searchPlaces("x", { fetch: vi.fn(async () => response(bad)) }),
    ).toEqual({ ok: true, value: [] });
    let requested = "";
    await searchPlaces(" São Paulo ", {
      fetch: vi.fn(async (input) => {
        requested = String(input);
        return response({});
      }),
    });
    expect(requested).toContain("name=S%C3%A3o%20Paulo");
    expect(requested).toContain("count=10&language=en&format=json");
  });
  it("maps geocoding schema, HTTP/provider/network/timeout errors and truncates messages", async () => {
    expect(
      await searchPlaces("x", {
        fetch: vi.fn(async () => response({ results: {} })),
      }),
    ).toMatchObject({ ok: false, error: { kind: "schema" } });
    expect(
      await searchPlaces("x", { fetch: vi.fn(async () => response({}, 500)) }),
    ).toMatchObject({ ok: false, error: { kind: "http", status: 500 } });
    expect(
      await searchPlaces("x", {
        fetch: vi.fn(async () => response({ error: true, reason: "bad" }, 400)),
      }),
    ).toMatchObject({ ok: false, error: { kind: "provider", status: 400 } });
    expect(
      await searchPlaces("x", {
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
      await searchPlaces("x", { fetch: timeoutFetch, timeoutMs: 10 }),
    ).toMatchObject({ ok: false, error: { kind: "timeout" } });
    const longError = await searchPlaces("x", {
      fetch: vi.fn(async () =>
        response({ error: true, reason: "x".repeat(250) }),
      ),
    });
    expect(longError.ok ? "" : longError.error.message).toHaveLength(200);
  });
});
