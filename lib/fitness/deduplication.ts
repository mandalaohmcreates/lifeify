import { normalizeMuscleName, normalizeEquipmentName } from "./taxonomy";

export interface ExerciseRawInput {
  name: string;
  equipment: string;
  movementPattern?: string;
  bodyPart?: string;
  primaryMuscle: string;
  secondaryMuscles?: string[];
}

/**
 * Computes a deterministic fingerprint hash string for intelligent exercise deduplication.
 */
export function computeExerciseFingerprint(input: ExerciseRawInput): string {
  // 1. Normalize name: strip parentheses, dashes, stop words, and sort words
  const cleanName = input.name
    .toLowerCase()
    .replace(/[\(\)\-\_\,\.]/g, " ")
    .replace(/\b(flat|standard|basic|exercise|chest|back|legs|arms|shoulders|with)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Sort remaining significant words alphabetically to handle word order variations
  // e.g., "barbell bench press" vs "bench press barbell"
  const sortedWords = cleanName.split(" ").filter(Boolean).sort().join("_");

  const normEquip = normalizeEquipmentName(input.equipment);
  const normMuscle = normalizeMuscleName(input.primaryMuscle);
  const normBodyPart = (input.bodyPart || "chest").trim().toLowerCase();

  return `${sortedWords}::${normEquip}::${normMuscle}::${normBodyPart}`;
}

/**
 * Checks if two exercise inputs are duplicate variants of the same canonical exercise.
 */
export function isDuplicateExercise(a: ExerciseRawInput, b: ExerciseRawInput): boolean {
  // Do NOT merge if movement patterns are materially different (e.g. Flat Bench vs Incline Bench)
  const nameA = a.name.toLowerCase();
  const nameB = b.name.toLowerCase();

  if (
    (nameA.includes("incline") && !nameB.includes("incline")) ||
    (!nameA.includes("incline") && nameB.includes("incline")) ||
    (nameA.includes("decline") && !nameB.includes("decline")) ||
    (!nameA.includes("decline") && nameB.includes("decline"))
  ) {
    return false; // Distinct movement patterns must remain separate!
  }

  const fpA = computeExerciseFingerprint(a);
  const fpB = computeExerciseFingerprint(b);

  return fpA === fpB;
}
