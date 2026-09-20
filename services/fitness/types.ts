/**
 * services/fitness/types.ts
 * Canonical Lifeify Multi-Source Exercise Data Models & Standardized Taxonomies
 */

export type LicenseStatus = "VERIFIED" | "REVIEW_REQUIRED" | "RESTRICTED" | "UNKNOWN";

export type ExerciseProviderSource = "EXERCISE_DB" | "FREE_EXERCISE_DB" | "LIFEIFY" | "ADMIN";

export type ExerciseMediaType = "IMAGE" | "GIF" | "VIDEO" | "MP4" | "GLB" | "GLTF" | "FBX" | "LOTTIE";

export interface ExerciseMedia {
  id: string;
  exerciseId: string;
  provider: ExerciseProviderSource;
  type: ExerciseMediaType;
  url: string;
  thumbnailUrl?: string;
  licenseStatus: LicenseStatus;
  attributionRequired: boolean;
  attributionText?: string;
  isPrimary?: boolean;
  isActive: boolean;
  createdAt?: string;
}

export type ExerciseRelationshipType =
  | "VARIATION_OF"
  | "ALTERNATIVE_TO"
  | "PROGRESSION_OF"
  | "REGRESSION_OF"
  | "SIMILAR_TO"
  | "EQUIPMENT_ALTERNATIVE"
  | "HOME_ALTERNATIVE"
  | "GYM_ALTERNATIVE";

export interface ExerciseRelationship {
  relatedExerciseId: string;
  relationshipType: ExerciseRelationshipType;
  confidence: number; // 0.0 - 1.0
  notes?: string;
}

export type ExerciseFamilyId =
  | "CHEST_HORIZONTAL_PRESS"
  | "CHEST_INCLINE_PRESS"
  | "CHEST_DECLINE_PRESS"
  | "CHEST_FLY"
  | "VERTICAL_PUSH"
  | "VERTICAL_PULL"
  | "HORIZONTAL_PULL"
  | "KNEE_DOMINANT"
  | "HIP_HINGE"
  | "SQUAT"
  | "LUNGE"
  | "BICEPS_CURL"
  | "TRICEPS_EXTENSION"
  | "SHOULDER_PRESS"
  | "LATERAL_RAISE"
  | "REAR_DELT"
  | "CALF_RAISE"
  | "CORE_FLEXION"
  | "CORE_ANTI_EXTENSION"
  | "CORE_ROTATION"
  | "CORE_ANTI_ROTATION";

export type MovementPatternId =
  | "HORIZONTAL_PUSH"
  | "HORIZONTAL_PULL"
  | "VERTICAL_PUSH"
  | "VERTICAL_PULL"
  | "SQUAT"
  | "HINGE"
  | "LUNGE"
  | "CARRY"
  | "ROTATION"
  | "ANTI_ROTATION"
  | "FLEXION"
  | "EXTENSION"
  | "ABDUCTION"
  | "ADDUCTION";

export type NormalizedMuscleId =
  | "PECTORALIS_MAJOR"
  | "PECTORALIS_MINOR"
  | "LATISSIMUS_DORSI"
  | "TRAPEZIUS"
  | "RHOMBOIDS"
  | "ERECTOR_SPINAE"
  | "ANTERIOR_DELTOID"
  | "LATERAL_DELTOID"
  | "POSTERIOR_DELTOID"
  | "BICEPS"
  | "BRACHIALIS"
  | "TRICEPS"
  | "FOREARMS"
  | "RECTUS_ABDOMINIS"
  | "OBLIQUES"
  | "TRANSVERSE_ABDOMINIS"
  | "QUADRICEPS"
  | "HAMSTRINGS"
  | "GLUTES"
  | "ADDUCTORS"
  | "ABDUCTORS"
  | "CALVES"
  | "NECK_MUSCLES";

export type NormalizedEquipmentId =
  | "BODYWEIGHT"
  | "DUMBBELL"
  | "BARBELL"
  | "CABLE"
  | "MACHINE"
  | "SMITH_MACHINE"
  | "KETTLEBELL"
  | "RESISTANCE_BAND"
  | "BENCH"
  | "PULL_UP_BAR"
  | "EZ_BAR"
  | "MEDICINE_BALL"
  | "TRX"
  | "OTHER";

export interface ExerciseSourceRecord {
  id: string;
  exerciseId: string;
  provider: ExerciseProviderSource;
  providerName: string;
  externalId: string;
  originalName: string;
  sourceUrl: string;
  rawMetadata: Record<string, any>;
  licenseStatus: LicenseStatus;
  createdAt: string;
}

export interface LifeifyExercise {
  id: string; // Canonical slug e.g. "barbell-bench-press"
  externalId: string; // Primary external ID
  source: ExerciseProviderSource; // Primary provider e.g. "EXERCISE_DB", "FREE_EXERCISE_DB"
  sourceName: string; // e.g. "ExerciseDB", "Free Exercise DB"
  sourceUrl: string;
  canonicalName: string;
  displayName: string;
  slug: string;
  exerciseFamily: ExerciseFamilyId;
  familyId?: ExerciseFamilyId;
  movementPattern: MovementPatternId;
  exerciseType: string;
  bodyParts: string[];
  primaryMuscles: NormalizedMuscleId[];
  secondaryMuscles: NormalizedMuscleId[];
  equipment: NormalizedEquipmentId[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  instructions: string[];
  tips: string[];
  goals: string[];
  mechanics?: "COMPOUND" | "ISOLATION";
  forceType?: "PUSH" | "PULL" | "STATIC";
  unilateral?: boolean;
  compound?: boolean;
  variations: string[];
  relatedExercises: ExerciseRelationship[];
  media: ExerciseMedia[];
  sources: ExerciseSourceRecord[];
  attribution: {
    provider: string;
    externalId: string;
    license: LicenseStatus;
    text: string;
  };
  licenseStatus: LicenseStatus;
  sourceMetadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseSearchQuery {
  q?: string;
  provider?: ExerciseProviderSource | "ALL";
  muscle?: NormalizedMuscleId | string;
  secondaryMuscle?: NormalizedMuscleId | string;
  equipment?: NormalizedEquipmentId | string;
  bodyPart?: string;
  exerciseType?: string;
  difficulty?: string;
  familyId?: ExerciseFamilyId;
  movementPattern?: MovementPatternId;
  limit?: number;
  offset?: number;
}