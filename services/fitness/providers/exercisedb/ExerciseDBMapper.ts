import { RawExerciseDBItem } from "./ExerciseDBValidator";
import { LifeifyExercise, ExerciseMedia, ExerciseSourceRecord } from "../../types";
import { MuscleNormalizer } from "../../normalization/MuscleNormalizer";
import { EquipmentNormalizer } from "../../normalization/EquipmentNormalizer";
import { ExerciseNameNormalizer } from "../../normalization/ExerciseNameNormalizer";
import { MovementNormalizer } from "../../normalization/MovementNormalizer";

export class ExerciseDBMapper {
  static toCanonical(raw: RawExerciseDBItem): LifeifyExercise {
    const rawId = raw.exerciseId || raw.id || "0000";
    const rawName = raw.name || "Exercise";
    const { canonicalName, displayName, slug } = ExerciseNameNormalizer.normalize(rawName);

    const targetMuscles = Array.isArray(raw.targetMuscles)
      ? raw.targetMuscles
      : typeof raw.targetMuscles === "string"
      ? [raw.targetMuscles]
      : raw.target
      ? [raw.target]
      : [raw.bodyPart || "chest"];

    const secondaryList = Array.isArray(raw.secondaryMuscles)
      ? raw.secondaryMuscles
      : typeof raw.secondaryMuscles === "string"
      ? [raw.secondaryMuscles]
      : [];

    const equipmentList = Array.isArray(raw.equipments)
      ? raw.equipments
      : typeof raw.equipments === "string"
      ? [raw.equipments]
      : [raw.equipment || "bodyweight"];

    const primaryMuscles = MuscleNormalizer.normalizeArray(targetMuscles);
    const secondaryMuscles = MuscleNormalizer.normalizeArray(secondaryList);
    const equipment = EquipmentNormalizer.normalizeArray(equipmentList);

    const { movementPattern, exerciseFamily } = MovementNormalizer.classifyMovement(
      canonicalName,
      primaryMuscles,
      raw.bodyPart || ""
    );

    const EXERCISEDB_GIF_BASE = "https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs";
    const gifUrl = raw.gifUrl && typeof raw.gifUrl === "string" && raw.gifUrl.startsWith("http")
      ? raw.gifUrl
      : `${EXERCISEDB_GIF_BASE}/${rawId}.gif`;

    const media: ExerciseMedia[] = [
      {
        id: `exdb_media_${rawId}`,
        exerciseId: slug,
        provider: "EXERCISE_DB",
        type: "GIF",
        url: gifUrl,
        licenseStatus: "VERIFIED",
        attributionRequired: true,
        attributionText: "Dataset courtesy of ExerciseDB (ExerciseDB/exercisedb-api)",
        isActive: true,
      },
    ];

    const sourceRecord: ExerciseSourceRecord = {
      id: `exdb_source_${rawId}`,
      exerciseId: slug,
      provider: "EXERCISE_DB",
      providerName: "ExerciseDB",
      externalId: rawId,
      originalName: rawName,
      sourceUrl: `https://github.com/ExerciseDB/exercisedb-api/tree/main/gifs/${rawId}.gif`,
      rawMetadata: raw as any,
      licenseStatus: "VERIFIED",
      createdAt: new Date().toISOString(),
    };

    const instructionsArray = Array.isArray(raw.instructions)
      ? raw.instructions
      : typeof raw.instructions === "string"
      ? [raw.instructions]
      : [];

    return {
      id: slug,
      externalId: rawId,
      source: "EXERCISE_DB",
      sourceName: "ExerciseDB",
      sourceUrl: `https://github.com/ExerciseDB/exercisedb-api/tree/main/gifs/${rawId}.gif`,
      canonicalName,
      displayName,
      slug,
      exerciseFamily,
      movementPattern,
      exerciseType: raw.exerciseType || "Strength",
      bodyParts: [raw.bodyPart || "General"],
      primaryMuscles,
      secondaryMuscles,
      equipment,
      difficulty: "Intermediate",
      instructions: instructionsArray,
      tips: ["Maintain steady tempo and proper alignment throughout set."],
      goals: ["Hypertrophy", "Strength"],
      mechanics: "COMPOUND",
      forceType: "PUSH",
      unilateral: rawName.toLowerCase().includes("single") || rawName.toLowerCase().includes("one arm"),
      compound: true,
      variations: [],
      relatedExercises: [],
      media,
      sources: [sourceRecord],
      attribution: {
        provider: "ExerciseDB",
        externalId: rawId,
        license: "VERIFIED",
        text: "Data provided by ExerciseDB (ExerciseDB/exercisedb-api)",
      },
      licenseStatus: "VERIFIED",
      sourceMetadata: raw as any,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}