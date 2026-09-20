export interface MuscleTaxonomyItem {
  id: string;
  name: string;
  group: "CHEST" | "BACK" | "SHOULDERS" | "ARMS" | "CORE" | "LEGS" | "NECK";
  aliases: string[];
}

export interface EquipmentTaxonomyItem {
  id: string;
  name: string;
  category: "Free Weights" | "Machines" | "Bodyweight" | "Bands / Cables" | "Accessories";
  aliases: string[];
}

// ── Normalized Muscle Taxonomy ──
export const MUSCLE_TAXONOMY: Record<string, MuscleTaxonomyItem> = {
  "pectoralis_major": {
    id: "pectoralis_major",
    name: "Pectoralis Major (Chest)",
    group: "CHEST",
    aliases: ["chest", "pecs", "pectoralis major", "upper chest", "lower chest", "pec_major"]
  },
  "pectoralis_minor": {
    id: "pectoralis_minor",
    name: "Pectoralis Minor",
    group: "CHEST",
    aliases: ["inner chest", "pectoralis minor"]
  },
  "latissimus_dorsi": {
    id: "latissimus_dorsi",
    name: "Latissimus Dorsi (Lats)",
    group: "BACK",
    aliases: ["lats", "latissimus dorsi", "upper back", "mid back", "lat"]
  },
  "trapezius": {
    id: "trapezius",
    name: "Trapezius (Traps)",
    group: "BACK",
    aliases: ["traps", "trapezius", "upper traps", "lower traps"]
  },
  "rhomboids": {
    id: "rhomboids",
    name: "Rhomboids",
    group: "BACK",
    aliases: ["rhomboid major", "rhomboid minor", "mid back"]
  },
  "erector_spinae": {
    id: "erector_spinae",
    name: "Erector Spinae (Lower Back)",
    group: "BACK",
    aliases: ["lower back", "erector spinae", "lumbar"]
  },
  "teres_major": {
    id: "teres_major",
    name: "Teres Major",
    group: "BACK",
    aliases: ["lats upper", "teres major"]
  },
  "anterior_deltoid": {
    id: "anterior_deltoid",
    name: "Anterior Deltoid (Front Shoulders)",
    group: "SHOULDERS",
    aliases: ["front delt", "shoulders", "anterior deltoid", "front shoulder"]
  },
  "lateral_deltoid": {
    id: "lateral_deltoid",
    name: "Lateral Deltoid (Side Shoulders)",
    group: "SHOULDERS",
    aliases: ["side delt", "lateral deltoid", "side shoulder"]
  },
  "posterior_deltoid": {
    id: "posterior_deltoid",
    name: "Posterior Deltoid (Rear Shoulders)",
    group: "SHOULDERS",
    aliases: ["rear delt", "posterior deltoid", "rear shoulder"]
  },
  "biceps": {
    id: "biceps",
    name: "Biceps Brachii",
    group: "ARMS",
    aliases: ["biceps", "bicep", "arms", "biceps brachii"]
  },
  "brachialis": {
    id: "brachialis",
    name: "Brachialis",
    group: "ARMS",
    aliases: ["outer bicep", "brachialis"]
  },
  "triceps": {
    id: "triceps",
    name: "Triceps Brachii",
    group: "ARMS",
    aliases: ["triceps", "tricep", "triceps brachii"]
  },
  "forearms": {
    id: "forearms",
    name: "Forearms",
    group: "ARMS",
    aliases: ["forearm flexors", "forearm extensors", "grip"]
  },
  "rectus_abdominis": {
    id: "rectus_abdominis",
    name: "Rectus Abdominis (Abs / 6-Pack)",
    group: "CORE",
    aliases: ["abs", "core", "six pack", "rectus abdominis"]
  },
  "obliques": {
    id: "obliques",
    name: "Obliques (Side Core)",
    group: "CORE",
    aliases: ["obliques", "side abs", "external obliques", "internal obliques"]
  },
  "transverse_abdominis": {
    id: "transverse_abdominis",
    name: "Transverse Abdominis (Deep Core)",
    group: "CORE",
    aliases: ["deep core", "transverse abdominis"]
  },
  "quadriceps": {
    id: "quadriceps",
    name: "Quadriceps (Quads)",
    group: "LEGS",
    aliases: ["quads", "quadriceps", "thighs", "legs"]
  },
  "hamstrings": {
    id: "hamstrings",
    name: "Hamstrings",
    group: "LEGS",
    aliases: ["hamstrings", "hamstring", "biceps femoris"]
  },
  "glutes": {
    id: "glutes",
    name: "Gluteus Maximus / Medius (Glutes)",
    group: "LEGS",
    aliases: ["glutes", "butt", "gluteus maximus", "gluteus medius", "hip"]
  },
  "adductors": {
    id: "adductors",
    name: "Adductors (Inner Thighs)",
    group: "LEGS",
    aliases: ["inner thighs", "adductors", "groin"]
  },
  "abductors": {
    id: "abductors",
    name: "Abductors (Outer Hips)",
    group: "LEGS",
    aliases: ["outer hips", "abductors", "tensor fasciae latae"]
  },
  "calves": {
    id: "calves",
    name: "Gastrocnemius & Soleus (Calves)",
    group: "LEGS",
    aliases: ["calves", "calf", "gastrocnemius", "soleus"]
  },
  "neck_muscles": {
    id: "neck_muscles",
    name: "Neck Flexors & Extensors",
    group: "NECK",
    aliases: ["neck", "sternocleidomastoid"]
  }
};

