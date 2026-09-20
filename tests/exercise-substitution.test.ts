import { describe, it, expect } from "vitest";
import { ExerciseSubstitutionEngine } from "../services/fitness/recommendation/ExerciseSubstitutionEngine";
import { ExerciseRankingEngine } from "../services/fitness/recommendation/ExerciseRankingEngine";
import { FreeExerciseDBMapper } from "../services/fitness/providers/free-exercise-db/FreeExerciseDBMapper";

describe("Deterministic Exercise Substitution & Ranking Engine Tests", () => {
  const bench = FreeExerciseDBMapper.toCanonical({
    id: "Barbell_Bench_Press",
    name: "Barbell Bench Press",
    equipment: "barbell",
    primaryMuscles: ["chest"],
  });

  const dumbbellBench = FreeExerciseDBMapper.toCanonical({
    id: "Dumbbell_Bench_Press",
    name: "Dumbbell Bench Press",
    equipment: "dumbbell",
    primaryMuscles: ["chest"],
  });

  const squat = FreeExerciseDBMapper.toCanonical({
    id: "Barbell_Squat",
    name: "Barbell Squat",
    equipment: "barbell",
    primaryMuscles: ["quadriceps"],
  });

  it("scores dumbbell bench press as high substitution candidate for barbell bench press", () => {
    const score = ExerciseSubstitutionEngine.calculateScore(bench, dumbbellBench, ["DUMBBELL", "BENCH"]);
    expect(score).toBeGreaterThan(0.70);
  });

  it("ranks candidates deterministically putting dumbbell bench above squat for bench replacement", () => {
    const ranked = ExerciseRankingEngine.rankAlternatives(bench, [dumbbellBench, squat], ["DUMBBELL", "BARBELL"]);
    expect(ranked[0].exercise.id).toBe(dumbbellBench.id);
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });
});