import { describe, expect, it } from "vitest";
import capitalizeWord from "../capitalizeWord";

describe("capitalizeWord", () => {
  it("capitalizes only the first character", () => {
    expect(capitalizeWord("recipe")).toBe("Recipe");
    expect(capitalizeWord("rECIPE")).toBe("RECIPE");
  });

  it("returns an empty string unchanged", () => {
    expect(capitalizeWord("")).toBe("");
  });
});
