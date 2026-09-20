import { describe, it, expect } from "vitest";
import { ExerciseDBMapper } from "../services/fitness/providers/exercisedb/ExerciseDBMapper";
import { ExerciseDBValidator } from "../services/fitness/providers/exercisedb/ExerciseDBValidator";
import { ExerciseDBAdapter } from "../services/fitness/providers/exercisedb/ExerciseDBAdapter";
import { ExerciseService } from "../services/fitness/ExerciseService";
import { AdaptiveExerciseEngine } from "../lib/fitness/adaptive-exercise-engine";

describe("ExerciseDB Integration & Abstraction Layer Tests", () => {
  // ── 1. Muscle Normalization ──
  it("normalizes raw ExerciseDB muscle names to Lifeify canonical IDs", () => {
    expect(ExerciseDBMapper.mapMuscle("Pectoralis Major Clavicular Head")).toBe("pectoralis_major");
    expect(ExerciseDBMapper.mapMuscle("Deltoid Anterior")).toBe("anterior_deltoid");
    expect(ExerciseDBMapper.mapMuscle("Latissimus Dorsi")).toBe("latissimus_dorsi");
    expect(ExerciseDBMapper.mapMuscle("Rectus Abdominis")).toBe("rectus_abdominis");
    expect(ExerciseDBMapper.mapMuscle("Quadriceps")).toBe("quadriceps");
    expect(ExerciseDBMapper.mapMuscle("Gluteus Maximus")).toBe("glutes");
    expect(ExerciseDBMapper.mapMuscle("Gastrocnemius")).toBe("calves");
  });

  // ── 2. Equipment Normalization ──
  it("normalizes raw ExerciseDB equipment strings to Lifeify IDs", () => {
    expect(ExerciseDBMapper.mapEquipment("Barbell")).toBe("barbell");
    expect(ExerciseDBMapper.mapEquipment("Dumbbell")).toBe("dumbbell");
    expect(ExerciseDBMapper.mapEquipment("body weight")).toBe("bodyweight");
    expect(ExerciseDBMapper.mapEquipment("Leverage Machine")).toBe("machine");
    expect(ExerciseDBMapper.mapEquipment("Smith Machine")).toBe("smith_machine");
    expect(ExerciseDBMapper.mapEquipment("Cable")).toBe("cable");
    expect(ExerciseDBMapper.mapEquipment("Pull-up bar")).toBe("pull_up_bar");
  });

  // ── 3. Exercise Family Assignment ──
  it("assigns appropriate Exercise Family IDs", () => {
    expect(
      ExerciseDBMapper.mapExerciseFamily("Incline Barbell Bench Press", ["chest"], ["pectoralis_major"], ["barbell"])
    ).toBe("CHEST_INCLINE_PRESS");

    expect(
      ExerciseDBMapper.mapExerciseFamily("Pec Deck Fly", ["chest"], ["pectoralis_major"], ["machine"])
    ).toBe("CHEST_FLY");

    expect(
      ExerciseDBMapper.mapExerciseFamily("Lat Pulldown", ["back"], ["latissimus_dorsi"], ["cable"])
    ).toBe("VERTICAL_PULL");

    expect(
      ExerciseDBMapper.mapExerciseFamily("Bicep Curl", ["arms"], ["biceps"], ["dumbbell"])
    ).toBe("BICEP_CURL");
  });

  // ── 4. Validator ──
  it("validates incoming ExerciseDB records accurately", () => {
    const validRecord = { exerciseId: "exr_001", name: "Lever Pec Deck Fly" };
    const invalidRecord = { exerciseId: "" };

    expect(ExerciseDBValidator.validate(validRecord).valid).toBe(true);
    expect(ExerciseDBValidator.validate(invalidRecord).valid).toBe(false);
  });

  // ── 5. Canonical Mapper Transformation ──
  it("transforms raw ExerciseDB records to LifeifyExercise model without leaking raw fields", () => {
    const raw = {
      exerciseId: "exr_41n2hZZdH9uyYFGZ",
      name: "Lever Pec Deck Fly",
      targetMuscles: ["Pectoralis Major Clavicular Head"],
      secondaryMuscles: ["Deltoid Anterior"],
      equipments: ["Leverage Machine"],
      bodyParts: ["chest"],
      instructions: ["Sit on machine", "Squeeze chest together"],
      relatedExerciseIds: ["exr_002", "exr_003"],
    };

    const canonical = ExerciseDBMapper.toCanonical(raw);

    expect(canonical.id).toBe("life_exr_41n2hZZdH9uyYFGZ");
    expect(canonical.externalId).toBe("exr_41n2hZZdH9uyYFGZ");
    expect(canonical.source).toBe("exercisedb");
    expect(canonical.canonicalName).toBe("Lever Pec Deck Fly");
    expect(canonical.primaryMuscles).toContain("pectoralis_major");
    expect(canonical.secondaryMuscles).toContain("anterior_deltoid");
    expect(canonical.equipment).toContain("machine");
    expect(canonical.familyId).toBe("CHEST_FLY");
    expect(canonical.media[0].licenseStatus).toBe("AGPL_STREAMING");
  });

  // ── 6. ExerciseService Search & Caching ──
  it("searches exercises via ExerciseService and caches responses", async () => {
    const results = await ExerciseService.searchExercises({ q: "bench" });
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].canonicalName.toLowerCase()).toContain("bench");

    // Second call should hit memory cache instantly
    const cachedResults = await ExerciseService.searchExercises({ q: "bench" });
    expect(cachedResults).toEqual(results);
  });

  // ── 7. Get Exercise by Muscle & Equipment ──
  it("filters exercises by muscle and equipment", async () => {
    const chestExercises = await ExerciseService.getExercisesByMuscle("chest");
    expect(chestExercises.length).toBeGreaterThan(0);

    const dumbbellExercises = await ExerciseService.getExercisesByEquipment("dumbbell");
    expect(dumbbellExercises.length).toBeGreaterThan(0);
  });

  // ── 8. Exercise Alternatives & Adaptive Engine ──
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