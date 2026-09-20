export interface PerformanceInput {
  exerciseId: string;
  targetSets: number;
  targetReps: number;
  completedSets: number;
  completedReps: number;
  previousWeightKg: number;
  rpe?: number; // Rate of Perceived Exertion (1 - 10)
}

export interface ProgressionRecommendation {
  exerciseId: string;
  previousWeightKg: number;
  previousReps: number;
  recommendedWeightKg: number;
  recommendedReps: number;
  action: "INCREASE_LOAD" | "MAINTAIN_LOAD" | "DELOAD";
  reasoning: string;
}

export class ProgressiveOverloadEngine {
  /**
   * Calculates deterministic overload recommendations based on performance metrics and RPE.
   */
  public static calculateProgression(input: PerformanceInput): ProgressionRecommendation {
    const isRepsAchieved = input.completedReps >= input.targetReps;
    const isSetsAchieved = input.completedSets >= input.targetSets;
    const rpe = input.rpe !== undefined ? input.rpe : 8;

    // Bodyweight exercise special handling
    if (input.previousWeightKg === 0) {
      if (isRepsAchieved && isSetsAchieved && rpe <= 8) {
        return {
          exerciseId: input.exerciseId,
          previousWeightKg: 0,
          previousReps: input.completedReps,
          recommendedWeightKg: 0,
          recommendedReps: input.targetReps + 2,
          action: "INCREASE_LOAD",
          reasoning: `Target reps (${input.targetReps}) achieved easily at RPE ${rpe}. Recommended rep progression: +2 reps.`,
        };
      }
      return {
        exerciseId: input.exerciseId,
        previousWeightKg: 0,
        previousReps: input.completedReps,
        recommendedWeightKg: 0,
        recommendedReps: input.targetReps,
        action: "MAINTAIN_LOAD",
        reasoning: `Maintain current bodyweight rep target (${input.targetReps}) to build form consistency.`,
      };
    }

    // Weighted exercise progression
    if (isRepsAchieved && isSetsAchieved && rpe <= 8) {
      const loadIncrementKg = 2.5;
      return {
        exerciseId: input.exerciseId,
        previousWeightKg: input.previousWeightKg,
        previousReps: input.completedReps,
        recommendedWeightKg: input.previousWeightKg + loadIncrementKg,
        recommendedReps: input.targetReps,
        action: "INCREASE_LOAD",
        reasoning: `Target reps (${input.targetReps}) achieved at low RPE (${rpe}). Recommended progression: +${loadIncrementKg} kg.`,
      };
    }

    if (rpe >= 9.5 || input.completedReps < Math.round(input.targetReps * 0.7)) {
      const deloadWeight = Math.max(0, Math.round(input.previousWeightKg * 0.9 * 2) / 2);
      return {
        exerciseId: input.exerciseId,
        previousWeightKg: input.previousWeightKg,
        previousReps: input.completedReps,
        recommendedWeightKg: deloadWeight,
        recommendedReps: input.targetReps,
        action: "DELOAD",
        reasoning: `High perceived exertion (RPE ${rpe}) or missed reps. Temporary 10% deload to ${deloadWeight} kg for recovery.`,
      };
    }

    return {
      exerciseId: input.exerciseId,
      previousWeightKg: input.previousWeightKg,
      previousReps: input.completedReps,
      recommendedWeightKg: input.previousWeightKg,
      recommendedReps: input.targetReps,
      action: "MAINTAIN_LOAD",
      reasoning: `Maintain load at ${input.previousWeightKg} kg to solidify strength before increasing resistance.`,
    };
  }
}
