import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DialogWrapper from "../DialogWrapper";

describe("DialogWrapper", () => {
  it("shows its content when open and closes through the action buttons", () => {
    const onClose = vi.fn();
    render(
      <DialogWrapper
        title="Delete recipe?"
        message="This cannot be undone."
        open
        onClose={onClose}
      />,
    );

    expect(screen.getByRole("dialog")).toHaveTextContent("Delete recipe?");
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "This cannot be undone.",
    );
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not render dialog content when closed", () => {
    render(
      <DialogWrapper title="Hidden" message="Not visible" open={false} />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
