import {
  MacroTargets,
  NutritionIntakeSummary,
  NutritionVarianceResult,
} from "../types";

export interface IndianFoodItem {
  name: string;
  regionalAliases: string[];
  cuisine: "North Indian" | "South Indian" | "East Indian" | "West Indian" | "Pan-Indian";
  standardServingUnit: "roti" | "katori" | "bowl" | "plate" | "piece" | "glass" | "cup" | "gram" | "ml";
  caloriesPerUnit: number;
  proteinGPerUnit: number;
  carbsGPerUnit: number;
  fatGPerUnit: number;
  fiberGPerUnit: number;
  isVegetarian: boolean;
  isVegan: boolean;
}

export const INDIAN_FOOD_DATABASE: IndianFoodItem[] = [
  {
    name: "Roti / Chapati / Phulka",
    regionalAliases: ["roti", "chapati", "phulka", "rotli"],
    cuisine: "Pan-Indian",
    standardServingUnit: "roti",
    caloriesPerUnit: 104,
    proteinGPerUnit: 3.1,
    carbsGPerUnit: 20.0,
    fatGPerUnit: 0.8,
    fiberGPerUnit: 2.8,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Dal Tadka / Yellow Dal",
    regionalAliases: ["dal", "daal", "dal tadka", "toor dal", "moong dal"],
    cuisine: "Pan-Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 145,
    proteinGPerUnit: 8.5,
    carbsGPerUnit: 21.0,
    fatGPerUnit: 3.5,
    fiberGPerUnit: 4.2,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Steamed Basmati Rice",
    regionalAliases: ["rice", "chawal", "bhat", "steamed rice"],
    cuisine: "Pan-Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 130,
    proteinGPerUnit: 2.7,
    carbsGPerUnit: 28.0,
    fatGPerUnit: 0.3,
    fiberGPerUnit: 0.4,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Plain Curd / Dahi",
    regionalAliases: ["curd", "dahi", "yogurt", "thayir"],
    cuisine: "Pan-Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 98,
    proteinGPerUnit: 6.2,
    carbsGPerUnit: 4.5,
    fatGPerUnit: 4.2,
    fiberGPerUnit: 0.0,
    isVegetarian: true,
    isVegan: false,
  },
  {
    name: "Paneer Bhurji / Curry",
    regionalAliases: ["paneer", "paneer bhurji", "cottage cheese", "paneer curry"],
    cuisine: "North Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 240,
    proteinGPerUnit: 14.5,
    carbsGPerUnit: 5.0,
    fatGPerUnit: 18.0,
    fiberGPerUnit: 1.2,
    isVegetarian: true,
    isVegan: false,
  },
  {
    name: "Tofu Stir-fry / Curry",
    regionalAliases: ["tofu", "soya paneer"],
    cuisine: "Pan-Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 120,
    proteinGPerUnit: 12.0,
    carbsGPerUnit: 3.0,
    fatGPerUnit: 6.5,
    fiberGPerUnit: 1.5,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Boiled Eggs (2 whole)",
    regionalAliases: ["egg", "eggs", "boiled egg", "boiled eggs", "anda"],
    cuisine: "Pan-Indian",
    standardServingUnit: "piece",
    caloriesPerUnit: 140,
    proteinGPerUnit: 12.6,
    carbsGPerUnit: 1.0,
    fatGPerUnit: 9.8,
    fiberGPerUnit: 0.0,
    isVegetarian: false,
    isVegan: false,
  },
  {
    name: "Chicken Curry / Breast (Grilled)",
    regionalAliases: ["chicken", "chicken curry", "grilled chicken", "murgh"],
    cuisine: "Pan-Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 210,
    proteinGPerUnit: 28.0,
    carbsGPerUnit: 2.5,
    fatGPerUnit: 9.0,
    fiberGPerUnit: 0.5,
    isVegetarian: false,
    isVegan: false,
  },
  {
    name: "Poha (Flattened Rice with Peanuts)",
    regionalAliases: ["poha", "pohe", "aval", "chuda"],
    cuisine: "West Indian",
    standardServingUnit: "plate",
    caloriesPerUnit: 220,
    proteinGPerUnit: 4.5,
    carbsGPerUnit: 38.0,
    fatGPerUnit: 5.8,
    fiberGPerUnit: 2.4,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Upma (Semolina Savory Porridge)",
    regionalAliases: ["upma", "uppittu"],
    cuisine: "South Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 195,
    proteinGPerUnit: 4.2,
    carbsGPerUnit: 34.0,
    fatGPerUnit: 4.5,
    fiberGPerUnit: 2.1,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Idli (Steamed Rice Cake - 2 pcs)",
    regionalAliases: ["idli", "iddly", "idlis"],
    cuisine: "South Indian",
    standardServingUnit: "piece",
    caloriesPerUnit: 116,
    proteinGPerUnit: 4.0,
    carbsGPerUnit: 24.0,
    fatGPerUnit: 0.4,
    fiberGPerUnit: 1.6,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Sambar (Lentil Veg Soup)",
    regionalAliases: ["sambar", "sambhar"],
    cuisine: "South Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 90,
    proteinGPerUnit: 4.0,
    carbsGPerUnit: 14.0,
    fatGPerUnit: 2.0,
    fiberGPerUnit: 3.5,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Chole / Chana Masala",
    regionalAliases: ["chole", "chana", "chickpeas", "chana masala"],
    cuisine: "North Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 220,
    proteinGPerUnit: 11.0,
    carbsGPerUnit: 32.0,
    fatGPerUnit: 5.8,
    fiberGPerUnit: 7.5,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Rajma (Red Kidney Beans Curry)",
    regionalAliases: ["rajma", "kidney beans"],
    cuisine: "North Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 210,
    proteinGPerUnit: 10.5,
    carbsGPerUnit: 30.0,
    fatGPerUnit: 5.0,
    fiberGPerUnit: 8.0,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Palak Paneer",
    regionalAliases: ["palak paneer", "saag paneer"],
    cuisine: "North Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 230,
    proteinGPerUnit: 13.0,
    carbsGPerUnit: 7.0,
    fatGPerUnit: 17.0,
    fiberGPerUnit: 4.0,
    isVegetarian: true,
    isVegan: false,
  },
  {
    name: "Mixed Veg Sabzi (Bhindi / Gobi)",
    regionalAliases: ["sabzi", "bhindi", "gobi", "aloo gobi", "mixed veg"],
    cuisine: "Pan-Indian",
    standardServingUnit: "katori",
    caloriesPerUnit: 110,
    proteinGPerUnit: 2.5,
    carbsGPerUnit: 12.0,
    fatGPerUnit: 6.0,
    fiberGPerUnit: 3.5,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Sprouted Moong Salad",
    regionalAliases: ["sprouts", "sprout salad", "moong salad"],
    cuisine: "Pan-Indian",
    standardServingUnit: "bowl",
    caloriesPerUnit: 120,
    proteinGPerUnit: 8.0,
    carbsGPerUnit: 18.0,
    fatGPerUnit: 0.8,
    fiberGPerUnit: 5.0,
    isVegetarian: true,
    isVegan: true,
  },
  {
    name: "Whey Protein Shake (with Water)",
    regionalAliases: ["whey", "protein shake", "protein powder"],
    cuisine: "Pan-Indian",
    standardServingUnit: "glass",
    caloriesPerUnit: 120,
    proteinGPerUnit: 24.0,
    carbsGPerUnit: 2.0,
    fatGPerUnit: 1.5,
    fiberGPerUnit: 0.0,
    isVegetarian: true,
    isVegan: false,
  },
  {
    name: "Buttermilk / Chaas",
    regionalAliases: ["chaas", "buttermilk", "mor", "mattha"],
    cuisine: "Pan-Indian",
    standardServingUnit: "glass",
    caloriesPerUnit: 45,
    proteinGPerUnit: 2.2,
    carbsGPerUnit: 3.8,
    fatGPerUnit: 1.5,
    fiberGPerUnit: 0.0,
    isVegetarian: true,
    isVegan: false,
  },
  {
    name: "Banana (1 medium)",
    regionalAliases: ["banana", "kela"],
    cuisine: "Pan-Indian",
    standardServingUnit: "piece",
    caloriesPerUnit: 105,
    proteinGPerUnit: 1.3,
    carbsGPerUnit: 27.0,
    fatGPerUnit: 0.3,
    fiberGPerUnit: 3.1,
    isVegetarian: true,
    isVegan: true,
  },
];

