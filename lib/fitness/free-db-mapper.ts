/**
 * lib/fitness/free-db-mapper.ts
 * Pure, client-safe image mapper for Free Exercise DB (yuhonas/free-exercise-db).
 * Maps exercise slugs/names to exact 200 OK image paths on raw.githubusercontent.com.
 */

const FREE_DB_IMAGE_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";

export const FREEDB_IMAGE_MAP: Record<string, string> = {
  "incline-bench": "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "incline-barbell-bench-press": "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "incline bench press": "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "dumbbell-bench": "Dumbbell_Bench_Press",
  "dumbbell bench press": "Dumbbell_Bench_Press",
  "barbell-bench": "Barbell_Bench_Press_-_Medium_Grip",
  "barbell bench press": "Barbell_Bench_Press_-_Medium_Grip",
  "barbell-row": "Bent_Over_Barbell_Row",
  "bent-over barbell row": "Bent_Over_Barbell_Row",
  "dumbbell-row": "Bent_Over_Two-Dumbbell_Row",
  "single-arm dumbbell row": "Bent_Over_Two-Dumbbell_Row",
  "lat-pulldown": "Close-Grip_Front_Lat_Pulldown",
  "cable lat pulldown": "Close-Grip_Front_Lat_Pulldown",
  "rear-delt-fly": "Cable_Rear_Delt_Fly",
  "machine rear delt flyes": "Cable_Rear_Delt_Fly",
  "tricep-extension": "Cable_Incline_Triceps_Extension",
  "one arm lying dumbbell tricep extension": "Cable_Incline_Triceps_Extension",
  "rope-extension": "Cable_Rope_Overhead_Triceps_Extension",
  "cable rope tricep extension": "Cable_Rope_Overhead_Triceps_Extension",
  "bicep-curl": "Dumbbell_Alternate_Bicep_Curl",
  "standing dumbbell bicep curl": "Dumbbell_Alternate_Bicep_Curl",
  "crunches": "Crunches",
  "abdominal crunches": "Crunches",
  "side-bend": "Barbell_Side_Bend",
  "dumbbell side bend": "Barbell_Side_Bend",
  "barbell-squat": "Barbell_Full_Squat",
  "deadlift": "Barbell_Deadlift",
  "leg-press": "Leg_Press",
};

export function resolveFreeDbFolder(exerciseId: string, name: string = ""): string {
  const cleanId = exerciseId.toLowerCase().trim();
  const cleanName = name.toLowerCase().trim();

  if (FREEDB_IMAGE_MAP[cleanId]) return FREEDB_IMAGE_MAP[cleanId];
  if (FREEDB_IMAGE_MAP[cleanName]) return FREEDB_IMAGE_MAP[cleanName];

  // Try matching words in name
  for (const [key, folder] of Object.entries(FREEDB_IMAGE_MAP)) {
    if (cleanName.includes(key) || cleanId.includes(key)) {
      return folder;
    }
  }

  // Fallback: title case conversion with underscores
  const words = (name || exerciseId)
    .replace(/-/g, " ")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  const titleCased = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("_");

  return titleCased || "Barbell_Bench_Press_-_Medium_Grip";
}

export function getFreeDbImageUrls(exerciseId: string, name: string = ""): { start: string; end: string } {
  const folder = resolveFreeDbFolder(exerciseId, name);
  return {
    start: `${FREE_DB_IMAGE_BASE}/${folder}/0.jpg`,
    end: `${FREE_DB_IMAGE_BASE}/${folder}/1.jpg`,
  };
}
