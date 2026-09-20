import { LifeifyExercise, NormalizedEquipmentId } from "../types";

export interface SubstitutionWeights {
  muscleMatch: number;      // 0.30
  movementMatch: number;    // 0.25
  goalCompatibility: number;// 0.15
  equipmentMatch: number;   // 0.10
  difficultyMatch: number;  // 0.10
  userPreference: number;   // 0.05
  mediaAvailability: number;// 0.05
}

export const DEFAULT_SUBSTITUTION_WEIGHTS: SubstitutionWeights = {
  muscleMatch: 0.30,
  movementMatch: 0.25,
  goalCompatibility: 0.15,
  equipmentMatch: 0.10,
  difficultyMatch: 0.10,
  userPreference: 0.05,
  mediaAvailability: 0.05,
};

export class ExerciseSubstitutionEngine {
  static calculateScore(
    currentExercise: LifeifyExercise,
    candidate: LifeifyExercise,
    userAvailableEquipment: NormalizedEquipmentId[] = [],
    userGoal: string = "Hypertrophy",
    weights: SubstitutionWeights = DEFAULT_SUBSTITUTION_WEIGHTS
  ): number {
    if (currentExercise.id === candidate.id) return 0.0;

    const p1 = new Set(currentExercise.primaryMuscles);
    const p2 = new Set(candidate.primaryMuscles);
    let muscleOverlap = 0;
    p1.forEach((m) => { if (p2.has(m)) muscleOverlap++; });
    const muscleMatch = p1.size > 0 ? muscleOverlap / Math.max(p1.size, p2.size) : 0.5;

    const movementMatch = currentExercise.movementPattern === candidate.movementPattern ? 1.0 : 
                         currentExercise.exerciseFamily === candidate.exerciseFamily ? 0.8 : 0.2;

    const goalMatch = candidate.goals.some((g) => g.toLowerCase().includes(userGoal.toLowerCase())) ? 1.0 : 0.7;

    const candidateEquip = candidate.equipment;
    const isEquipAvailable = candidateEquip.every((eq) => eq === "BODYWEIGHT" || userAvailableEquipment.includes(eq));
    const equipmentMatch = isEquipAvailable ? 1.0 : 0.3;

    const difficultyMatch = currentExercise.difficulty === candidate.difficulty ? 1.0 : 0.7;
    const userPref = 0.8; // Default neutral user preference factor
    const mediaAvail = candidate.media && candidate.media.length > 0 ? 1.0 : 0.5;

    const totalScore =
      muscleMatch * weights.muscleMatch +
      movementMatch * weights.movementMatch +
      goalMatch * weights.goalCompatibility +
      equipmentMatch * weights.equipmentMatch +
      difficultyMatch * weights.difficultyMatch +
      userPref * weights.userPreference +
      mediaAvail * weights.mediaAvailability;

    return Number(totalScore.toFixed(3));
  }
}