export class NutritionEngine {
  /**
   * Compares actual consumption vs personalized targets
   */
  static evaluateVariance(targets: MacroTargets, actual: NutritionIntakeSummary): NutritionVarianceResult {
    const calorieVariance = actual.consumedCalories - targets.dailyCalories;
    const proteinVariance = actual.consumedProtein - targets.proteinGrams;
    const carbVariance = actual.consumedCarbs - targets.carbsGrams;
    const fatVariance = actual.consumedFat - targets.fatGrams;
    const hydrationVariance = actual.consumedWaterMl - targets.waterMl;

    const calorieVariancePct = targets.dailyCalories > 0 ? (calorieVariance / targets.dailyCalories) * 100 : 0;
    const proteinVariancePct = targets.proteinGrams > 0 ? (proteinVariance / targets.proteinGrams) * 100 : 0;
    const hydrationVariancePct = targets.waterMl > 0 ? (hydrationVariance / targets.waterMl) * 100 : 0;

    let status: NutritionVarianceResult["status"] = "ON_TRACK";
    if (calorieVariancePct > 15) status = "SURPLUS";
    else if (calorieVariancePct < -15) status = "DEFICIT";

    const practicalAdjustments: string[] = [];

    if (proteinVariance < -25) {
      practicalAdjustments.push(
        `Protein intake is ${Math.abs(Math.round(proteinVariance))}g below today's target. Consider adding paneer, dal, greek yogurt, or eggs to your next meal.`
      );
    }

    if (hydrationVariance < -500) {
      practicalAdjustments.push(
        `Hydration is ${Math.abs(Math.round(hydrationVariance))}mL behind target. Drink 1–2 glasses of water or chaas before your next workout.`
      );
    }

    if (status === "DEFICIT" && actual.mealCount >= 3) {
      practicalAdjustments.push(
        "Calorie intake is pacing lower than baseline energy expenditure. Maintain adequate complex carbohydrate and healthy fat intake."
      );
    }

    return {
      calorieVariance: Math.round(calorieVariance),
      proteinVariance: Math.round(proteinVariance),
      carbVariance: Math.round(carbVariance),
      fatVariance: Math.round(fatVariance),
      hydrationVariance: Math.round(hydrationVariance),
      calorieVariancePct: Math.round(calorieVariancePct),
      proteinVariancePct: Math.round(proteinVariancePct),
      hydrationVariancePct: Math.round(hydrationVariancePct),
      status,
      practicalAdjustments,
    };
  }

