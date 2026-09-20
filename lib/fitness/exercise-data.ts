import { Exercise3DConfig } from "@/components/fitness/3d/gltf-exercise-viewer";

export const EXERCISE_LIBRARY: Record<string, Exercise3DConfig> = {
  "incline-bench": {
    id: "incline-bench",
    name: "Incline Bench Press",
    category: "Chest",
    movementPattern: "Incline Push",
    equipment: ["Barbell", "Incline Bench"],
    primaryMuscles: ["chest", "shoulders"],
    secondaryMuscles: ["triceps", "arms"],
    defaultSets: 5,
    defaultReps: "8",
    defaultWeightKg: 72,
    instructions: [
      "Set incline bench to 30-45 degrees.",
      "Unrack the barbell over your upper chest.",
      "Lower the bar under control until it lightly touches your upper chest.",
      "Press explosively upward to full lock-out."
    ],
    postureCue: "Keep upper back pinned to bench; elbows at 45° angle."
  },
  "dumbbell-bench": {
    id: "dumbbell-bench",
    name: "Dumbbell Bench Press",
    category: "Chest",
    movementPattern: "Horizontal Push",
    equipment: ["Dumbbells", "Flat Bench"],
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders", "arms"],
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 27,
    instructions: [
      "Lie flat on bench holding dumbbells at chest width.",
      "Press dumbbells up until arms are extended above chest.",
      "Lower under control with elbows slightly flared.",
      "Squeeze chest at the top of the rep."
    ],
    postureCue: "Maintain natural arch in lower back; feet flat on floor."
  },
  "barbell-row": {
    id: "barbell-row",
    name: "Bent-Over Barbell Row",
    category: "Back",
    movementPattern: "Horizontal Pull",
    equipment: ["Barbell"],
    primaryMuscles: ["back", "arms"],
    secondaryMuscles: ["shoulders", "core", "hamstrings"],
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 60,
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
    equipment: ["Dumbbell", "Flat Bench"],
    primaryMuscles: ["back", "arms"],
    secondaryMuscles: ["shoulders", "core"],
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 24,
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
    defaultSets: 4,
    defaultReps: "12",
    defaultWeightKg: 55,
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
    equipment: ["Pec Deck / Cable Machine"],
    primaryMuscles: ["shoulders", "back"],
    secondaryMuscles: ["arms"],
    defaultSets: 4,
    defaultReps: "15",
    defaultWeightKg: 35,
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
    equipment: ["Dumbbell", "Flat Bench"],
    primaryMuscles: ["triceps", "arms"],
    secondaryMuscles: ["shoulders"],
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 9,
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
    equipment: ["Cable Machine", "Rope Attachment"],
    primaryMuscles: ["triceps", "arms"],
    secondaryMuscles: ["forearms"],
    defaultSets: 4,
    defaultReps: "12",
    defaultWeightKg: 14,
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
    defaultSets: 4,
    defaultReps: "12",
    defaultWeightKg: 14,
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
    equipment: ["Bodyweight", "Mat"],
    primaryMuscles: ["abs", "core"],
    secondaryMuscles: ["hip flexors"],
    defaultSets: 4,
    defaultReps: "20",
    defaultWeightKg: 0,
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
    movementPattern: "Side Flexion",
    equipment: ["Dumbbell"],
    primaryMuscles: ["obliques", "core"],
    secondaryMuscles: ["lower back"],
    defaultSets: 4,
    defaultReps: "15",
    defaultWeightKg: 16,
    instructions: [
      "Stand upright holding dumbbell in right hand.",
      "Bend torso to the right side allowing dumbbell to lower.",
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
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 80,
    instructions: [
      "Unrack bar across upper traps and step back.",
      "Inhale deep, brace core, and sit hips back and down.",
      "Squat down until thighs are parallel to ground.",
      "Drive through mid-foot back up to lockout."
    ],
    postureCue: "Keep chest tall and knees tracking over toes."
  },
  "pushup": {
    id: "pushup",
    name: "Standard Push-Up",
    category: "Chest",
    movementPattern: "Horizontal Push",
    equipment: ["Bodyweight"],
    primaryMuscles: ["chest", "shoulders"],
    secondaryMuscles: ["triceps", "core"],
    defaultSets: 3,
    defaultReps: "15",
    defaultWeightKg: 0,
    instructions: [
      "Set hands slightly wider than shoulders in high plank.",
      "Lower chest until 1 inch off ground.",
      "Press floor away to full arm extension.",
      "Maintain straight body line from head to heels."
    ],
    postureCue: "Squeeze glutes and brace core to prevent sagging hips."
  },
  "rdl": {
    id: "rdl",
    name: "Romanian Deadlift (RDL)",
    category: "Legs",
    movementPattern: "Hinge",
    equipment: ["Barbell"],
    primaryMuscles: ["hamstrings", "glutes"],
    secondaryMuscles: ["lower back", "core"],
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 70,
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
    defaultSets: 4,
    defaultReps: "10",
    defaultWeightKg: 20,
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
    defaultSets: 3,
    defaultReps: "45s",
    defaultWeightKg: 0,
    instructions: [
      "Place forearms on floor with elbows directly under shoulders.",
      "Extend legs back on toes.",
      "Engage core, tuck pelvis slightly, and squeeze glutes.",
      "Hold isometric contraction for target duration."
    ],
    postureCue: "Keep neck neutral looking down at hands."
  }
};
