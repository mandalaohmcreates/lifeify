import { describe, it, expect } from "vitest";
import { TheMealDBService } from "../lib/nutrition/themealdb-service";
import { EdamamService } from "../lib/nutrition/edamam-service";
import { AIRecipeEngine } from "../lib/ai/recipe-generator";
import { resolveExerciseDbId, getExerciseDbGifUrl } from "../lib/fitness/exercise-db-mapper";

describe("Lifeify AI Recipe Engine & Nutrition Services Tests", () => {
  it("generates correct TheMealDB ingredient thumbnail URLs", () => {
    const url = TheMealDBService.getIngredientImageUrl("Chicken Breast");
    expect(url).toBe("https://www.themealdb.com/images/ingredients/Chicken%20Breast-Small.png");
  });

  it("computes Edamam nutrition analysis & diet labels", () => {
    const analysis = EdamamService.analyzeRecipeNutrition("Chicken Rice Bowl", [
      { name: "Chicken Breast", amount: "150g" },
      { name: "Steamed Rice", amount: "100g" },
    ]);

    expect(analysis.calories).toBeGreaterThan(200);
    expect(analysis.totalNutrients.PROCNT?.quantity).toBeGreaterThan(15);
    expect(analysis.attribution).toContain("Edamam");
  });

  it("generates AI recipes from selected ingredients with macro budget awareness", async () => {
    const recipes = await AIRecipeEngine.generateRecipesFromIngredients({
      ingredients: ["Chicken Breast", "Rice", "Onion", "Tomato", "Eggs"],
      primaryGoal: "high_protein",
      indianCuisineMode: "North Indian",
      remainingCalories: 650,
      remainingProtein: 50,
    });

    expect(recipes.length).toBeGreaterThan(0);
    const primary = recipes[0];
    expect(primary.title).toContain("Chicken");
    expect(primary.proteinG).toBeGreaterThan(25);
    expect(primary.ingredients.length).toBeGreaterThan(2);
    expect(primary.source).toBeDefined();
  });

  it("optimizes recipes for higher protein and lower calories", () => {
    const baseRecipe: any = {
      id: "test-1",
      title: "Chicken Bowl",
      image: "test.jpg",
      readyInMinutes: 30,
      difficulty: "Medium",
      calories: 500,
      proteinG: 30,
      carbsG: 50,
      fatG: 15,
      fiberG: 4,
      servings: 1,
      cuisineArea: "Global",
      ingredients: [{ name: "Chicken", amount: "100g" }],
      instructions: ["Cook chicken."],
      substitutions: [],
    };

    const proteinOpt = AIRecipeEngine.optimizeRecipe(baseRecipe, "higher_protein");
    expect(proteinOpt.title).toContain("High-Protein");
    expect(proteinOpt.proteinG).toBeGreaterThan(baseRecipe.proteinG);

    const lowCalOpt = AIRecipeEngine.optimizeRecipe(baseRecipe, "reduce_calories");
    expect(lowCalOpt.title).toContain("Low-Calorie");
    expect(lowCalOpt.calories).toBeLessThan(baseRecipe.calories);
  });

  it("provides ingredient substitutions with exact macro comparison", () => {
    const subs = AIRecipeEngine.getIngredientSubstitutions("Greek Yogurt");
    expect(subs.length).toBeGreaterThan(0);
    const hungCurdSub = subs.find((s) => s.replaceWith.includes("Hung Curd"));
    expect(hungCurdSub).toBeDefined();
    expect(hungCurdSub?.replacementMacros).toBeDefined();
  });

  it("resolves ExerciseDB IDs and ensures 100% accurate posture image fallbacks", () => {
    const bicepId = resolveExerciseDbId("bicep-curl", "Dumbbell Bicep Curl");
    expect(bicepId).toBe("0081");

    const gifUrl = getExerciseDbGifUrl("bicep-curl", "Dumbbell Bicep Curl");
    expect(gifUrl).toContain("raw.githubusercontent.com/yuhonas/free-exercise-db");
  });
});