  /**
   * Parses natural language Indian food text (e.g. "2 rotis + dal + rice + curd")
   */
  static parseNaturalIndianFoodString(input: string): {
    items: Array<{ name: string; quantity: number; unit: string; calories: number; proteinG: number; isEstimated: boolean }>;
    totalCalories: number;
    totalProteinG: number;
  } {
    const raw = input.toLowerCase();
    const parsedItems: Array<{
      name: string;
      quantity: number;
      unit: string;
      calories: number;
      proteinG: number;
      isEstimated: boolean;
    }> = [];

    for (const food of INDIAN_FOOD_DATABASE) {
      for (const alias of food.regionalAliases) {
        if (raw.includes(alias)) {
          // Look for preceding digit like "2 rotis" or "1 katori dal"
          const regex = new RegExp(`(\\d+)\\s*(?:${alias})`, "i");
          const match = raw.match(regex);
          const quantity = match ? Number(match[1]) : 1;

          parsedItems.push({
            name: food.name,
            quantity,
            unit: food.standardServingUnit,
            calories: Math.round(food.caloriesPerUnit * quantity),
            proteinG: Number((food.proteinGPerUnit * quantity).toFixed(1)),
            isEstimated: true,
            // isIndianItem: true, // Fixed type error
          });
          break;
        }
      }
    }

    const totalCalories = parsedItems.reduce((acc, i) => acc + i.calories, 0);
    const totalProteinG = Number(parsedItems.reduce((acc, i) => acc + i.proteinG, 0).toFixed(1));

    return {
      items: parsedItems,
      totalCalories,
      totalProteinG,
    };
  }

  // Instance wrappers
  calculateVariance(p1: any, p2: any) {
    if (p1 && "consumedCalories" in p1) {
      return NutritionEngine.evaluateVariance(p2, p1);
    }
    return NutritionEngine.evaluateVariance(p1, p2);
  }

  parseFoodString(input: string) {
    return NutritionEngine.parseNaturalIndianFoodString(input).items;
  }

  parseNaturalIndianFoodString(input: string) {
    return NutritionEngine.parseNaturalIndianFoodString(input);
  }
}

export const nutritionEngine = new NutritionEngine();
