/**
 * LIFEIFY CROSS-DOMAIN HEALTH LOOP
 * 
 * Synchronizes Fitness Energy Expenditure, Daily Nutrition Intake, and Sleep Recovery
 * into a single deterministic feedback loop across Web, Android, and iOS.
 */

export interface HealthLoopState {
  userId: string;
  date: string;
  fitness: {
    workoutCompleted: boolean;
    workoutTitle?: string;
    durationMinutes: number;
    estimatedCaloriesBurned: number;
    trainingStrain: number; // 0-100
    rpe?: number;
    readinessScore: number; // 0-100
  };
  nutrition: {
    calorieTarget: number;
    caloriesConsumed: number;
    caloriesRemaining: number;
    proteinTargetG: number;
    proteinConsumedG: number;
    proteinRemainingG: number;
    carbsTargetG: number;
    carbsConsumedG: number;
    fatTargetG: number;
    fatConsumedG: number;
    waterTargetMl: number;
    waterConsumedMl: number;
  };
  sleep: {
    durationHours: number;
    targetHours: number;
    sleepScore: number; // 0-100
  };
}

export interface HealthLoopInsight {
  status: "OPTIMAL" | "BALANCED" | "NEEDS_ATTENTION";
  headline: string;
  summary: string;
  postWorkoutNutritionAdvice?: string;
  nextWorkoutAdaptation?: string;
  playfulCheckIn: {
    title: string;
    scenario: string;
    badgeEmoji: string;
  };
  connectedMetrics: {
    adjustedCalorieBudget: number;
    proteinGapG: number;
    hydrationProgressPct: number;
  };
}

export class HealthLoopEngine {
  /**
   * Evaluates the multi-domain daily state
   */
  static evaluateDailyLoop(state: HealthLoopState): HealthLoopInsight {
    const proteinGap = Math.max(0, state.nutrition.proteinTargetG - state.nutrition.proteinConsumedG);
    const adjustedCalorieBudget = state.nutrition.calorieTarget + (state.fitness.estimatedCaloriesBurned > 0 ? Math.round(state.fitness.estimatedCaloriesBurned * 0.7) : 0);
    const hydrationProgressPct = Math.min(100, Math.round((state.nutrition.waterConsumedMl / state.nutrition.waterTargetMl) * 100));

    let status: HealthLoopInsight["status"] = "BALANCED";
    let headline = "Health loop in harmony 🌿";
    let summary = `Your daily nutrition is well-aligned with your activity. Keep up the steady cadence!`;
    let postWorkoutNutritionAdvice = "";
    let nextWorkoutAdaptation = "";

    // 1. Fitness completed context
    if (state.fitness.workoutCompleted) {
      if (proteinGap > 25) {
        headline = `Post-Workout Refuel Needed ⚡`;
        summary = `You smashed a ${state.fitness.durationMinutes}-minute ${state.fitness.workoutTitle || "session"} (burning ~${state.fitness.estimatedCaloriesBurned} kcal). You're currently ${proteinGap}g short of protein to repair muscle tissue.`;
        postWorkoutNutritionAdvice = `Consider a high-protein dinner like Paneer Bhurji with 2 Rotis or a Whey Protein shake with Curd.`;
        status = "NEEDS_ATTENTION";
      } else {
        headline = `Awesome Training & Recovery Day! 🔥`;
        summary = `Great job logging your workout and hitting your protein targets. Your muscles have all the amino acids required for optimal synthesis.`;
        postWorkoutNutritionAdvice = `Maintain hydration with fresh buttermilk or water before bed.`;
        status = "OPTIMAL";
      }
    } else {
      // Workout not yet done
      if (state.fitness.readinessScore >= 75) {
        nextWorkoutAdaptation = `Your readiness is ${state.fitness.readinessScore}/100. You have great energy stored up for a progressive training session today!`;
      } else {
        nextWorkoutAdaptation = `Readiness is at ${state.fitness.readinessScore}/100. A gentle active recovery walk or restorative mobility session is recommended.`;
      }
    }

    // 2. Sleep penalty
    if (state.sleep.sleepScore < 60) {
      summary += ` Recorded sleep (${state.sleep.durationHours}h) was below target (${state.sleep.targetHours}h). Caloric cravings may be slightly elevated due to ghrelin balance.`;
    }

    // 3. Playful scenario / gamification
    const playfulScenarios = [
      { title: "Superhero Charge ⚡", scenario: "Fueling up for greatness", badgeEmoji: "🦸" },
      { title: "Dragon Slaying Pump 🐉", scenario: "Muscles forged in fire", badgeEmoji: "⚔️" },
      { title: "Zen Forest Cadence 🍃", scenario: "Smooth, clean metabolic flow", badgeEmoji: "🧘" },
      { title: "Rocket Fuel Mode 🚀", scenario: "High efficiency protein burn", badgeEmoji: "🎯" }
    ];
    const playfulCheckIn = state.fitness.workoutCompleted 
      ? playfulScenarios[1]
      : (state.fitness.readinessScore >= 80 ? playfulScenarios[3] : playfulScenarios[2]);

    return {
      status,
      headline,
      summary,
      postWorkoutNutritionAdvice,
      nextWorkoutAdaptation,
      playfulCheckIn,
      connectedMetrics: {
        adjustedCalorieBudget,
        proteinGapG: proteinGap,
        hydrationProgressPct,
      }
    };
  }
}

