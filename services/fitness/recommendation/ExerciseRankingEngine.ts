import { LifeifyExercise, NormalizedEquipmentId } from "../types";
import { ExerciseSubstitutionEngine } from "./ExerciseSubstitutionEngine";

export interface RankedSubstitution {
  exercise: LifeifyExercise;
  score: number;
  reason: string;
}

export class ExerciseRankingEngine {
  static rankAlternatives(
    targetExercise: LifeifyExercise,
    catalog: LifeifyExercise[],
    availableEquipment: NormalizedEquipmentId[] = ["BODYWEIGHT", "DUMBBELL", "BARBELL", "BENCH"],
    userGoal: string = "Strength",
    limit: number = 5
  ): RankedSubstitution[] {
    const scoredList: RankedSubstitution[] = [];

    catalog.forEach((candidate) => {
      if (candidate.id === targetExercise.id) return;
      const score = ExerciseSubstitutionEngine.calculateScore(
        targetExercise,
        candidate,
        availableEquipment,
        userGoal
      );

      let reason = "Same muscle group & movement pattern";
      if (candidate.equipment.includes("BODYWEIGHT")) reason = "Zero-equipment home alternative";
      else if (candidate.exerciseFamily === targetExercise.exerciseFamily) reason = "Direct family match";

      scoredList.push({ exercise: candidate, score, reason });
    });

    return scoredList.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}