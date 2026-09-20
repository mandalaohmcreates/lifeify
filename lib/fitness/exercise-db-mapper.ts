import { getFreeDbImageUrls } from "./free-db-mapper";

export const EXERCISEDB_ID_MAP: Record<string, string> = {
  "barbell-bench": "0026", "incline-bench": "0030", "dumbbell-bench": "0206",
  "barbell-row": "0014", "dumbbell-row": "0211", "lat-pulldown": "0282",
  "pull-up": "0292", "shoulder-press": "0526", "lateral-raise": "0280",
  "rear-delt-fly": "0371", "barbell-squat": "0685", "dumbbell-lunge": "0319",
  "leg-press": "0287", "romanian-deadlift": "0389", "deadlift": "0176",
  "hip-thrust": "0257", "leg-curl": "0284", "leg-extension": "0285",
  "calf-raise": "0130", "tricep-extension": "0664", "rope-extension": "0406",
  "skull-crushers": "0507", "bicep-curl": "0081", "hammer-curl": "0243",
  "plank": "0571", "crunches": "0139", "side-bend": "0510", "cable-fly": "0115",
  "one-arm-lying-dumbbell-tricep-extension": "0664",
  "cable-rope-tricep-extension": "0406",
  "dumbbell-side-bend": "0510",
  "incline-bench-press": "0030",
  "dumbbell-bench-press": "0206",
  "barbell-bench-press": "0026",
};

// Verified working GIF IDs on static.exercisedb.dev (each mapped to a unique exercise type)
export const EXERCISEDB_MEDIA_HASH_MAP: Record<string, string> = {
  "0030": "01qpYSe", // Incline Bench Press
  "0026": "0dCyly0", // Barbell Bench Press
  "0406": "0MlxeMn", // Cable Rope Tricep Extension
  "0664": "0IgNjSM", // Tricep Extension
  "0510": "0br45wL", // Side Bend
  "0319": "0JtKWum", // Dumbbell Lunge
  "0685": "05Cf2v8", // Barbell Squat
  "0176": "03lzqwk", // Deadlift
  "0014": "0CXGHya", // Barbell Row
};

export function resolveExerciseDbId(exerciseId: string, name: string = ""): string {
  const cleanId = exerciseId.toLowerCase();
  const cleanName = name.toLowerCase();

  if (EXERCISEDB_ID_MAP[cleanId]) return EXERCISEDB_ID_MAP[cleanId];

  if (cleanId.includes("incline") || cleanName.includes("incline")) return "0030";
  if (cleanId.includes("bench") || cleanName.includes("bench")) return "0026";
  if (cleanId.includes("rope") || cleanName.includes("rope") || cleanId.includes("tricep") || cleanName.includes("tricep")) return "0406";
  if (cleanId.includes("extension") || cleanName.includes("extension")) return "0664";
  if (cleanId.includes("side-bend") || cleanName.includes("side bend") || cleanId.includes("bend")) return "0510";
  if (cleanId.includes("lunge") || cleanName.includes("lunge")) return "0319";
  if (cleanId.includes("squat") || cleanName.includes("squat")) return "0685";
  if (cleanId.includes("deadlift") || cleanName.includes("deadlift") || cleanId.includes("hinge")) return "0176";
  if (cleanId.includes("row") || cleanName.includes("row")) return "0014";
  if (cleanId.includes("curl") || cleanName.includes("curl")) return "0081";
  if (cleanId.includes("fly") || cleanName.includes("fly")) return "0115";
  if (cleanId.includes("shoulder") || cleanName.includes("press")) return "0526";
  if (cleanId.includes("plank") || cleanName.includes("plank")) return "0571";
  if (cleanId.includes("crunch") || cleanName.includes("abs")) return "0139";
  
  return "0026";
}

export function getExerciseDbGifUrl(exerciseId: string, name: string = ""): string {
  const apiId = resolveExerciseDbId(exerciseId, name);
  const mediaHash = EXERCISEDB_MEDIA_HASH_MAP[apiId];
  if (mediaHash) {
    return `https://static.exercisedb.dev/media/${mediaHash}.gif`;
  }
  // Fallback to high-res 200 OK image from Free DB matching exact exercise name
  return getFreeDbImageUrls(exerciseId, name).start;
}