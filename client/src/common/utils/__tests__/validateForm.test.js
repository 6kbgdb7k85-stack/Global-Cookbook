import { describe, expect, it } from "vitest";
import validateForm from "../validateForm";

describe("validateForm", () => {
  const fields = [
    { id: "username", required: true },
    {
      id: "confirm_pass",
      validation: (formData, value) => formData.password === value,
      validationMessage: "Passwords must match.",
    },
  ];

  it("returns errors for missing required and invalid fields", () => {
    expect(
      validateForm(
        { username: "", password: "secret", confirm_pass: "other" },
        fields,
        { name: "confirm_pass", value: "other" },
      ),
    ).toEqual({
      username: ["Username is required."],
      confirm_pass: ["Passwords must match."],
    });
  });

  it("validates the changed value and omits fields without errors", () => {
    expect(
      validateForm(
        { username: "cook", password: "secret", confirm_pass: "" },
        fields,
        { name: "confirm_pass", value: "secret" },
      ),
    ).toEqual({});
  });
});
