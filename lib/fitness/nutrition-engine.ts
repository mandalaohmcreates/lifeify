export interface NutritionProfileInput {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: "male" | "female" | "other";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "extra_active";
  goal: "Fat Loss" | "Muscle Gain" | "Strength" | "Endurance" | "Maintenance" | "Recomposition";
}

export interface MacroTargetResult {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  waterMl: number;
}

export class NutritionEngine {
  public static calculateTargets(input: NutritionProfileInput): MacroTargetResult {
    const { weightKg, heightCm, age, sex, activityLevel, goal } = input;

    // 1. BMR - Mifflin-St Jeor
    let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
    if (sex === "female") {
      bmr -= 161;
    } else {
      bmr += 5;
    }
    bmr = Math.round(bmr);

    // 2. TDEE Activity Multipliers
    const multipliers: Record<string, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      extra_active: 1.9,
    };
    const mult = multipliers[activityLevel] || 1.4;
    const tdee = Math.round(bmr * mult);

    // 3. Goal Calorie Adjustment
    let dailyCalories = tdee;
    if (goal === "Fat Loss") {
      dailyCalories = Math.round(tdee * 0.8); // 20% deficit
    } else if (goal === "Muscle Gain" || goal === "Strength") {
      dailyCalories = Math.round(tdee * 1.15); // 15% surplus
    }

    // 4. Macro Splits
    // Protein: 2.0g / kg
    const proteinGrams = Math.round(weightKg * 2.0);
    const proteinCalories = proteinGrams * 4;

    // Fat: 25% of total calories
    const fatCalories = dailyCalories * 0.25;
    const fatGrams = Math.round(fatCalories / 9);

    // Carbs: Remaining calories
    const carbCalories = Math.max(0, dailyCalories - (proteinCalories + fatCalories));
    const carbsGrams = Math.round(carbCalories / 4);

    // Fiber & Water
    const fiberGrams = Math.max(25, Math.round((dailyCalories / 1000) * 14));
    const waterMl = Math.round(weightKg * 35); // 35ml per kg bodyweight

    return {
      bmr,
      tdee,
      dailyCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
      fiberGrams,
      waterMl,
    };
  }
}
