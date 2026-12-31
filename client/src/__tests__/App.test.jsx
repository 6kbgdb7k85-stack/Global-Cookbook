import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

const { fetchSession, session } = vi.hoisted(() => ({
  fetchSession: vi.fn(),
  session: { id: 3 },
}));

vi.mock("../common/utils/useFetch", () => ({
  default: () => ({
    response: session,
    loading: false,
    error: null,
    runFetch: fetchSession,
  }),
}));

function renderApp() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<p>Recipe list page</p>} />
          <Route path="profile" element={<p>Profile page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  fetchSession.mockClear();
  localStorage.setItem("token", "session-token");
});

describe("App", () => {
  it("renders the application shell and navigates to the profile", () => {
    renderApp();

    expect(screen.getByRole("heading", { name: "Global Cookbook" })).toBeInTheDocument();
    expect(screen.getByText("Recipe list page")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Profile" }));

    expect(screen.getByText("Profile page")).toBeInTheDocument();
  });

  it("logs out and removes the stored token", () => {
    renderApp();

    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Logout" }));

    expect(localStorage.getItem("token")).toBeNull();
    expect(screen.getByText("Recipe list page")).toBeInTheDocument();
  });
});
