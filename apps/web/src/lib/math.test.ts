import { describe, expect, it } from "vitest";
import { sum } from "./math";

describe("sum", () => {
  it("adds positive numbers", () => {
    expect(sum([1, 2, 3])).toBe(6);
  });

  it("returns 0 for an empty list", () => {
    expect(sum([])).toBe(0);
  });
});
