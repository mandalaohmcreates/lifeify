import { NormalizedMuscleId } from "../types";

export class MuscleNormalizer {
  private static readonly MUSCLE_MAP: Record<string, NormalizedMuscleId> = {
    // Chest
    chest: "PECTORALIS_MAJOR",
    pecs: "PECTORALIS_MAJOR",
    pectorals: "PECTORALIS_MAJOR",
    "pectoralis major": "PECTORALIS_MAJOR",
    "pectoralis major clavicular head": "PECTORALIS_MAJOR",
    "pectoralis major sternal head": "PECTORALIS_MAJOR",
    "upper chest": "PECTORALIS_MAJOR",
    "lower chest": "PECTORALIS_MAJOR",
    "pectoralis minor": "PECTORALIS_MINOR",

    // Back
    lats: "LATISSIMUS_DORSI",
    "latissimus dorsi": "LATISSIMUS_DORSI",
    back: "LATISSIMUS_DORSI",
    traps: "TRAPEZIUS",
    trapezius: "TRAPEZIUS",
    "upper traps": "TRAPEZIUS",
    rhomboids: "RHOMBOIDS",
    rhomboid: "RHOMBOIDS",
    "erector spinae": "ERECTOR_SPINAE",
    "lower back": "ERECTOR_SPINAE",
    "spine erectors": "ERECTOR_SPINAE",

    // Shoulders
    shoulders: "ANTERIOR_DELTOID",
    delts: "ANTERIOR_DELTOID",
    deltoids: "ANTERIOR_DELTOID",
    "front delts": "ANTERIOR_DELTOID",
    "anterior deltoid": "ANTERIOR_DELTOID",
    "side delts": "LATERAL_DELTOID",
    "lateral deltoid": "LATERAL_DELTOID",
    "rear delts": "POSTERIOR_DELTOID",
    "posterior deltoid": "POSTERIOR_DELTOID",

    // Arms
    biceps: "BICEPS",
    bicep: "BICEPS",
    "biceps brachii": "BICEPS",
    brachialis: "BRACHIALIS",
    triceps: "TRICEPS",
    tricep: "TRICEPS",
    "triceps brachii": "TRICEPS",
    forearms: "FOREARMS",
    forearm: "FOREARMS",
    brachioradialis: "FOREARMS",

    // Core
    abs: "RECTUS_ABDOMINIS",
    abdominals: "RECTUS_ABDOMINIS",
    "rectus abdominis": "RECTUS_ABDOMINIS",
    obliques: "OBLIQUES",
    oblique: "OBLIQUES",
    "transverse abdominis": "TRANSVERSE_ABDOMINIS",
    core: "RECTUS_ABDOMINIS",

    // Legs
    quads: "QUADRICEPS",
    quadriceps: "QUADRICEPS",
    "rectus femoris": "QUADRICEPS",
    hamstrings: "HAMSTRINGS",
    hamstring: "HAMSTRINGS",
    "biceps femoris": "HAMSTRINGS",
    glutes: "GLUTES",
    gluteus: "GLUTES",
    "gluteus maximus": "GLUTES",
    "gluteus medius": "GLUTES",
    adductors: "ADDUCTORS",
    adductor: "ADDUCTORS",
    "inner thighs": "ADDUCTORS",
    abductors: "ABDUCTORS",
    abductor: "ABDUCTORS",
    calves: "CALVES",
    calf: "CALVES",
    gastrocnemius: "CALVES",
    soleus: "CALVES",
    neck: "NECK_MUSCLES",
  };

  static normalize(rawName: string): NormalizedMuscleId {
    if (!rawName) return "PECTORALIS_MAJOR";
    const cleaned = rawName.toLowerCase().trim().replace(/_/g, " ");
    if (this.MUSCLE_MAP[cleaned]) return this.MUSCLE_MAP[cleaned];
    for (const [key, value] of Object.entries(this.MUSCLE_MAP)) {
      if (cleaned.includes(key) || key.includes(cleaned)) {
        return value;
      }
    }
    return "PECTORALIS_MAJOR";
  }

  static normalizeArray(rawList: string[]): NormalizedMuscleId[] {
    if (!Array.isArray(rawList)) return [];
    const set = new Set<NormalizedMuscleId>();
    for (const item of rawList) {
      if (item && item.trim()) {
        set.add(this.normalize(item));
      }
    }
    return Array.from(set);
  }
}