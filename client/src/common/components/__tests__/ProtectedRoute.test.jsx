import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../ProtectedRoute";

function renderProtectedRoute(context) {
  return render(
    <MemoryRouter initialEntries={["/private"]}>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route element={<ProtectedRoute />}>
            <Route path="/private" element={<p>Private recipe</p>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("shows a loading state and requests the session", () => {
    const getSession = vi.fn();
    renderProtectedRoute({
      sessionLoading: true,
      getSession,
      setUser: vi.fn(),
    });

    expect(screen.getByText("Loading")).toBeInTheDocument();
    expect(getSession).toHaveBeenCalledOnce();
  });

  it("renders nested content and stores the available session", async () => {
    const session = { id: 7 };
    const setUser = vi.fn();
    renderProtectedRoute({
      session,
      sessionLoading: false,
      getSession: vi.fn(),
      setUser,
    });

    expect(screen.getByText("Private recipe")).toBeInTheDocument();
    await waitFor(() => expect(setUser).toHaveBeenCalledWith(session));
  });
});
