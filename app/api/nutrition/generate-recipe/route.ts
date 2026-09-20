import { NextRequest, NextResponse } from "next/server";
import { AIRecipeEngine } from "@/lib/ai/recipe-generator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      ingredients = [],
      primaryGoal = "high_protein",
      indianCuisineMode,
      servings = 1,
      maxTimeMin = 30,
      remainingCalories = 600,
      remainingProtein = 45,
      recipeToOptimize,
      optimizationAction,
    } = body;

    // Handle single-click recipe optimization
    if (recipeToOptimize && optimizationAction) {
      const optimized = AIRecipeEngine.optimizeRecipe(recipeToOptimize, optimizationAction);
      return NextResponse.json({ success: true, recipe: optimized });
    }

    // Handle standard "What Can I Make?" recipe generation
    const recipes = await AIRecipeEngine.generateRecipesFromIngredients({
      ingredients,
      primaryGoal,
      indianCuisineMode,
      servings,
      maxTimeMin,
      remainingCalories,
      remainingProtein,
    });

    return NextResponse.json({ success: true, count: recipes.length, recipes });
  } catch (err: any) {
    console.error("Recipe generation API error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to generate recipes" },
      { status: 500 }
    );
  }
}
