import { describe, expect, it } from "vitest";
import compilePayload from "../compilePayload";

describe("compilePayload", () => {
  it("copies submitted fields and fills missing values while excluding UI-only fields", () => {
    const fields = [
      { id: "name", type: "TEXT" },
      { id: "private", type: "SWITCH" },
      { id: "created_time", type: "TEXT", uiOnly: true },
      { id: "quantity", type: "NUMBER" },
    ];

    expect(
      compilePayload(
        { name: "Soup", private: false, created_time: "today" },
        fields,
      ),
    ).toEqual({ name: "Soup", private: false, quantity: 0 });
  });
});
