import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { FIELD_TYPES } from "../../../constants";
import FormWrapper from "../FormWrapper";

function renderForm(formProps) {
  return render(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={{ user: { id: 1 } }} />}>
          <Route path="*" element={<FormWrapper {...formProps} />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("FormWrapper", () => {
  it("submits valid editable forms and exposes the configured label", async () => {
    const onSubmit = vi.fn();
    renderForm({
      fields: [{ id: "name", label: "Name", type: FIELD_TYPES.TEXT }],
      formData: { name: "Soup" },
      formErrors: {},
      onSubmit,
      edit: true,
      submitLabel: "Save recipe",
    });

    const submit = screen.getByRole("button", { name: "submit-button" });
    expect(submit).toHaveTextContent("Save recipe");
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("starts invalid forms disabled", () => {
    renderForm({
      fields: [{ id: "name", label: "Name", type: FIELD_TYPES.TEXT }],
      formData: { name: "" },
      formErrors: { name: ["Name is required."] },
      edit: true,
    });

    expect(
      screen.getByRole("button", { name: "submit-button" }),
    ).toBeDisabled();
  });
});
