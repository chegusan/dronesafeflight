import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_KEY,
  readPreferences,
  writePreferences,
} from "./preferences";
import type { Preferences } from "./preferences";

function memoryStorage(initial?: string): Storage {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next;
    },
    removeItem: () => {
      value = null;
    },
    clear: () => {
      value = null;
    },
    key: () => null,
    get length() {
      return value === null ? 0 : 1;
    },
  };
}

describe("preferences persistence", () => {
  const prefs: Preferences = {
    lastLocation: {
      name: "Cork",
      admin1: "Munster",
      country: "Ireland",
      latitude: 51.9,
      longitude: -8.47,
      timezone: "Europe/Dublin",
      source: "geocoding",
    },
    profileId: "dji-neo-2",
    unit: "m/s",
    daylight: false,
  };
  it("round trips only the four preferences", () => {
    const storage = memoryStorage();
    writePreferences(prefs, storage);
    expect(readPreferences(storage)).toEqual(prefs);
    const saved = storage.getItem(PREFERENCES_KEY);
    expect(saved).not.toContain("forecast");
    expect(saved).not.toContain("history");
    expect(Object.keys(JSON.parse(saved ?? "{}")).sort()).toEqual([
      "daylight",
      "lastLocation",
      "profileId",
      "unit",
    ]);
  });
  it("falls back for corrupt JSON and invalid fields", () => {
    expect(readPreferences(memoryStorage("{"))).toEqual(DEFAULT_PREFERENCES);
    expect(
      readPreferences(
        memoryStorage(JSON.stringify({ ...prefs, daylight: "yes" })),
      ),
    ).toEqual(DEFAULT_PREFERENCES);
    expect(
      readPreferences(
        memoryStorage(
          JSON.stringify({
            ...prefs,
            lastLocation: { ...prefs.lastLocation, latitude: 900 },
          }),
        ),
      ),
    ).toEqual(DEFAULT_PREFERENCES);
  });
  it("catches storage read and write errors", () => {
    const storage: Storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => undefined,
      clear: () => undefined,
      key: () => null,
      get length() {
        return 0;
      },
    };
    expect(readPreferences(storage)).toEqual(DEFAULT_PREFERENCES);
    expect(() => writePreferences(prefs, storage)).not.toThrow();
  });
});
