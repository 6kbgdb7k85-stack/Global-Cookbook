import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RecipeList from "../RecipeList";

const { searchRecipes, favoriteRecipe } = vi.hoisted(() => ({
  searchRecipes: vi.fn(),
  favoriteRecipe: vi.fn(),
}));

vi.mock("../../common/utils/useFetch", () => ({
  default: (endpoint) => ({
    response:
      endpoint === "recipes"
        ? [
            {
              id: 5,
              name: "Soup",
              description: "A warm meal",
              favorite_users: [],
            },
          ]
        : null,
    loading: false,
    runFetch: endpoint === "recipes" ? searchRecipes : favoriteRecipe,
  }),
}));

function renderRecipeList(user, initialEntry = "/?mode=all") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<Outlet context={{ user, addRemoveLoading: vi.fn() }} />}>
          <Route path="/" element={<RecipeList />} />
          <Route path="recipes/:recipeId" element={<p>Recipe page</p>} />
          <Route path="new-recipe" element={<p>New recipe page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  searchRecipes.mockClear();
  favoriteRecipe.mockClear();
});

describe("RecipeList", () => {
  it("shows login when no user is present", () => {
    renderRecipeList(null);

    expect(
      screen.getByRole("button", { name: "submit-button" }),
    ).toHaveTextContent("Login");
  });

  it("shows recipe cards and navigates to a selected recipe", () => {
    renderRecipeList({ id: 3 });

    expect(screen.getByText("A warm meal")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Soup"));
    expect(screen.getByText("Recipe page")).toBeInTheDocument();
  });

  it("submits the current search text and mode", () => {
    renderRecipeList({ id: 3 });

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "lentil" },
    });
    fireEvent.submit(screen.getByRole("textbox", { name: "Search" }).closest("form"));

    expect(searchRecipes).toHaveBeenCalledWith({
      searchParams: { text: "lentil", mode: "all" },
    });
  });
});
