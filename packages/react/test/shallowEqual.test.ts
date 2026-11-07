import { describe, expect, it } from "vitest";
import { shallowEqual } from "../src/shallowEqual";

describe("shallowEqual", () => {
  it("returns true for identical references and primitive values", () => {
    expect(shallowEqual(1, 1)).toBe(true);
    expect(shallowEqual("test", "test")).toBe(true);
    expect(shallowEqual(true, true)).toBe(true);
    const obj = { a: 1 };
    expect(shallowEqual(obj, obj)).toBe(true);
  });

  it("returns false when one or both values are non-objects or null", () => {
    expect(shallowEqual(null, {})).toBe(false);
    expect(shallowEqual({}, null)).toBe(false);
    expect(shallowEqual(undefined as unknown as object, {})).toBe(false);
    expect(shallowEqual({}, "str" as unknown as object)).toBe(false);
  });

  it("handles arrays with exact length and element comparison", () => {
    // Both arrays equal
    expect(shallowEqual([1, 2, "a"], [1, 2, "a"])).toBe(true);

    // One is array, other is not
    expect(shallowEqual([1, 2], { 0: 1, 1: 2 } as unknown as number[])).toBe(false);
    expect(shallowEqual({ 0: 1 } as unknown as number[], [1])).toBe(false);

    // Different array lengths
    expect(shallowEqual([1, 2], [1, 2, 3])).toBe(false);

    // Same length but different elements
    expect(shallowEqual([1, 2], [1, 99])).toBe(false);
  });

  it("handles plain objects shallow comparison", () => {
    expect(shallowEqual({ a: 1, b: "x" }, { a: 1, b: "x" })).toBe(true);
    expect(shallowEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(shallowEqual({ a: 1, b: 2 }, { a: 1, c: 2 } as unknown as { a: number; b: number })).toBe(false);
    expect(shallowEqual({ a: 1 }, { a: 2 })).toBe(false);
  });
});
