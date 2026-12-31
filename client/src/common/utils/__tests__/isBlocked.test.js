import { afterEach, describe, expect, it, vi } from "vitest";
import isBlocked from "../isBlocked";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isBlocked", () => {
  it("detects when the recipe creator has blocked the current user", () => {
    const recipe = { user: { id: 12 } };

    expect(isBlocked(recipe, { blocked_by: [{ id: 12 }] })).toBe(true);
    expect(isBlocked(recipe, { blocked_by: [{ id: 3 }] })).toBe(false);
  });

  it("warns and treats missing recipe or user as blocked", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(isBlocked(null, { blocked_by: [] })).toBe(true);
    expect(isBlocked({ user: { id: 1 } }, null)).toBe(true);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
