import path from "path";
import fs from "fs";
import { resolveExerciseDbId, EXERCISEDB_ID_MAP } from "./exercise-db-mapper";

export type AnimationSource = "vital" | "free_exercise_db" | "exercisedb" | "workoutx" | "none";

export interface AnimationMedia {
  primaryUrl: string;
  primaryType: "mp4" | "gif" | "jpg" | "png" | "none";
  primarySource: AnimationSource;
  vital?: { mp4Url: string; videoIndex: number; available: boolean };
  freeExerciseDb?: { imageUrl0: string; imageUrl1: string; available: boolean };
  exerciseDb?: { gifUrl: string; apiExerciseId?: string; available: boolean };
  workoutX?: { videoUrl?: string; thumbnailUrl?: string; apiExerciseId?: string; available: boolean };
}

interface VitalExerciseEntry {
  id: number;
  name: string;
  bodyPart?: string;
  muscles?: string[];
}

let _vitalManifest: VitalExerciseEntry[] | null = null;

function loadVitalManifest(): VitalExerciseEntry[] {
  if (_vitalManifest) return _vitalManifest;
  try {
    const p = path.join(process.cwd(), "public", "fitness-assets", "vital", "free", "50gymworkouts.json");
    if (fs.existsSync(p)) {
      const data = JSON.parse(fs.readFileSync(p, "utf-8"));
      _vitalManifest = Array.isArray(data) ? data : (data.exercises || data.workouts || Object.values(data));
    } else {
      _vitalManifest = Array.from({ length: 50 }, (_, i) => ({ id: i + 51, name: `Exercise ${i + 51}` }));
    }
  } catch { _vitalManifest = []; }
  return _vitalManifest!;
}

function vitalIndexForExercise(exerciseId: string): number {
  const manifest = loadVitalManifest();
  const idLower = exerciseId.toLowerCase().replace(/-/g, " ");
  for (const entry of manifest) {
    if (entry.name && entry.name.toLowerCase().includes(idLower)) return entry.id;
  }
  let hash = 0;
  for (let i = 0; i < exerciseId.length; i++) { hash = ((hash << 5) - hash) + exerciseId.charCodeAt(i); hash |= 0; }
  return 51 + (Math.abs(hash) % 50);
}

const FREE_DB_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";
const EXDB_GIF_BASE = "https://raw.githubusercontent.com/exercisedb/exercisedb-api/main/gifs";

const WORKOUTX_BASE = "https://api.workoutx.co/v1";
interface WxEx { id: string; name: string; gifUrl?: string; videoUrl?: string; }
const _wxCache = new Map<string, WxEx>();

async function fetchWx(name: string): Promise<WxEx | null> {
  const key = process.env.WORKOUTX_API_KEY;
  if (!key) return null;
  const k = name.toLowerCase();
  if (_wxCache.has(k)) return _wxCache.get(k)!;
  try {
    const res = await fetch(`${WORKOUTX_BASE}/exercises?name=${encodeURIComponent(name)}&limit=1`, {
      headers: { Authorization: `Bearer ${key}`, "X-API-Key": key },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const ex = Array.isArray(data) ? data[0] : data?.exercises?.[0] || data?.data?.[0] || null;
    if (ex) _wxCache.set(k, ex);
    return ex || null;
  } catch { return null; }
}

export async function resolveAnimationMedia(
  exerciseId: string,
  exerciseName: string,
  opts: { includeWorkoutX?: boolean } = {}
): Promise<AnimationMedia> {
  const idx = vitalIndexForExercise(exerciseId);
  const vitalUrl = `/fitness-assets/vital/free/animations/${String(idx).padStart(4, "0")}.mp4`;
  const img0 = `${FREE_DB_BASE}/${exerciseId}/0.jpg`;
  const img1 = `${FREE_DB_BASE}/${exerciseId}/1.jpg`;
  
  const apiId = resolveExerciseDbId(exerciseId, exerciseName);
  const gifUrl = `${EXDB_GIF_BASE}/${apiId}.gif`;

  const wx = opts.includeWorkoutX !== false ? await fetchWx(exerciseName) : null;
  const primary = wx?.videoUrl || vitalUrl;
  const primaryType: AnimationMedia["primaryType"] = wx?.videoUrl ? "mp4" : "mp4";
  const primarySource: AnimationSource = wx?.videoUrl ? "workoutx" : "vital";

  return {
    primaryUrl: primary, primaryType, primarySource,
    vital: { mp4Url: vitalUrl, videoIndex: idx, available: true },
    freeExerciseDb: { imageUrl0: img0, imageUrl1: img1, available: true },
    exerciseDb: { gifUrl, apiExerciseId: apiId, available: true },
    workoutX: { videoUrl: wx?.videoUrl, thumbnailUrl: wx?.gifUrl, apiExerciseId: wx?.id, available: !!wx },
  };
}

export class AnimationLibrary {
  static async resolve(id: string, name: string, opts?: { includeWorkoutX?: boolean }): Promise<AnimationMedia> {
    return resolveAnimationMedia(id, name, opts);
  }
  static getVitalManifest() { return loadVitalManifest(); }
  static vitalMp4Url(index: number): string {
    return `/fitness-assets/vital/free/animations/${String(index).padStart(4, "0")}.mp4`;
  }
  static exerciseDbGifUrl(id: string, name: string = ""): string {
    const apiId = resolveExerciseDbId(id, name);
    return `${EXDB_GIF_BASE}/${apiId}.gif`;
  }
  static freeDbImageUrls(id: string): { start: string; end: string } {
    return { start: `${FREE_DB_BASE}/${id}/0.jpg`, end: `${FREE_DB_BASE}/${id}/1.jpg` };
  }
}