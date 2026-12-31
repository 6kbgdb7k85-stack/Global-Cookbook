import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import useFetch from "../useFetch";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useFetch", () => {
  it("compiles request URL, query, authorization, and JSON payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 42 }),
    });
    vi.stubGlobal("fetch", fetchMock);
    localStorage.setItem("token", "session-token");
    const { result } = renderHook(() =>
      useFetch("recipes/:recipeId", "POST", false),
    );

    act(() => {
      result.current.runFetch({
        urlParams: { ":recipeId": 42 },
        searchParams: { mode: "all" },
        name: "Soup",
      });
    });

    await waitFor(() => expect(result.current.response).toEqual({ id: 42 }));
    expect(fetchMock).toHaveBeenCalledWith(
      `${import.meta.env.VITE_API_URL || ""}/gcb/recipes/42?&mode=all`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer session-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Soup" }),
      },
    );
    expect(result.current.loading).toBe(false);
  });

  it("returns the deletion message for a 204 response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 204 }),
    );
    const { result } = renderHook(() => useFetch("recipes/42", "DELETE", false));

    act(() => result.current.runFetch());

    await waitFor(() =>
      expect(result.current.response).toBe("item deleted successfully"),
    );
  });

  it("does not send a request when the endpoint contains undefined", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useFetch("recipes/undefined", "GET", false));

    act(() => result.current.runFetch());

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
