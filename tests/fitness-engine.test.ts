import { describe, it, expect } from "vitest";
import { ExerciseService } from "../services/fitness/ExerciseService";
import { AdaptiveExerciseEngine } from "../lib/fitness/adaptive-exercise-engine";

describe("Lifeify Fitness Engine & Adaptive Substitution Tests", () => {
  it("resolves canonical exercise records through ExerciseService", async () => {
    const exercise = await ExerciseService.getExercise("barbell-bench");
    expect(exercise).not.toBeNull();
    expect(exercise?.canonicalName).toBe("Barbell Bench Press");
  });

  it("calculates progressive overload and adaptive substitutions", () => {
    const result = AdaptiveExerciseEngine.selectSubstitution({
      trigger: "PERFORMANCE_STAGNATION",
      currentExerciseId: "barbell-bench",
      userEquipment: ["dumbbell", "bench"],
      userGoal: "HYPERTROPHY",
      fitnessLevel: "INTERMEDIATE",
    });

    expect(result).not.toBeNull();
    expect(result?.replacementExercise.name).toContain("Dumbbell");
  });
});