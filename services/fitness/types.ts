/**
 * services/fitness/types.ts
 * Canonical Lifeify Exercise Data Models & Standardized Taxonomies
 */

export type LicenseStatus = "VERIFIED_COMMERCIAL" | "AGPL_STREAMING" | "OPEN_DATA" | "PENDING_REVIEW";

export type ExerciseMediaType = "IMAGE" | "GIF" | "VIDEO" | "GLB" | "GLTF" | "FBX";

export interface ExerciseMedia {
  id: string;
  exerciseId: string;
  source: string;
  type: ExerciseMediaType;
  url: string;
  thumbnailUrl?: string;
  licenseStatus: LicenseStatus;
  isPrimary: boolean;
  createdAt?: string;
}

export type ExerciseRelationshipType =
  | "RELATED"
  | "SIMILAR"
  | "VARIATION"
  | "ALTERNATIVE"
  | "PROGRESSION"
  | "REGRESSION";

export interface ExerciseRelationship {
  relatedExerciseId: string;
  relationshipType: ExerciseRelationshipType;
  confidence: number; // 0.0 - 1.0
  notes?: string;
}

export type ExerciseFamilyId =
  | "CHEST_HORIZONTAL_PRESS"
  | "CHEST_INCLINE_PRESS"
  | "CHEST_FLY"
  | "VERTICAL_PULL"
  | "HORIZONTAL_PULL"
  | "KNEE_DOMINANT"
  | "HIP_HINGE"
  | "QUAD_ISOLATION"
  | "HAMSTRING_ISOLATION"
  | "BICEP_CURL"
  | "TRICEP_EXTENSION"
  | "SHOULDER_PRESS"
  | "LATERAL_RAISE"
  | "CORE_FLEXION"
  | "CORE_ANTI_EXTENSION"
  | "CORE_ROTATION";

export type NormalizedMuscleId =
  | "pectoralis_major"
  | "pectoralis_minor"
  | "latissimus_dorsi"
  | "trapezius"
  | "rhomboids"
  | "erector_spinae"
  | "anterior_deltoid"
  | "lateral_deltoid"
  | "posterior_deltoid"
  | "biceps"
  | "brachialis"
  | "triceps"
  | "forearms"
  | "rectus_abdominis"
  | "obliques"
  | "transverse_abdominis"
  | "quadriceps"
  | "hamstrings"
  | "glutes"
  | "adductors"
  | "abductors"
  | "calves"
  | "neck_muscles";

export type NormalizedEquipmentId =
  | "bodyweight"
  | "barbell"
  | "dumbbell"
  | "kettlebell"
  | "cable"
  | "machine"
  | "smith_machine"
  | "resistance_band"
  | "bench"
  | "pull_up_bar"
  | "dip_station"
  | "medicine_ball"
  | "stability_ball"
  | "none";

export interface LifeifyExercise {
  id: string; // e.g. "life_ex_001" or canonical slug
  externalId: string; // e.g. "exr_41n2hZZdH9uyYFGZ"
  source: string; // e.g. "exercisedb", "kinetic", "vital"
  canonicalName: string;
  slug: string;
  exerciseType: string; // "Strength", "Stretching", "Plyometrics", etc.
  bodyParts: string[];
  primaryMuscles: NormalizedMuscleId[];
  secondaryMuscles: NormalizedMuscleId[];
  equipment: NormalizedEquipmentId[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  familyId: ExerciseFamilyId;
  instructions: string[];
  tips: string[];
  variations: string[];
  relatedExercises: ExerciseRelationship[];
  media: ExerciseMedia[];
  sourceMetadata: Record<string, any>;
  licenseStatus: LicenseStatus;
  isManualOverride?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseSearchQuery {
  q?: string;
  muscle?: NormalizedMuscleId | string;
  equipment?: NormalizedEquipmentId | string;
  bodyPart?: string;
  exerciseType?: string;
  difficulty?: string;
  familyId?: ExerciseFamilyId;
  limit?: number;
  offset?: number;
}