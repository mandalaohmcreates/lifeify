import { RawFreeExerciseDBItem } from "./FreeExerciseDBValidator";
import { LifeifyExercise, ExerciseMedia, ExerciseSourceRecord } from "../../types";
import { MuscleNormalizer } from "../../normalization/MuscleNormalizer";
import { EquipmentNormalizer } from "../../normalization/EquipmentNormalizer";
import { ExerciseNameNormalizer } from "../../normalization/ExerciseNameNormalizer";
import { MovementNormalizer } from "../../normalization/MovementNormalizer";

export class FreeExerciseDBMapper {
  static toCanonical(raw: RawFreeExerciseDBItem): LifeifyExercise {
    const { canonicalName, displayName, slug } = ExerciseNameNormalizer.normalize(raw.name);
    const primaryMuscles = MuscleNormalizer.normalizeArray(raw.primaryMuscles || []);
    const secondaryMuscles = MuscleNormalizer.normalizeArray(raw.secondaryMuscles || []);
    const equipment = EquipmentNormalizer.normalizeArray(raw.equipment ? [raw.equipment] : ["bodyweight"]);

    const { movementPattern, exerciseFamily } = MovementNormalizer.classifyMovement(
      canonicalName,
      primaryMuscles,
      raw.category || ""
    );

    const difficultyMap: Record<string, "Beginner" | "Intermediate" | "Advanced"> = {
      beginner: "Beginner",
      intermediate: "Intermediate",
      expert: "Advanced",
      advanced: "Advanced",
    };
    const difficulty = difficultyMap[(raw.level || "").toLowerCase()] || "Intermediate";

    const FREE_DB_IMAGE_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";
    const media: ExerciseMedia[] = [];

    if (raw.images && raw.images.length > 0) {
      raw.images.forEach((img, idx) => {
        media.push({
          id: `fedb_media_${raw.id}_${idx}`,
          exerciseId: slug,
          provider: "FREE_EXERCISE_DB",
          type: "IMAGE",
          url: img.startsWith("http") ? img : `${FREE_DB_IMAGE_BASE}/${raw.id}/${img}`,
          licenseStatus: "VERIFIED",
          attributionRequired: true,
          attributionText: "Dataset courtesy of yuhonas/free-exercise-db under Open License",
          isActive: true,
        });
      });
    } else {
      media.push({
        id: `fedb_media_${raw.id}_0`,
        exerciseId: slug,
        provider: "FREE_EXERCISE_DB",
        type: "IMAGE",
        url: `${FREE_DB_IMAGE_BASE}/${raw.id}/0.jpg`,
        licenseStatus: "VERIFIED",
        attributionRequired: true,
        attributionText: "Dataset courtesy of yuhonas/free-exercise-db",
        isActive: true,
      });
    }

    const sourceRecord: ExerciseSourceRecord = {
      id: `fedb_source_${raw.id}`,
      exerciseId: slug,
      provider: "FREE_EXERCISE_DB",
      providerName: "Free Exercise DB",
      externalId: raw.id,
      originalName: raw.name,
      sourceUrl: `https://github.com/yuhonas/free-exercise-db/tree/main/exercises/${raw.id}`,
      rawMetadata: raw as any,
      licenseStatus: "VERIFIED",
      createdAt: new Date().toISOString(),
    };

    return {
      id: slug,
      externalId: raw.id,
      source: "FREE_EXERCISE_DB",
      sourceName: "Free Exercise DB",
      sourceUrl: `https://github.com/yuhonas/free-exercise-db/tree/main/exercises/${raw.id}`,
      canonicalName,
      displayName,
      slug,
      exerciseFamily,
      movementPattern,
      exerciseType: raw.category || "Strength",
      bodyParts: [raw.category || "General"],
      primaryMuscles,
      secondaryMuscles,
      equipment,
      difficulty,
      instructions: raw.instructions || [],
      tips: ["Keep core engaged and maintain stable breathing throughout motion."],
      goals: ["Strength", "Hypertrophy"],
      mechanics: raw.mechanic?.toUpperCase() === "COMPOUND" ? "COMPOUND" : "ISOLATION",
      forceType: raw.force?.toUpperCase() === "PUSH" ? "PUSH" : raw.force?.toUpperCase() === "PULL" ? "PULL" : "PUSH",
      unilateral: raw.name.toLowerCase().includes("single") || raw.name.toLowerCase().includes("one arm"),
      compound: raw.mechanic?.toLowerCase() === "compound",
      variations: [],
      relatedExercises: [],
      media,
      sources: [sourceRecord],
      attribution: {
        provider: "Free Exercise DB",
        externalId: raw.id,
        license: "VERIFIED",
        text: "Data provided by Free Exercise DB (yuhonas/free-exercise-db)",
      },
      licenseStatus: "VERIFIED",
      sourceMetadata: raw as any,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}