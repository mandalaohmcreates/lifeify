/**
 * LIFEIFY NUTRITION AI - Deterministic Target Engine
 * 
 * Separates physiological calculation from AI generation.
 * Calculates scientific BMR (Mifflin-St Jeor), TDEE, and macronutrient targets.
 */

export interface UserBiometrics {
  age: number;
  sex: "male" | "female" | "other";
  weightKg: number;
  heightCm: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goal: "weight_loss" | "fat_loss" | "muscle_gain" | "weight_gain" | "maintenance" | "general_health";
}

export interface CalculatedNutritionTargets {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  waterMl: number;
  macrosRatio: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
  };
  micronutrientGuidance: {
    sodiumMg: number;
    calciumMg: number;
    ironMg: number;
    vitaminCMg: number;
    vitaminDMcg: number;
    vitaminB12Mcg: number;
  };
  explanation: string;
}

export class NutritionTargetEngine {
  /**
   * Calculates Basal Metabolic Rate (BMR) using the Mifflin-St Jeor Equation
   * Men: BMR = 10W + 6.25H - 5A + 5
   * Women: BMR = 10W + 6.25H - 5A - 161
   */
  static calculateBMR(bio: { weightKg: number; heightCm: number; age: number; sex: "male" | "female" | "other" }): number {
    const base = 10 * bio.weightKg + 6.25 * bio.heightCm - 5 * bio.age;
    const bmr = bio.sex === "female" ? base - 161 : base + 5;
    return Math.round(Math.max(1000, bmr));
  }

  /**
   * Calculates Total Daily Energy Expenditure (TDEE) based on physical activity multipliers
   */
  static calculateTDEE(bmr: number, activityLevel: UserBiometrics["activityLevel"]): number {
    const multipliers: Record<UserBiometrics["activityLevel"], number> = {
      sedentary: 1.2,       // Little or no exercise, desk job
      light: 1.375,         // Light exercise 1-3 days/week
      moderate: 1.55,       // Moderate exercise 3-5 days/week
      active: 1.725,        // Hard exercise 6-7 days/week
      very_active: 1.9,     // Very hard exercise, physical job or training 2x/day
    };

    const multiplier = multipliers[activityLevel] || 1.375;
    return Math.round(bmr * multiplier);
  }

  /**
   * Calculates comprehensive daily caloric, macro, and hydration targets
   */
  static calculateTargets(bio: UserBiometrics): CalculatedNutritionTargets {
    const bmr = this.calculateBMR(bio);
    const tdee = this.calculateTDEE(bmr, bio.activityLevel);

    let calorieAdjustment = 0;
    let proteinPerKg = 1.6; // standard healthy active default

    switch (bio.goal) {
      case "weight_loss":
      case "fat_loss":
        calorieAdjustment = -500; // Moderate sustainable deficit (~0.45 kg/week)
        proteinPerKg = 2.0;       // Higher protein to spare lean muscle mass during deficit
        break;
      case "muscle_gain":
      case "weight_gain":
        calorieAdjustment = 300;  // Controlled lean surplus
        proteinPerKg = 1.8;
        break;
      case "maintenance":
      case "general_health":
      default:
        calorieAdjustment = 0;
        proteinPerKg = 1.5;
        break;
    }

    // Safety floor: Minimum 1200 kcal for females, 1500 kcal for males
    const safetyFloor = bio.sex === "female" ? 1200 : 1500;
    const dailyCalories = Math.max(safetyFloor, tdee + calorieAdjustment);

    // Protein: 4 kcal per gram
    const proteinGrams = Math.round(bio.weightKg * proteinPerKg);
    const proteinCalories = proteinGrams * 4;

    // Fat: 25-30% of total daily calories (9 kcal per gram)
    const fatCalories = dailyCalories * 0.25;
    const fatGrams = Math.round(fatCalories / 9);

    // Carbohydrates: Remaining calories (4 kcal per gram)
    const remainingCalories = Math.max(200, dailyCalories - (proteinCalories + fatCalories));
    const carbsGrams = Math.round(remainingCalories / 4);

    // Fiber: 14g per 1000 kcal (Standard clinical recommendation)
    const fiberGrams = Math.round((dailyCalories / 1000) * 14);

    // Water: 35ml per kg of bodyweight + baseline
    const waterMl = Math.round(bio.weightKg * 35 + (bio.activityLevel === "active" || bio.activityLevel === "very_active" ? 500 : 0));

    // Macro percentages
    const proteinPct = Math.round((proteinCalories / dailyCalories) * 100);
    const fatPct = Math.round((fatCalories / dailyCalories) * 100);
    const carbsPct = 100 - (proteinPct + fatPct);

    let explanation = `Calculated BMR of ${bmr} kcal and TDEE of ${tdee} kcal. `;
    if (calorieAdjustment < 0) {
      explanation += `Targeting a moderate deficit of ${Math.abs(calorieAdjustment)} kcal/day to support fat loss while maintaining ${proteinGrams}g protein to preserve lean muscle.`;
    } else if (calorieAdjustment > 0) {
      explanation += `Targeting a controlled lean surplus of +${calorieAdjustment} kcal/day to support muscle hypertrophy with ${proteinGrams}g daily protein.`;
    } else {
      explanation += `Balanced maintenance target of ${dailyCalories} kcal/day to optimize energy and metabolic vitality.`;
    }

    return {
      bmr,
      tdee,
      dailyCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
      fiberGrams,
      waterMl,
      macrosRatio: {
        proteinPct,
        carbsPct,
        fatPct,
      },
      micronutrientGuidance: {
        sodiumMg: 2000,
        calciumMg: 1000,
        ironMg: bio.sex === "female" ? 18 : 10,
        vitaminCMg: 90,
        vitaminDMcg: 15,
        vitaminB12Mcg: 2.4,
      },
      explanation,
    };
  }
}

