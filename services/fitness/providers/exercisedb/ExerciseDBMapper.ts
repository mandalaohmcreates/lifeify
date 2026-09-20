/**
 * services/fitness/providers/exercisedb/ExerciseDBMapper.ts
 * Maps raw ExerciseDB field names and values into Lifeify Canonical Models.
 * 
 * THE ONLY MODULE IN LIFEIFY PERMITTED TO KNOW EXERCISEDB-SPECIFIC FIELD NAMES.
 */

import {
  LifeifyExercise,
  NormalizedMuscleId,
  NormalizedEquipmentId,
  ExerciseFamilyId,
  ExerciseMedia,
  ExerciseRelationship,
} from "../../types";
import { RawExerciseDBRecord } from "./ExerciseDBValidator";

export class ExerciseDBMapper {
  // ── Normalize ExerciseDB Muscle Names ──
  public static mapMuscle(rawMuscle: string): NormalizedMuscleId {
    const m = rawMuscle.trim().toLowerCase();
    if (m.includes("pectoralis major") || m.includes("chest") || m.includes("pectoralis")) return "pectoralis_major";
    if (m.includes("pectoralis minor")) return "pectoralis_minor";
    if (m.includes("latissimus") || m.includes("lat")) return "latissimus_dorsi";
    if (m.includes("trap") || m.includes("trapezius")) return "trapezius";
    if (m.includes("rhomboid")) return "rhomboids";
    if (m.includes("erector") || m.includes("lower back") || m.includes("spine")) return "erector_spinae";
    if (m.includes("deltoid anterior") || m.includes("front delt") || m.includes("anterior deltoid")) return "anterior_deltoid";
    if (m.includes("deltoid lateral") || m.includes("side delt") || m.includes("lateral deltoid")) return "lateral_deltoid";
    if (m.includes("deltoid posterior") || m.includes("rear delt") || m.includes("posterior deltoid")) return "posterior_deltoid";
    if (m.includes("biceps brachii") || m.includes("bicep") || m.includes("biceps")) return "biceps";
    if (m.includes("brachialis")) return "brachialis";
    if (m.includes("triceps") || m.includes("tricep")) return "triceps";
    if (m.includes("forearm")) return "forearms";
    if (m.includes("rectus abdominis") || m.includes("abs") || m.includes("abdominal")) return "rectus_abdominis";
    if (m.includes("oblique")) return "obliques";
    if (m.includes("quadriceps") || m.includes("quad")) return "quadriceps";
    if (m.includes("hamstring") || m.includes("biceps femoris")) return "hamstrings";
    if (m.includes("glute") || m.includes("gluteus")) return "glutes";
    if (m.includes("adductor")) return "adductors";
    if (m.includes("abductor")) return "abductors";
    if (m.includes("calf") || m.includes("calves") || m.includes("gastrocnemius") || m.includes("soleus")) return "calves";
    if (m.includes("neck")) return "neck_muscles";
    return "pectoralis_major";
  }

  // ── Normalize ExerciseDB Equipment Names ──
  public static mapEquipment(rawEquip: string): NormalizedEquipmentId {
    const eq = rawEquip.trim().toLowerCase();
    if (eq.includes("body weight") || eq.includes("bodyweight") || eq.includes("none")) return "bodyweight";
    if (eq.includes("barbell") || eq.includes("olympic bar")) return "barbell";
    if (eq.includes("dumbbell")) return "dumbbell";
    if (eq.includes("kettlebell")) return "kettlebell";
    if (eq.includes("cable")) return "cable";
    if (eq.includes("smith machine") || eq.includes("smith")) return "smith_machine";
    if (eq.includes("leverage machine") || eq.includes("machine") || eq.includes("lever")) return "machine";
    if (eq.includes("band") || eq.includes("resistance band")) return "resistance_band";
    if (eq.includes("bench")) return "bench";
    if (eq.includes("pull-up bar") || eq.includes("pullup bar") || eq.includes("chin")) return "pull_up_bar";
    if (eq.includes("dip station") || eq.includes("parallel bars")) return "dip_station";
    if (eq.includes("medicine ball") || eq.includes("med ball")) return "medicine_ball";
    if (eq.includes("stability ball") || eq.includes("swiss ball")) return "stability_ball";
    return "bodyweight";
  }

