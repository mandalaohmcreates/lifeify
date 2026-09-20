import { LifeifyExercise } from "../../types";
import { FreeExerciseDBAdapter } from "./FreeExerciseDBAdapter";

const FREE_EXERCISE_DB_JSON_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";

let _cache: LifeifyExercise[] | null = null;

export class FreeExerciseDBClient {
  static async fetchAllExercises(): Promise<LifeifyExercise[]> {
    if (_cache && _cache.length > 0) return _cache;
    try {
      const res = await fetch(FREE_EXERCISE_DB_JSON_URL, {
        next: { revalidate: 86400 },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) return [];
      const adapted = FreeExerciseDBAdapter.adaptArray(data);
      _cache = adapted;
      return adapted;
    } catch (e) {
      console.warn("[FreeExerciseDBClient] External fetch failed, returning static seed:", e);
      return [];
    }
  }

  static async search(query: string): Promise<LifeifyExercise[]> {
    const all = await this.fetchAllExercises();
    if (!query || !query.trim()) return all.slice(0, 25);
    const q = query.toLowerCase().trim();
    return all.filter(
      (ex) =>
        ex.canonicalName.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.equipment.some((eq) => eq.toLowerCase().includes(q))
    );
  }
}