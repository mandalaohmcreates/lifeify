import { describe, it, expect } from "vitest";
import { FreeExerciseDBValidator } from "../services/fitness/providers/free-exercise-db/FreeExerciseDBValidator";
import { FreeExerciseDBMapper } from "../services/fitness/providers/free-exercise-db/FreeExerciseDBMapper";
import { FreeExerciseDBAdapter } from "../services/fitness/providers/free-exercise-db/FreeExerciseDBAdapter";

describe("Free Exercise DB Integration & Adapter Tests", () => {
  const sampleRaw = {
    id: "Barbell_Bench_Press",
    name: "Barbell Bench Press",
    force: "push",
    level: "intermediate",
    mechanic: "compound",
    equipment: "barbell",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders"],
    instructions: [
      "Lie back on a flat bench.",
      "Using a medium-width grip, lift the bar from the rack and hold it straight over you.",
      "Lower the bar to your mid-chest.",
    ],
    category: "chest",
    images: ["Barbell_Bench_Press/0.jpg", "Barbell_Bench_Press/1.jpg"],
  };

  it("validates raw Free Exercise DB item structure", () => {
    const validated = FreeExerciseDBValidator.validate(sampleRaw);
    expect(validated).not.toBeNull();
    expect(validated?.id).toBe("Barbell_Bench_Press");
    expect(validated?.primaryMuscles).toContain("chest");
  });

  it("maps Free Exercise DB item to Lifeify canonical model with source attribution", () => {
    const canonical = FreeExerciseDBMapper.toCanonical(sampleRaw);
    expect(canonical.source).toBe("FREE_EXERCISE_DB");
    expect(canonical.sourceName).toBe("Free Exercise DB");
    expect(canonical.externalId).toBe("Barbell_Bench_Press");
    expect(canonical.canonicalName).toBe("Barbell Bench Press");
    expect(canonical.primaryMuscles).toContain("PECTORALIS_MAJOR");
    expect(canonical.secondaryMuscles).toContain("TRICEPS");
    expect(canonical.equipment).toContain("BARBELL");
    expect(canonical.sources[0].provider).toBe("FREE_EXERCISE_DB");
    expect(canonical.attribution.provider).toBe("Free Exercise DB");
  });

  it("adapts raw payload into LifeifyExercise", () => {
    const ex = FreeExerciseDBAdapter.adapt(sampleRaw);
    expect(ex).not.toBeNull();
    expect(ex?.movementPattern).toBe("HORIZONTAL_PUSH");
    expect(ex?.exerciseFamily).toBe("CHEST_HORIZONTAL_PRESS");
  });
});