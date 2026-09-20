import { normalizeMuscleName, normalizeEquipmentName } from "../taxonomy";
import { computeExerciseFingerprint } from "../deduplication";

export interface CanonicalExerciseRecord {
  id: string;
  slug: string;
  canonicalName: string;
  displayName: string;
  aliases: string[];
  description: string;
  category: string;
  exerciseType: "Strength" | "Cardio" | "Flexibility" | "Stretching" | "Plyometrics";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  forceType: "Push" | "Pull" | "Static";
  mechanic: "Compound" | "Isolation";
  movementPattern: string;
  bodyPart: string;
  equipment: string;
  instructions: string[];
  coachingCues: string[];
  commonMistakes: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  mediaUrl: string;
  vitalMp4Url?: string;
  mediaType: "3D_R3F" | "MP4" | "GIF" | "IMAGE";
  freeExerciseDbUrl?: string;
  exerciseDbUrl?: string;
  workoutXEnriched?: boolean;
  licenseStatus: "VERIFIED_COMMERCIAL" | "PUBLIC_DOMAIN" | "REFERENCE_ONLY";
  sourcePriority: number;
  fingerprint: string;
}

// ── 1. PRIMARY STRUCTURED SOURCE: Kinetic Adapter ──
export class KineticAdapter {
  public static normalize(raw: any): CanonicalExerciseRecord {
    const primaryMuscle = normalizeMuscleName(raw.primaryMuscle || raw.target || "chest");
    const equipment = normalizeEquipmentName(raw.equipment || "barbell");
    const fp = computeExerciseFingerprint({
      name: raw.name,
      equipment,
      primaryMuscle,
      bodyPart: raw.bodyPart || "chest",
    });

    return {
      id: `kinetic-${raw.id || raw.name.toLowerCase().replace(/\s+/g, "-")}`,
      slug: raw.name.toLowerCase().replace(/\s+/g, "-"),
      canonicalName: raw.name,
      displayName: raw.name,
      aliases: raw.aliases || [raw.name],
      description: raw.description || `Canonical Kinetic Place exercise definition for ${raw.name}.`,
      category: raw.category || "Strength",
      exerciseType: "Strength",
      difficulty: raw.difficulty || "Intermediate",
      forceType: raw.forceType || "Push",
      mechanic: raw.mechanic || "Compound",
      movementPattern: raw.movementPattern || "Horizontal Push",
      bodyPart: raw.bodyPart || "Chest",
      equipment,
      instructions: raw.instructions || ["Perform exercise with controlled velocity."],
      coachingCues: raw.coachingCues || ["Maintain neutral spine alignment."],
      commonMistakes: raw.commonMistakes || ["Using momentum to lift weight."],
      primaryMuscles: [primaryMuscle],
      secondaryMuscles: (raw.secondaryMuscles || []).map(normalizeMuscleName),
      mediaUrl: `/fitness-assets/vital/free/animations/0051.mp4`,
      vitalMp4Url: `/fitness-assets/vital/free/animations/0051.mp4`,
      mediaType: "3D_R3F",
      freeExerciseDbUrl: `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${raw.id}/0.jpg`,
      exerciseDbUrl: `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${raw.id}.gif`,
      workoutXEnriched: true,
      licenseStatus: "VERIFIED_COMMERCIAL",
      sourcePriority: 1,
      fingerprint: fp,
    };
  }
}

// ── 2. VITAL ANIMATIONS ADAPTER (Imports Vital 50 Free Animations Pack) ──
export class VitalAnimationsAdapter {
  public static normalize(raw: any): CanonicalExerciseRecord {
    const primaryMuscle = normalizeMuscleName(raw.target || raw.bodyPart || "chest");
    const equipment = normalizeEquipmentName(raw.equipment || "bodyweight");
    const slug = raw.name ? raw.name.toLowerCase().replace(/\s+/g, "-") : `vital-${raw.id}`;
    const fp = computeExerciseFingerprint({
      name: raw.name || "Vital Exercise",
      equipment,
      primaryMuscle,
      bodyPart: raw.bodyPart || "chest",
    });

    const vitalId = String(raw.id).padStart(4, "0");

    return {
      id: `vital-${vitalId}`,
      slug,
      canonicalName: raw.name,
      displayName: raw.name,
      aliases: [raw.name],
      description: raw.description || `Vital Animations HD demonstration for ${raw.name}.`,
      category: raw.bodyPart || "Strength",
      exerciseType: raw.category === "cardio" ? "Cardio" : "Strength",
      difficulty: raw.difficulty === "beginner" ? "Beginner" : raw.difficulty === "intermediate" ? "Intermediate" : "Advanced",
      forceType: "Push",
      mechanic: "Compound",
      movementPattern: raw.bodyPart || "General Movement",
      bodyPart: raw.bodyPart || "Chest",
      equipment,
      instructions: raw.instructions || [],
      coachingCues: ["Maintain controlled tempo.", "Focus on target muscle contraction."],
      commonMistakes: ["Uncontrolled movement", "Using excessive momentum"],
      primaryMuscles: [primaryMuscle],
      secondaryMuscles: (raw.secondaryMuscles || []).map(normalizeMuscleName),
      mediaUrl: `/fitness-assets/vital/free/animations/${vitalId}.mp4`,
      vitalMp4Url: `/fitness-assets/vital/free/animations/${vitalId}.mp4`,
      mediaType: "MP4",
      freeExerciseDbUrl: `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${slug}/0.jpg`,
      exerciseDbUrl: `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${vitalId}.gif`,
      licenseStatus: "VERIFIED_COMMERCIAL",
      sourcePriority: 3,
      fingerprint: fp,
    };
  }
}

