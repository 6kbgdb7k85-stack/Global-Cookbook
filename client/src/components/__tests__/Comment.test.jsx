import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Comment from "../Comment";

const { updateComment, createComment, blockUser } = vi.hoisted(() => ({
  updateComment: vi.fn(),
  createComment: vi.fn(),
  blockUser: vi.fn(),
}));

vi.mock("../../common/utils/useFetch", () => ({
  default: (endpoint) => ({
    response: null,
    error: null,
    setError: vi.fn(),
    runFetch: endpoint.startsWith("comments/")
      ? updateComment
      : endpoint.startsWith("recipes/")
        ? createComment
        : blockUser,
  }),
}));

function renderComment(comment, canChange = true) {
  return render(
    <MemoryRouter initialEntries={["/recipes/17"]}>
      <Routes>
        <Route element={<Outlet context={{ user: { id: 3 } }} />}>
          <Route
            path="/recipes/:recipeId"
            element={<Comment comment={comment} canChange={canChange} />}
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  updateComment.mockClear();
  createComment.mockClear();
  blockUser.mockClear();
});

describe("Comment", () => {
  it("edits and saves an existing comment", () => {
    renderComment({
      id: 8,
      text: "Original",
      user: { id: 3, username: "cook" },
    });

    expect(screen.getByText("Original")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));

    const text = screen.getByRole("textbox");
    fireEvent.change(text, { target: { value: "Updated" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(updateComment).toHaveBeenCalledWith({ text: "Updated" });
  });

  it("offers a block action for comments from another user", () => {
    renderComment(
      { id: 8, text: "Hi", user: { id: 9, username: "other" } },
      false,
    );

    fireEvent.click(screen.getByRole("button", { name: "comment=8-actions" }));
    expect(screen.getByRole("menuitem", { name: "Block other" })).toBeInTheDocument();
  });
});
