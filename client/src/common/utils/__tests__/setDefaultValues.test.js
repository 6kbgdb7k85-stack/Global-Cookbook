import { describe, expect, it } from "vitest";
import { FIELD_TYPES } from "../../constants";
import { setDefault, setDefaultValues } from "../setDefaultValues";

describe("setDefaultValues", () => {
  it("uses empty strings, zeroes, and false for standard field types", () => {
    const fields = [
      { id: "name", type: FIELD_TYPES.TEXT },
      { id: "servings", type: FIELD_TYPES.NUMBER },
      { id: "private", type: FIELD_TYPES.SWITCH },
    ];

    expect(setDefaultValues(fields)).toEqual({
      name: "",
      servings: 0,
      private: false,
    });
  });

  it("uses null when defaultNull is set", () => {
    expect(setDefault({ id: "optional", type: FIELD_TYPES.TEXT, defaultNull: true })).toBeNull();
  });
});
