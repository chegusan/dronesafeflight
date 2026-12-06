import { describe, expect, it } from "vitest";
import { isValidCoordinate } from "./types";

describe("isValidCoordinate", () => {
  it("accepts inclusive geographic boundaries and rejects out-of-range/non-finite values", () => {
    expect(isValidCoordinate(90, 180)).toBe(true);
    expect(isValidCoordinate(-90, -180)).toBe(true);
    expect(isValidCoordinate(90.0001, 0)).toBe(false);
    expect(isValidCoordinate(0, -180.0001)).toBe(false);
    expect(isValidCoordinate(Number.NaN, 0)).toBe(false);
    expect(isValidCoordinate(0, Number.POSITIVE_INFINITY)).toBe(false);
  });
});
