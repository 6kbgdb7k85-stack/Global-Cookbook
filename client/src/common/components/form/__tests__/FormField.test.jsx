import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FIELD_TYPES } from "../../../constants";
import FormField from "../FormField";

describe("FormField", () => {
  it("sends text changes as named values", () => {
    const onChange = vi.fn();
    render(
      <FormField
        field={{ id: "name", label: "Recipe name", type: FIELD_TYPES.TEXT }}
        value="Soup"
        onChange={onChange}
        edit
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Recipe name" }), {
      target: { value: "Stew" },
    });

    expect(onChange).toHaveBeenCalledWith({ name: "name", value: "Stew" });
  });

  it("can reveal and hide a password", () => {
    render(
      <FormField
        field={{ id: "password", label: "Password", type: FIELD_TYPES.PASSWORD }}
        value="secret"
        edit
      />,
    );
    const password = screen.getByLabelText("Password");

    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button"));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button"));
    expect(password).toHaveAttribute("type", "password");
  });

  it("renders non-editable values as text", () => {
    render(
      <FormField
        field={{ id: "name", label: "Recipe", type: FIELD_TYPES.TEXT }}
        value="Stew"
      />,
    );

    expect(screen.getByText("Stew")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
