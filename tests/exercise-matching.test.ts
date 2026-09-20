import { describe, it, expect } from "vitest";
import { DuplicateDetector } from "../services/fitness/matching/DuplicateDetector";
import { ExerciseMatcher } from "../services/fitness/matching/ExerciseMatcher";
import { FreeExerciseDBMapper } from "../services/fitness/providers/free-exercise-db/FreeExerciseDBMapper";

describe("Duplicate Detector & Matching Engine Tests", () => {
  const ex1 = FreeExerciseDBMapper.toCanonical({
    id: "Barbell_Bench_Press",
    name: "Barbell Bench Press",
    equipment: "barbell",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps"],
  });

  const ex2 = FreeExerciseDBMapper.toCanonical({
    id: "0026",
    name: "Barbell Bench Press",
    equipment: "barbell",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps"],
  });

  it("calculates high match confidence score (>=0.85) for identical exercises across providers", () => {
    const confidence = DuplicateDetector.computeMatchConfidence(ex1, ex2);
    expect(confidence).toBeGreaterThanOrEqual(0.85);
  });

  it("merges high-confidence matches under single canonical exercise with multi-source records", () => {
    const merged = ExerciseMatcher.mergeProviderDatasets([ex1], [ex2]);
    expect(merged.canonicalList.length).toBe(1);
    expect(merged.canonicalList[0].mergedSources.length).toBeGreaterThanOrEqual(1);
  });
});