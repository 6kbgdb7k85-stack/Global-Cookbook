import { describe, expect, it } from "vitest";
import isFavorite from "../isFavoriteRecipe";

describe("isFavorite", () => {
  it("checks whether the recipe's favorite users contain the current user", () => {
    const recipe = { favorite_users: [{ id: 4 }, { id: 9 }] };

    expect(isFavorite(4, recipe)).toBe(true);
    expect(isFavorite(5, recipe)).toBe(false);
  });

  it("returns no result when the user or recipe is missing", () => {
    expect(isFavorite(null, { favorite_users: [] })).toBeUndefined();
    expect(isFavorite(4, null)).toBeUndefined();
  });
});
