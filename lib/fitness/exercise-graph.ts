import { Exercise3DConfig } from "@/components/fitness/3d/gltf-exercise-viewer";

export type SubstitutionLevel =
  | "LEVEL_1_EXACT_VARIANT"
  | "LEVEL_2_CLOSE_BIOMECHANICAL"
  | "LEVEL_3_FUNCTIONAL_EQUIVALENT"
  | "LEVEL_4_CONSTRAINT_BASED"
  | "LEVEL_5_RECOVERY_ADJUSTED";

export interface ExerciseGraphNode extends Exercise3DConfig {
  familyId: string;
  loadability: "High" | "Medium" | "Low";
  compoundOrIsolation: "Compound" | "Isolation";
  unilateralOrBilateral: "Bilateral" | "Unilateral";
  homeGymCompatible: boolean;
  baseLoadFactor: number; // Ratio multiplier relative to Barbell Bench Press (1.0)
  defaultSetRange: [number, number];
  defaultRepRange: [number, number];
}

export interface ExerciseFamily {
  id: string;
  name: string;
  primaryMovementPattern: string;
  primaryMuscleTarget: string;
  memberExerciseIds: string[];
}

// ── Master Exercise Families Definition ──
export const EXERCISE_FAMILIES: Record<string, ExerciseFamily> = {
  "CHEST_HORIZONTAL_PRESS": {
    id: "CHEST_HORIZONTAL_PRESS",
    name: "Horizontal Chest Press Family",
    primaryMovementPattern: "Horizontal Push",
    primaryMuscleTarget: "chest",
    memberExerciseIds: ["barbell-bench", "dumbbell-bench", "pushup"]
  },
  "CHEST_INCLINE_PRESS": {
    id: "CHEST_INCLINE_PRESS",
    name: "Incline Chest Press Family",
    primaryMovementPattern: "Incline Push",
    primaryMuscleTarget: "chest",
    memberExerciseIds: ["incline-bench"]
  },
  "HORIZONTAL_ROW": {
    id: "HORIZONTAL_ROW",
    name: "Horizontal Back Pull Family",
    primaryMovementPattern: "Horizontal Pull",
    primaryMuscleTarget: "back",
    memberExerciseIds: ["barbell-row", "dumbbell-row"]
  },
  "VERTICAL_PULL": {
    id: "VERTICAL_PULL",
    name: "Vertical Lats Pull Family",
    primaryMovementPattern: "Vertical Pull",
    primaryMuscleTarget: "back",
    memberExerciseIds: ["lat-pulldown"]
  },
  "SHOULDER_VERTICAL_PRESS": {
    id: "SHOULDER_VERTICAL_PRESS",
    name: "Overhead Shoulder Press Family",
    primaryMovementPattern: "Vertical Push",
    primaryMuscleTarget: "shoulders",
    memberExerciseIds: ["shoulder-press"]
  },
  "SHOULDER_ISOLATION": {
    id: "SHOULDER_ISOLATION",
    name: "Rear Delt Isolation Family",
    primaryMovementPattern: "Rear Delt Fly",
    primaryMuscleTarget: "shoulders",
    memberExerciseIds: ["rear-delt-fly"]
  },
  "ARM_EXTENSION": {
    id: "ARM_EXTENSION",
    name: "Tricep Extension Family",
    primaryMovementPattern: "Extension",
    primaryMuscleTarget: "triceps",
    memberExerciseIds: ["tricep-extension", "rope-extension"]
  },
  "ARM_FLEXION": {
    id: "ARM_FLEXION",
    name: "Bicep Flexion Family",
    primaryMovementPattern: "Curl",
    primaryMuscleTarget: "biceps",
    memberExerciseIds: ["bicep-curl"]
  },
  "KNEE_DOMINANT": {
    id: "KNEE_DOMINANT",
    name: "Quads Knee Dominant Family",
    primaryMovementPattern: "Squat",
    primaryMuscleTarget: "quadriceps",
    memberExerciseIds: ["squat"]
  },
  "HIP_HINGE": {
    id: "HIP_HINGE",
    name: "Posterior Chain Hip Hinge Family",
    primaryMovementPattern: "Hinge",
    primaryMuscleTarget: "hamstrings",
    memberExerciseIds: ["rdl"]
  },
  "ABS_FLEXION": {
    id: "ABS_FLEXION",
    name: "Abdominal Flexion Family",
    primaryMovementPattern: "Flexion",
    primaryMuscleTarget: "abs",
    memberExerciseIds: ["crunches"]
  },
  "CORE_STABILITY": {
    id: "CORE_STABILITY",
    name: "Core & Oblique Stability Family",
    primaryMovementPattern: "Anti-Extension",
    primaryMuscleTarget: "core",
    memberExerciseIds: ["side-bend", "plank"]
  }
};