// ── 3. SECONDARY OPEN DATA: Free Exercise DB Adapter (yuhonas/free-exercise-db) ──
export class FreeExerciseDbAdapter {
  public static normalize(raw: any): CanonicalExerciseRecord {
    const primaryMuscle = normalizeMuscleName(raw.primaryMuscles?.[0] || "chest");
    const equipment = normalizeEquipmentName(raw.equipment || "bodyweight");
    const fp = computeExerciseFingerprint({
      name: raw.name,
      equipment,
      primaryMuscle,
      bodyPart: raw.category || "chest",
    });

    const slug = raw.name.toLowerCase().replace(/\s+/g, "-");

    return {
      id: `free-ex-${raw.id || slug}`,
      slug,
      canonicalName: raw.name,
      displayName: raw.name,
      aliases: [raw.name],
      description: `Free Exercise DB open dataset record for ${raw.name}.`,
      category: raw.category || "Strength",
      exerciseType: "Strength",
      difficulty: raw.level || "Beginner",
      forceType: raw.force || "Push",
      mechanic: raw.mechanic || "Compound",
      movementPattern: "General Movement",
      bodyPart: raw.category || "Chest",
      equipment,
      instructions: raw.instructions || [],
      coachingCues: ["Focus on proper range of motion."],
      commonMistakes: ["Rounding shoulders."],
      primaryMuscles: [primaryMuscle],
      secondaryMuscles: (raw.secondaryMuscles || []).map(normalizeMuscleName),
      mediaUrl: `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${slug}/0.jpg`,
      mediaType: "IMAGE",
      freeExerciseDbUrl: `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${slug}/0.jpg`,
      licenseStatus: "PUBLIC_DOMAIN",
      sourcePriority: 2,
      fingerprint: fp,
    };
  }
}

// ── 4. OPTIONAL ENRICHMENT: WorkoutX Adapter ──
export class WorkoutXAdapter {
  private static apiKey = process.env.WORKOUTX_API_KEY || "wx_9a2f05e99bf381c13441081d9df67fcdf99302509d1094aa8e69a386";

  public static enrich(canonical: CanonicalExerciseRecord, workoutXRaw?: any): CanonicalExerciseRecord {
    return {
      ...canonical,
      workoutXEnriched: true,
      coachingCues: workoutXRaw?.cues || canonical.coachingCues,
      commonMistakes: workoutXRaw?.mistakes || canonical.commonMistakes,
    };
  }

  public static getApiKey(): string {
    return this.apiKey;
  }
}

// ── 5. EXERCISE DB ADAPTER (exercisedb/exercisedb-api) ──
export class ExerciseDbAdapter {
  public static normalize(raw: any): CanonicalExerciseRecord {
    const primaryMuscle = normalizeMuscleName(raw.target || "chest");
    const equipment = normalizeEquipmentName(raw.equipment || "bodyweight");
    const slug = raw.name ? raw.name.toLowerCase().replace(/\s+/g, "-") : `ex-${raw.id}`;
    const fp = computeExerciseFingerprint({
      name: raw.name || "Exercise",
      equipment,
      primaryMuscle,
      bodyPart: raw.bodyPart || "chest",
    });

    return {
      id: `exercisedb-${raw.id}`,
      slug,
      canonicalName: raw.name || "Exercise",
      displayName: raw.name || "Exercise",
      aliases: [raw.name],
      description: `ExerciseDB entry for ${raw.name}.`,
      category: raw.bodyPart || "Strength",
      exerciseType: "Strength",
      difficulty: "Intermediate",
      forceType: "Push",
      mechanic: "Compound",
      movementPattern: "General",
      bodyPart: raw.bodyPart || "Chest",
      equipment,
      instructions: raw.instructions || [],
      coachingCues: ["Keep motion controlled."],
      commonMistakes: ["Fast eccentric phase."],
      primaryMuscles: [primaryMuscle],
      secondaryMuscles: (raw.secondaryMuscles || []).map(normalizeMuscleName),
      mediaUrl: `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${raw.id}.gif`,
      mediaType: "GIF",
      exerciseDbUrl: `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${raw.id}.gif`,
      licenseStatus: "REFERENCE_ONLY",
      sourcePriority: 5,
      fingerprint: fp,
    };
  }
}