// ── Normalized Equipment Taxonomy ──
export const EQUIPMENT_TAXONOMY: Record<string, EquipmentTaxonomyItem> = {
  "bodyweight": { id: "bodyweight", name: "Bodyweight", category: "Bodyweight", aliases: ["body weight", "bodyweight", "none"] },
  "dumbbell": { id: "dumbbell", name: "Dumbbell", category: "Free Weights", aliases: ["dumbbells", "dumbbell", "db"] },
  "barbell": { id: "barbell", name: "Barbell", category: "Free Weights", aliases: ["barbells", "barbell", "bb"] },
  "ez_bar": { id: "ez_bar", name: "EZ Curl Bar", category: "Free Weights", aliases: ["ez bar", "ez curl bar"] },
  "kettlebell": { id: "kettlebell", name: "Kettlebell", category: "Free Weights", aliases: ["kettlebells", "kettlebell", "kb"] },
  "cable": { id: "cable", name: "Cable Machine", category: "Bands / Cables", aliases: ["cables", "cable", "pulley"] },
  "resistance_band": { id: "resistance_band", name: "Resistance Band", category: "Bands / Cables", aliases: ["bands", "resistance band", "band"] },
  "smith_machine": { id: "smith_machine", name: "Smith Machine", category: "Machines", aliases: ["smith machine", "smith"] },
  "leverage_machine": { id: "leverage_machine", name: "Leverage Machine / Plate-Loaded", category: "Machines", aliases: ["machine", "leverage machine"] },
  "leg_press_machine": { id: "leg_press_machine", name: "Leg Press Machine", category: "Machines", aliases: ["leg press", "leg press machine"] },
  "bench": { id: "bench", name: "Workout Bench", category: "Accessories", aliases: ["flat bench", "incline bench", "bench"] },
  "stability_ball": { id: "stability_ball", name: "Stability Ball / Swiss Ball", category: "Accessories", aliases: ["swiss ball", "stability ball", "exercise ball"] },
  "medicine_ball": { id: "medicine_ball", name: "Medicine Ball", category: "Accessories", aliases: ["medicine ball", "med ball"] },
  "pull_up_bar": { id: "pull_up_bar", name: "Pull-Up Bar", category: "Bodyweight", aliases: ["pullup bar", "chin up bar"] },
  "dip_station": { id: "dip_station", name: "Dip Station / Parallel Bars", category: "Bodyweight", aliases: ["dip bars", "dip station"] },
  "foam_roller": { id: "foam_roller", name: "Foam Roller", category: "Accessories", aliases: ["foam roller", "roller"] },
  "none": { id: "none", name: "No Equipment Needed", category: "Bodyweight", aliases: ["no equipment", "none"] }
};

// ── Normalize helper functions ──
export function normalizeMuscleName(input: string): string {
  const clean = input.trim().toLowerCase();
  for (const item of Object.values(MUSCLE_TAXONOMY)) {
    if (item.id === clean || item.aliases.some((a) => a === clean || clean.includes(a))) {
      return item.id;
    }
  }
  return "pectoralis_major"; // Fallback default
}

export function normalizeEquipmentName(input: string): string {
  const clean = input.trim().toLowerCase();
  for (const item of Object.values(EQUIPMENT_TAXONOMY)) {
    if (item.id === clean || item.aliases.some((a) => a === clean || clean.includes(a))) {
      return item.id;
    }
  }
  return "bodyweight"; // Fallback default
}