// ── Full Graph Nodes ──
export const EXERCISE_GRAPH: Record<string, ExerciseGraphNode> = {
  "barbell-bench": {
    id: "barbell-bench",
    name: "Barbell Bench Press",
    category: "Chest",
    movementPattern: "Horizontal Push",
    equipment: ["Barbell", "Bench"],
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders", "arms"],
    familyId: "CHEST_HORIZONTAL_PRESS",
    loadability: "High",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 1.0,
    defaultSetRange: [3, 5],
    defaultRepRange: [6, 10],
    instructions: [
      "Lie back on bench with feet flat on floor.",
      "Grip bar slightly wider than shoulder-width.",
      "Unrack bar and lower under control to mid-chest.",
      "Press explosively back up to lockout."
    ],
    postureCue: "Keep shoulder blades retracted and lower back in natural arch."
  },
  "incline-bench": {
    id: "incline-bench",
    name: "Incline Barbell Bench Press",
    category: "Chest",
    movementPattern: "Incline Push",
    equipment: ["Barbell", "Incline Bench"],
    primaryMuscles: ["chest", "shoulders"],
    secondaryMuscles: ["triceps", "arms"],
    familyId: "CHEST_INCLINE_PRESS",
    loadability: "High",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 0.85,
    defaultSetRange: [3, 4],
    defaultRepRange: [8, 12],
    instructions: [
      "Set incline bench to 30-45 degrees.",
      "Unrack the barbell over your upper chest.",
      "Lower the bar under control until it lightly touches upper chest.",
      "Press explosively upward to full lock-out."
    ],
    postureCue: "Keep upper back pinned to bench; elbows at 45° angle."
  },
  "dumbbell-bench": {
    id: "dumbbell-bench",
    name: "Dumbbell Bench Press",
    category: "Chest",
    movementPattern: "Horizontal Push",
    equipment: ["Dumbbells", "Bench"],
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders", "arms"],
    familyId: "CHEST_HORIZONTAL_PRESS",
    loadability: "Medium",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.75, // Per pair total weight
    defaultSetRange: [3, 4],
    defaultRepRange: [8, 12],
    instructions: [
      "Lie flat on bench holding dumbbells at chest width.",
      "Press dumbbells up until arms are extended above chest.",
      "Lower under control with elbows slightly flared.",
      "Squeeze chest at top of rep."
    ],
    postureCue: "Maintain natural arch in lower back; feet flat on floor."
  },
  "pushup": {
    id: "pushup",
    name: "Standard Push-Up",
    category: "Chest",
    movementPattern: "Horizontal Push",
    equipment: ["Bodyweight"],
    primaryMuscles: ["chest", "shoulders"],
    secondaryMuscles: ["triceps", "core"],
    familyId: "CHEST_HORIZONTAL_PRESS",
    loadability: "Low",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.6,
    defaultSetRange: [3, 4],
    defaultRepRange: [12, 20],
    instructions: [
      "Set hands slightly wider than shoulders in high plank.",
      "Lower chest until 1 inch off ground.",
      "Press floor away to full arm extension.",
      "Maintain straight body line from head to heels."
    ],
    postureCue: "Squeeze glutes and brace core to prevent sagging hips."
  },
  "barbell-row": {
    id: "barbell-row",
    name: "Bent-Over Barbell Row",
    category: "Back",
    movementPattern: "Horizontal Pull",
    equipment: ["Barbell"],
    primaryMuscles: ["back", "arms"],
    secondaryMuscles: ["shoulders", "core", "hamstrings"],
    familyId: "HORIZONTAL_ROW",
    loadability: "High",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.85,
    defaultSetRange: [3, 4],
    defaultRepRange: [8, 12],
    instructions: [
      "Hinge forward at hips with knees slightly bent and back flat.",
      "Grasp barbell with overhand grip slightly wider than shoulders.",
      "Pull bar to upper abdomen, driving elbows back.",
      "Lower under control without rounding back."
    ],
    postureCue: "Neutral spine alignment; do not jerk torso upward."
  },
  "dumbbell-row": {
    id: "dumbbell-row",
    name: "Single-Arm Dumbbell Row",
    category: "Back",
    movementPattern: "Horizontal Pull",
    equipment: ["Dumbbells", "Bench"],
    primaryMuscles: ["back", "arms"],
    secondaryMuscles: ["shoulders", "core"],
    familyId: "HORIZONTAL_ROW",
    loadability: "Medium",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Unilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.4, // Single dumbbell
    defaultSetRange: [3, 4],
    defaultRepRange: [10, 12],
    instructions: [
      "Place left knee and hand on flat bench for support.",
      "Hold dumbbell in right hand with arm extended down.",
      "Pull dumbbell up to hip level, squeezing lat at top.",
      "Lower under control to full stretch."
    ],
    postureCue: "Keep shoulders parallel to bench; minimize body rotation."
  },
  "lat-pulldown": {
    id: "lat-pulldown",
    name: "Cable Lat Pulldown",
    category: "Back",
    movementPattern: "Vertical Pull",
    equipment: ["Cable Machine"],
    primaryMuscles: ["back"],
    secondaryMuscles: ["arms", "shoulders"],
    familyId: "VERTICAL_PULL",
    loadability: "Medium",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 0.75,
    defaultSetRange: [3, 4],
    defaultRepRange: [10, 12],
    instructions: [
      "Grip wide bar with palms facing forward.",
      "Sit down with thigh pads securing legs in place.",
      "Pull bar down to upper chest while leaning back slightly.",
      "Return bar up under tension to full overhead stretch."
    ],
    postureCue: "Depress shoulder blades before initiating pull."
  },
  "rear-delt-fly": {
    id: "rear-delt-fly",
    name: "Machine Rear Delt Flyes",
    category: "Shoulders",
    movementPattern: "Rear Delt Fly",
    equipment: ["Machines"],
    primaryMuscles: ["shoulders", "back"],
    secondaryMuscles: ["arms"],
    familyId: "SHOULDER_ISOLATION",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 0.35,
    defaultSetRange: [3, 4],
    defaultRepRange: [12, 15],
    instructions: [
      "Sit facing machine chest against pad.",
      "Grip handles at shoulder height with soft elbow bend.",
      "Pull handles out and back until arms align with shoulders.",
      "Squeeze rear deltoids before returning to center."
    ],
    postureCue: "Focus on isolating rear delts rather than trapping neck."
  },
  "tricep-extension": {
    id: "tricep-extension",
    name: "One Arm Lying Dumbbell Tricep Extension",
    category: "Arms",
    movementPattern: "Extension",
    equipment: ["Dumbbells", "Bench"],
    primaryMuscles: ["triceps", "arms"],
    secondaryMuscles: ["shoulders"],
    familyId: "ARM_EXTENSION",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Unilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.15,
    defaultSetRange: [3, 4],
    defaultRepRange: [10, 12],
    instructions: [
      "Lie on bench holding one dumbbell straight above shoulder.",
      "Bend elbow to lower dumbbell beside opposite ear.",
      "Extend elbow back up to starting position while keeping upper arm still.",
      "Complete set then switch arms."
    ],
    postureCue: "Keep elbow pointing perpendicular to ceiling throughout."
  },
  "rope-extension": {
    id: "rope-extension",
    name: "Cable Rope Tricep Extension",
    category: "Arms",
    movementPattern: "Extension",
    equipment: ["Cable Machine"],
    primaryMuscles: ["triceps", "arms"],
    secondaryMuscles: ["forearms"],
    familyId: "ARM_EXTENSION",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 0.25,
    defaultSetRange: [3, 4],
    defaultRepRange: [12, 15],
    instructions: [
      "Attach rope to high pulley and step back slightly.",
      "Keep elbows tucked against sides.",
      "Extend arms down, spreading rope handles apart at bottom.",
      "Squeeze triceps hard before returning up to 90 degrees."
    ],
    postureCue: "Do not let shoulders roll forward or elbows flare out."
  },
  "bicep-curl": {
    id: "bicep-curl",
    name: "Standing Dumbbell Bicep Curl",
    category: "Arms",
    movementPattern: "Curl",
    equipment: ["Dumbbells"],
    primaryMuscles: ["biceps", "arms"],
    secondaryMuscles: ["forearms"],
    familyId: "ARM_FLEXION",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.25,
    defaultSetRange: [3, 4],
    defaultRepRange: [10, 12],
    instructions: [
      "Stand tall holding dumbbells at sides with palms forward.",
      "Curl weights up toward shoulders keeping elbows pinned.",
      "Squeeze biceps at top contraction.",
      "Lower under control to full arm extension."
    ],
    postureCue: "Avoid swinging hips or using momentum to lift."
  },
  "crunches": {
    id: "crunches",
    name: "Abdominal Crunches",
    category: "Abs",
    movementPattern: "Flexion",
    equipment: ["Bodyweight"],
    primaryMuscles: ["abs", "core"],
    secondaryMuscles: ["hip flexors"],
    familyId: "ABS_FLEXION",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.0,
    defaultSetRange: [3, 4],
    defaultRepRange: [15, 25],
    instructions: [
      "Lie on back with knees bent and feet flat.",
      "Place hands lightly behind head or crossed on chest.",
      "Contract abs to lift shoulder blades off ground.",
      "Lower down slowly under abdominal tension."
    ],
    postureCue: "Exhale on crunch upward; do not pull on neck with hands."
  },
  "side-bend": {
    id: "side-bend",
    name: "Dumbbell Side Bend",
    category: "Abs",
    movementPattern: "Anti-Extension",
    equipment: ["Dumbbells"],
    primaryMuscles: ["obliques", "core"],
    secondaryMuscles: ["lower back"],
    familyId: "CORE_STABILITY",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Unilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.25,
    defaultSetRange: [3, 4],
    defaultRepRange: [12, 15],
    instructions: [
      "Stand upright holding dumbbell in right hand.",
      "Bend torso to right side allowing dumbbell to lower.",
      "Use left obliques to contract back to upright position.",
      "Repeat for reps then switch sides."
    ],
    postureCue: "Keep movement strictly sideways without twisting hips."
  },
  "squat": {
    id: "squat",
    name: "Barbell Back Squat",
    category: "Legs",
    movementPattern: "Squat",
    equipment: ["Barbell", "Rack"],
    primaryMuscles: ["quadriceps", "glutes"],
    secondaryMuscles: ["hamstrings", "core", "lower back"],
    familyId: "KNEE_DOMINANT",
    loadability: "High",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: false,
    baseLoadFactor: 1.25,
    defaultSetRange: [3, 5],
    defaultRepRange: [6, 10],
    instructions: [
      "Unrack bar across upper traps and step back.",
      "Inhale deep, brace core, and sit hips back and down.",
      "Squat down until thighs are parallel to ground.",
      "Drive through mid-foot back up to lockout."
    ],
    postureCue: "Keep chest tall and knees tracking over toes."
  },
  "rdl": {
    id: "rdl",
    name: "Romanian Deadlift (RDL)",
    category: "Legs",
    movementPattern: "Hinge",
    equipment: ["Barbell"],
    primaryMuscles: ["hamstrings", "glutes"],
    secondaryMuscles: ["lower back", "core"],
    familyId: "HIP_HINGE",
    loadability: "High",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 1.1,
    defaultSetRange: [3, 4],
    defaultRepRange: [8, 12],
    instructions: [
      "Hold barbell at thighs with overhand grip.",
      "Hinge hips back while keeping knees soft.",
      "Lower bar close to shins until deep hamstring stretch.",
      "Drive hips forward to stand tall."
    ],
    postureCue: "Maintain flat lumbar spine; bar stays in contact with legs."
  },
  "shoulder-press": {
    id: "shoulder-press",
    name: "Seated Dumbbell Shoulder Press",
    category: "Shoulders",
    movementPattern: "Vertical Push",
    equipment: ["Dumbbells", "Bench"],
    primaryMuscles: ["shoulders"],
    secondaryMuscles: ["triceps", "chest"],
    familyId: "SHOULDER_VERTICAL_PRESS",
    loadability: "Medium",
    compoundOrIsolation: "Compound",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.45,
    defaultSetRange: [3, 4],
    defaultRepRange: [8, 12],
    instructions: [
      "Sit back against bench holding dumbbells at shoulder level.",
      "Press dumbbells overhead until arms are nearly straight.",
      "Lower under control back to shoulder height.",
      "Avoid arching back excessively."
    ],
    postureCue: "Press in slight arc above crown of head."
  },
  "plank": {
    id: "plank",
    name: "Forearm Core Plank",
    category: "Abs",
    movementPattern: "Anti-Extension",
    equipment: ["Bodyweight"],
    primaryMuscles: ["core", "abs"],
    secondaryMuscles: ["shoulders", "glutes"],
    familyId: "CORE_STABILITY",
    loadability: "Low",
    compoundOrIsolation: "Isolation",
    unilateralOrBilateral: "Bilateral",
    homeGymCompatible: true,
    baseLoadFactor: 0.0,
    defaultSetRange: [3, 4],
    defaultRepRange: [30, 60],
    instructions: [
      "Place forearms on floor with elbows directly under shoulders.",
      "Extend legs back on toes.",
      "Engage core, tuck pelvis slightly, and squeeze glutes.",
      "Hold isometric contraction for target duration."
    ],
    postureCue: "Keep neck neutral looking down at hands."
  }
};
