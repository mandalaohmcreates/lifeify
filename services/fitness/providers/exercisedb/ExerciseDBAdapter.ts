/**
 * services/fitness/providers/exercisedb/ExerciseDBAdapter.ts
 * The isolated adapter implementing the Lifeify provider contract for ExerciseDB.
 */

import { LifeifyExercise, ExerciseSearchQuery } from "../../types";
import { ExerciseDBClient } from "./ExerciseDBClient";
import { ExerciseDBValidator } from "./ExerciseDBValidator";
import { ExerciseDBMapper } from "./ExerciseDBMapper";

export class ExerciseDBAdapter {
  private client: ExerciseDBClient;
  private memoryCache: Map<string, LifeifyExercise> = new Map();

  constructor(client?: ExerciseDBClient) {
    this.client = client || new ExerciseDBClient();
  }

  public async getExerciseById(id: string): Promise<LifeifyExercise | null> {
    const cleanId = id.replace(/^life_/, "").replace(/^exr_/, "");
    if (this.memoryCache.has(cleanId)) {
      return this.memoryCache.get(cleanId)!;
    }

    const raw = await this.client.fetchRawExercise(cleanId);
    if (!raw || !ExerciseDBValidator.validate(raw).valid) {
      return null;
    }

    const canonical = ExerciseDBMapper.toCanonical(raw);
    this.memoryCache.set(cleanId, canonical);
    return canonical;
  }

  public async getAllExercises(): Promise<LifeifyExercise[]> {
    if (this.memoryCache.size > 10) {
      return Array.from(this.memoryCache.values());
    }

    const rawList = await this.client.fetchRawCatalog();
    const validList = ExerciseDBValidator.filterValidRecords(rawList);
    const canonicalList = validList.map((raw) => {
      const ex = ExerciseDBMapper.toCanonical(raw);
      this.memoryCache.set(ex.externalId, ex);
      return ex;
    });

    return canonicalList;
  }

  public async searchExercises(query: ExerciseSearchQuery): Promise<LifeifyExercise[]> {
    const all = await this.getAllExercises();
    let results = all;

    if (query.q) {
      const qLow = query.q.toLowerCase().trim();
      results = results.filter(
        (ex) =>
          ex.canonicalName.toLowerCase().includes(qLow) ||
          ex.bodyParts.some((b) => b.toLowerCase().includes(qLow)) ||
          ex.primaryMuscles.some((m) => m.toLowerCase().includes(qLow)) ||
          ex.equipment.some((eq) => eq.toLowerCase().includes(qLow))
      );
    }

    if (query.muscle) {
      const mLow = query.muscle.toLowerCase();
      results = results.filter(
        (ex) =>
          ex.primaryMuscles.includes(mLow as any) ||
          ex.secondaryMuscles.includes(mLow as any)
      );
    }

    if (query.equipment) {
      const eqLow = query.equipment.toLowerCase();
      results = results.filter((ex) => ex.equipment.includes(eqLow as any));
    }

    if (query.familyId) {
      results = results.filter((ex) => ex.familyId === query.familyId);
    }

    if (query.limit) {
      results = results.slice(0, query.limit);
    }

    return results;
  }
}