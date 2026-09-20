export const INITIAL_EXERCISES = [
  {
    name: "Bodyweight Squat",
    category: "Strength",
    equipment: "None",
    muscleGroups: JSON.stringify(["Quadriceps", "Glutes", "Hamstrings"]),
    movementPattern: "Squat",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Keep chest up", "Push hips back and down", "Keep knees aligned with toes"])
  },
  {
    name: "Goblet Squat",
    category: "Strength",
    equipment: "Dumbbell",
    muscleGroups: JSON.stringify(["Quadriceps", "Glutes", "Core"]),
    movementPattern: "Squat",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Hold dumbbell vertically against chest", "Keep elbows tucked", "Squat down until elbows touch knees"])
  },
  {
    name: "Push-Up",
    category: "Strength",
    equipment: "None",
    muscleGroups: JSON.stringify(["Chest", "Shoulders", "Triceps", "Core"]),
    movementPattern: "Push",
    difficulty: "Intermediate",
    instructions: JSON.stringify(["Keep body in a straight line", "Lower until chest is slightly above floor", "Push back up"])
  },
  {
    name: "Incline Push-Up",
    category: "Strength",
    equipment: "None",
    muscleGroups: JSON.stringify(["Chest", "Shoulders", "Triceps"]),
    movementPattern: "Push",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Place hands on elevated surface", "Keep body straight", "Lower chest to surface"])
  },
  {
    name: "Dumbbell Romanian Deadlift",
    category: "Strength",
    equipment: "Dumbbell",
    muscleGroups: JSON.stringify(["Hamstrings", "Glutes", "Lower Back"]),
    movementPattern: "Hinge",
    difficulty: "Intermediate",
    instructions: JSON.stringify(["Hinge at hips", "Keep slight bend in knees", "Lower dumbbells while keeping back flat"])
  },
  {
    name: "Dumbbell Row",
    category: "Strength",
    equipment: "Dumbbell",
    muscleGroups: JSON.stringify(["Latissimus Dorsi", "Rhomboids", "Biceps"]),
    movementPattern: "Pull",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Hinge forward", "Pull dumbbell to hip", "Squeeze shoulder blade at top"])
  },
  {
    name: "Plank",
    category: "Strength",
    equipment: "None",
    muscleGroups: JSON.stringify(["Core", "Shoulders"]),
    movementPattern: "Core",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Rest on forearms", "Keep body in straight line", "Squeeze glutes and core"])
  },
  {
    name: "Brisk Walk",
    category: "Cardio",
    equipment: "None",
    muscleGroups: JSON.stringify(["Legs", "Heart"]),
    movementPattern: "Locomotion",
    difficulty: "Beginner",
    instructions: JSON.stringify(["Maintain a brisk pace", "Keep heart rate in Zone 2"])
  }
];
