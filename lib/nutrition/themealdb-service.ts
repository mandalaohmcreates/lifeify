/**
 * lib/nutrition/themealdb-service.ts
 * Integration service for TheMealDB (themealdb.com/api.php)
 * Used for real recipe discovery, ingredient lists, and visual ingredient thumbnails.
 */

export interface TheMealDBMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strTags?: string;
  strYoutube?: string;
  [key: string]: any;
}

export interface FormattedRecipe {
  id: string;
  title: string;
  image: string;
  category: string;
  cuisineArea: string;
  readyInMinutes: number;
  difficulty: "Easy" | "Medium" | "Quick";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  ingredients: { name: string; amount: string; imageUrl?: string }[];
  instructions: string[];
  youtubeUrl?: string;
  source: "TheMealDB" | "Lifeify AI Generated" | "Edamam";
}

const THEMEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";
const INGREDIENT_IMAGE_BASE = "https://www.themealdb.com/images/ingredients";

export class TheMealDBService {
  /**
   * Get thumbnail URL for an ingredient
   */
  static getIngredientImageUrl(ingredientName: string, size: "Small" | "Medium" = "Small"): string {
    const cleanName = ingredientName.trim().replace(/\s+/g, "%20");
    return `${INGREDIENT_IMAGE_BASE}/${cleanName}-${size}.png`;
  }

  /**
   * Filter meals by primary ingredient
   */
  static async searchByIngredient(ingredient: string): Promise<FormattedRecipe[]> {
    try {
      const res = await fetch(`${THEMEALDB_BASE}/filter.php?i=${encodeURIComponent(ingredient.toLowerCase().trim())}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (!data.meals || !Array.isArray(data.meals)) return [];

      // Take first 6 meals for detailed lookup
      const mealsToFetch = data.meals.slice(0, 6);
      const detailed = await Promise.all(
        mealsToFetch.map((m: any) => this.getMealDetails(m.idMeal))
      );

      return detailed.filter((m): m is FormattedRecipe => m !== null);
    } catch (err) {
      console.warn("TheMealDB searchByIngredient failed:", err);
      return [];
    }
  }

  /**
   * Lookup complete meal details by ID
   */
  static async getMealDetails(mealId: string): Promise<FormattedRecipe | null> {
    try {
      const res = await fetch(`${THEMEALDB_BASE}/lookup.php?i=${mealId}`, {
        next: { revalidate: 86400 },
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.meals || !data.meals[0]) return null;

      const rawMeal: TheMealDBMeal = data.meals[0];
      return this.formatMealDBRecord(rawMeal);
    } catch (err) {
      console.warn(`TheMealDB lookup failed for ${mealId}:`, err);
      return null;
    }
  }

  /**
   * Format raw TheMealDB response object into Lifeify FormattedRecipe structure
   */
  static formatMealDBRecord(raw: TheMealDBMeal): FormattedRecipe {
    const ingredients: { name: string; amount: string; imageUrl?: string }[] = [];

    for (let i = 1; i <= 20; i++) {
      const name = raw[`strIngredient${i}`];
      const measure = raw[`strMeasure${i}`];

      if (name && name.trim()) {
        ingredients.push({
          name: name.trim(),
          amount: measure && measure.trim() ? measure.trim() : "To taste",
          imageUrl: this.getIngredientImageUrl(name.trim()),
        });
      }
    }

    // Split instructions by period or newline
    const instructions = (raw.strInstructions || "")
      .split(/\r?\n|\./)
      .map((s) => s.trim())
      .filter((s) => s.length > 5);

    // Approximate macros based on meal name & category
    const isHighProtein = /chicken|beef|salmon|fish|egg|turkey|tuna/i.test(raw.strMeal);
    const calories = isHighProtein ? 520 : 420;
    const proteinG = isHighProtein ? 42 : 18;
    const carbsG = isHighProtein ? 45 : 58;
    const fatG = isHighProtein ? 14 : 12;

    return {
      id: `themealdb-${raw.idMeal}`,
      title: raw.strMeal,
      image: raw.strMealThumb || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000",
      category: raw.strCategory || "Main Course",
      cuisineArea: raw.strArea || "International",
      readyInMinutes: 30,
      difficulty: "Medium",
      calories,
      proteinG,
      carbsG,
      fatG,
      fiberG: 4,
      ingredients,
      instructions: instructions.length > 0 ? instructions : ["Prepare ingredients.", "Cook thoroughly and serve hot."],
      youtubeUrl: raw.strYoutube,
      source: "TheMealDB",
    };
  }
}
