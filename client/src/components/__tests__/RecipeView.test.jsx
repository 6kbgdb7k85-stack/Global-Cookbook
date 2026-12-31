import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RecipeView from "../RecipeView";

const { createRecipe } = vi.hoisted(() => ({
  createRecipe: vi.fn(),
}));

vi.mock("../../common/utils/useFetch", () => ({
  default: (endpoint) => ({
    response: null,
    loading: false,
    error: null,
    setError: vi.fn(),
    runFetch: endpoint === "recipes" ? createRecipe : vi.fn(),
  }),
}));

function renderNewRecipe() {
  return render(
    <MemoryRouter initialEntries={["/new-recipe"]}>
      <Routes>
        <Route
          element={
            <Outlet
              context={{
                user: { id: 3, recipe_default_private: true },
                addRemoveLoading: vi.fn(),
              }}
            />
          }
        >
          <Route path="/new-recipe" element={<RecipeView />} />
          <Route path="/recipes/:recipeId" element={<p>Saved recipe</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  createRecipe.mockClear();
});

describe("RecipeView", () => {
  it("renders a new recipe form and submits the recipe payload", () => {
    renderNewRecipe();

    expect(screen.getByText("Recipe Details")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
    const submit = screen.getByRole("button", { name: "submit-button" });
    expect(submit).toHaveTextContent("Save");
    fireEvent.click(submit);

    expect(createRecipe).toHaveBeenCalledWith({
      name: "",
      description: "",
      ingredients: "",
      instructions: "",
      private: true,
    });
  });
});
