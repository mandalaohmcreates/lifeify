import { describe, it, expect } from "vitest";
import { ExerciseDBMapper } from "../services/fitness/providers/exercisedb/ExerciseDBMapper";
import { ExerciseDBValidator } from "../services/fitness/providers/exercisedb/ExerciseDBValidator";
import { ExerciseService } from "../services/fitness/ExerciseService";
import { AdaptiveExerciseEngine } from "../lib/fitness/adaptive-exercise-engine";

describe("ExerciseDB Integration & Abstraction Layer Tests", () => {
  // ── 1. Validator ──
  it("validates incoming ExerciseDB records accurately", () => {
    const validRecord = { id: "0026", name: "Barbell Bench Press" };
    const invalidRecord = { id: "" };

    expect(ExerciseDBValidator.validate(validRecord).valid).toBe(true);
    expect(ExerciseDBValidator.validate(invalidRecord).valid).toBe(false);
  });

  // ── 2. Canonical Mapper Transformation ──
  it("transforms raw ExerciseDB records to LifeifyExercise model without leaking raw fields", () => {
    const raw = {
      id: "0026",
      name: "Barbell Bench Press",
      target: "chest",
      secondaryMuscles: ["triceps", "shoulders"],
      equipment: "barbell",
      bodyPart: "chest",
      instructions: ["Lie back on bench", "Press barbell"],
    };

    const canonical = ExerciseDBMapper.toCanonical(raw);

    expect(canonical.id).toBe("barbell-bench-press");
    expect(canonical.externalId).toBe("0026");
    expect(canonical.source).toBe("EXERCISE_DB");
    expect(canonical.canonicalName).toBe("Barbell Bench Press");
    expect(canonical.primaryMuscles).toContain("PECTORALIS_MAJOR");
    expect(canonical.secondaryMuscles).toContain("TRICEPS");
    expect(canonical.equipment).toContain("BARBELL");
    expect(canonical.exerciseFamily).toBe("CHEST_HORIZONTAL_PRESS");
    expect(canonical.media[0].licenseStatus).toBe("VERIFIED");
  });

  // ── 3. ExerciseService Search & Caching ──
  it("searches exercises via ExerciseService and caches responses", async () => {
    const results = await ExerciseService.searchExercises({ q: "bench" });
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].canonicalName.toLowerCase()).toContain("bench");

    // Second call should hit memory cache instantly
    const cachedResults = await ExerciseService.searchExercises({ q: "bench" });
    expect(cachedResults).toEqual(results);
  });

  // ── 4. Exercise Alternatives & Adaptive Engine ──
  it("finds exercise alternatives within the same movement family", async () => {
    const alternatives = await ExerciseService.getExerciseAlternatives("barbell-bench");
    expect(Array.isArray(alternatives)).toBe(true);
  });

  it("evaluates adaptive exercise substitution seamlessly", () => {
    const adaptation = AdaptiveExerciseEngine.selectSubstitution({
      trigger: "EQUIPMENT_UNAVAILABLE",
      currentExerciseId: "barbell-bench",
      userEquipment: ["dumbbell", "bench"],
      userGoal: "HYPERTROPHY",
      fitnessLevel: "INTERMEDIATE",
    });

    expect(adaptation).not.toBeNull();
    expect(adaptation?.replacementExercise).toBeDefined();
    expect(adaptation?.userNotificationMessage).toBeDefined();
  });
});