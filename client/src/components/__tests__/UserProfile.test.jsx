import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UserProfile from "../UserProfile";

const { updateUser } = vi.hoisted(() => ({
  updateUser: vi.fn(),
}));

vi.mock("../../common/utils/useFetch", () => ({
  default: () => ({
    response: null,
    error: null,
    runFetch: updateUser,
  }),
}));

function renderProfile() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route
          element={
            <Outlet
              context={{
                user: {
                  id: 3,
                  username: "cook",
                  recipe_default_private: false,
                  blocking: [{ id: 9, username: "blocked-user" }],
                },
              }}
            />
          }
        >
          <Route path="*" element={<UserProfile />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  updateUser.mockClear();
});

describe("UserProfile", () => {
  it("shows the account details and blocked users", () => {
    renderProfile();

    expect(screen.getByRole("heading", { name: "cook" })).toBeInTheDocument();
    expect(screen.getByText("blocked-user")).toBeInTheDocument();
  });

  it("unblocks a user and opens the password change form", () => {
    renderProfile();

    const blockedUser = screen.getByText("blocked-user").closest("li");
    fireEvent.click(within(blockedUser).getByRole("button"));
    expect(updateUser).toHaveBeenCalledWith({ unblock: 9, method: "PATCH" });

    fireEvent.click(screen.getByRole("button", { name: "Change Password" }));
    expect(
      screen.getByLabelText(/Current Password/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "submit-button" }),
    ).toHaveTextContent("Confirm Password Change");
  });
});