  // ── Assign Exercise Family ──
  public static mapExerciseFamily(name: string, bodyParts: string[], primaryMuscles: NormalizedMuscleId[], equipment: NormalizedEquipmentId[]): ExerciseFamilyId {
    const n = name.toLowerCase();
    const p = primaryMuscles[0] || "pectoralis_major";

    if (p === "pectoralis_major" || p === "pectoralis_minor") {
      if (n.includes("incline")) return "CHEST_INCLINE_PRESS";
      if (n.includes("fly") || n.includes("flye") || n.includes("crossover") || n.includes("pec deck")) return "CHEST_FLY";
      return "CHEST_HORIZONTAL_PRESS";
    }

    if (p === "latissimus_dorsi" || p === "trapezius" || p === "rhomboids") {
      if (n.includes("pull") || n.includes("chin") || n.includes("lat pulldown")) return "VERTICAL_PULL";
      return "HORIZONTAL_PULL";
    }

    if (p === "quadriceps") {
      if (n.includes("extension")) return "QUAD_ISOLATION";
      return "KNEE_DOMINANT";
    }

    if (p === "hamstrings" || p === "glutes") {
      if (n.includes("curl")) return "HAMSTRING_ISOLATION";
      return "HIP_HINGE";
    }

    if (p === "biceps" || p === "brachialis") return "BICEP_CURL";
    if (p === "triceps") return "TRICEP_EXTENSION";
    if (p === "anterior_deltoid" || p === "lateral_deltoid" || p === "posterior_deltoid") {
      if (n.includes("lateral raise") || n.includes("side raise")) return "LATERAL_RAISE";
      return "SHOULDER_PRESS";
    }

    if (p === "rectus_abdominis" || p === "obliques") {
      if (n.includes("rotation") || n.includes("twist")) return "CORE_ROTATION";
      if (n.includes("plank") || n.includes("hold")) return "CORE_ANTI_EXTENSION";
      return "CORE_FLEXION";
    }

    return "CHEST_HORIZONTAL_PRESS";
  }

  // ── Transform Raw Record to LifeifyExercise ──
  public static toCanonical(raw: RawExerciseDBRecord): LifeifyExercise {
    const externalId = raw.exerciseId || raw.id || `exr_${Math.random().toString(36).substring(2, 10)}`;
    const canonicalName = (raw.name || "Unknown Exercise").trim();
    const slug = canonicalName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    // Normalize muscles
    const rawTarget = Array.isArray(raw.targetMuscles)
      ? raw.targetMuscles
      : raw.target
      ? [raw.target]
      : ["chest"];
    const primaryMuscles = rawTarget.map((m) => this.mapMuscle(m));

    const rawSecondary = Array.isArray(raw.secondaryMuscles)
      ? raw.secondaryMuscles
      : typeof raw.secondaryMuscles === "string"
      ? [raw.secondaryMuscles]
      : [];
    const secondaryMuscles = rawSecondary.map((m) => this.mapMuscle(m));

    // Normalize equipment
    const rawEquip = Array.isArray(raw.equipments)
      ? raw.equipments
      : raw.equipment
      ? [raw.equipment]
      : ["bodyweight"];
    const equipment = rawEquip.map((eq) => this.mapEquipment(eq));

    // Body parts
    const bodyParts = Array.isArray(raw.bodyParts)
      ? raw.bodyParts
      : raw.bodyPart
      ? [raw.bodyPart]
      : ["chest"];

    // Instructions & Tips
    const instructions = Array.isArray(raw.instructions)
      ? raw.instructions
      : typeof raw.instructions === "string"
      ? [raw.instructions]
      : ["Perform the exercise with controlled tempo and full range of motion."];

    const tips = Array.isArray(raw.exerciseTips)
      ? raw.exerciseTips
      : typeof raw.exerciseTips === "string"
      ? [raw.exerciseTips]
      : ["Maintain core stability throughout the set."];

    const familyId = this.mapExerciseFamily(canonicalName, bodyParts, primaryMuscles, equipment);

    // Media Mapping
    const media: ExerciseMedia[] = [];
    const gifUrl = raw.gifUrl || raw.imageUrl || `https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs/${externalId}.gif`;
    
    media.push({
      id: `media_${externalId}_gif`,
      exerciseId: `life_${externalId}`,
      source: "exercisedb",
      type: "GIF",
      url: gifUrl,
      thumbnailUrl: raw.imageUrl || `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${slug}/0.jpg`,
      licenseStatus: "AGPL_STREAMING",
      isPrimary: true,
      createdAt: new Date().toISOString(),
    });

    if (raw.videoUrl) {
      media.push({
        id: `media_${externalId}_video`,
        exerciseId: `life_${externalId}`,
        source: "exercisedb",
        type: "VIDEO",
        url: raw.videoUrl,
        licenseStatus: "AGPL_STREAMING",
        isPrimary: false,
        createdAt: new Date().toISOString(),
      });
    }

    // Relationships
    const relatedExercises: ExerciseRelationship[] = [];
    if (Array.isArray(raw.relatedExerciseIds)) {
      raw.relatedExerciseIds.forEach((relId) => {
        relatedExercises.push({
          relatedExerciseId: relId,
          relationshipType: "RELATED",
          confidence: 0.8,
          notes: "Derived candidate relationship from ExerciseDB taxonomy.",
        });
      });
    }

    const now = new Date().toISOString();

    return {
      id: `life_${externalId}`,
      externalId,
      source: "exercisedb",
      canonicalName,
      slug,
      exerciseType: raw.exerciseType || "Strength",
      bodyParts,
      primaryMuscles,
      secondaryMuscles,
      equipment,
      difficulty: "Intermediate",
      familyId,
      instructions,
      tips,
      variations: raw.variations || [],
      relatedExercises,
      media,
      sourceMetadata: {
        rawName: raw.name,
        rawEquipments: raw.equipments,
        rawTargetMuscles: raw.targetMuscles,
        syncedAt: now,
      },
      licenseStatus: "AGPL_STREAMING",
      createdAt: now,
      updatedAt: now,
    };
  }
}