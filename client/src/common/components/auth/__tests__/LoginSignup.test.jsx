import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginSignup from "../LoginSignup";

const { runLogin, runSignup } = vi.hoisted(() => ({
  runLogin: vi.fn(),
  runSignup: vi.fn(),
}));

vi.mock("../../../../common/utils/useFetch", () => ({
  default: (endpoint) => ({
    response: null,
    loading: false,
    error: null,
    runFetch: endpoint === "login" ? runLogin : runSignup,
  }),
}));

function renderLoginSignup() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route
          element={
            <Outlet
              context={{
                setUser: vi.fn(),
                addAlert: vi.fn(),
                addRemoveLoading: vi.fn(),
              }}
            />
          }
        >
          <Route path="*" element={<LoginSignup />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  runLogin.mockClear();
  runSignup.mockClear();
});

describe("LoginSignup", () => {
  it("shows login fields and switches to the signup form", () => {
    renderLoginSignup();

    expect(
      screen.getByRole("button", { name: "submit-button" }),
    ).toHaveTextContent("Login");
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Username/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("here"));

    expect(
      screen.getByRole("button", { name: "submit-button" }),
    ).toHaveTextContent("Create Account");
    expect(screen.getByLabelText(/Username/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm Password/)).toBeInTheDocument();
  });
});
