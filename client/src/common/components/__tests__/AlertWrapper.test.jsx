import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AlertWrapper from "../AlertWrapper";

describe("AlertWrapper", () => {
  it("renders the alert message with the supplied severity", () => {
    render(<AlertWrapper severity="success" message="Recipe saved" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Recipe saved");
    expect(screen.getByRole("alert")).toHaveClass("MuiAlert-colorSuccess");
  });
});
