import { describe, expect, it } from "vitest";

describe("isPublicRoute module", () => {
  it("can be imported", async () => {
    const routeModule = await import("../isPublicRoute");

    expect(Object.keys(routeModule)).toEqual([]);
  });
});
