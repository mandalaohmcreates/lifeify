/**
 * services/fitness/ExerciseService.ts
 *
 * Master Exercise Service for Lifeify Platform
 * ─────────────────────────────────────────────
 * Architecture:
 *   Lifeify Frontend → Lifeify API → ExerciseService → ExerciseDBAdapter → ExerciseDB
 *
 * Exposes canonical LifeifyExercise records, decouples external API formats,
 * provides candidate alternative selection for the adaptive engine, and handles
 * soft fallbacks & caching.
 */

import {
  LifeifyExercise,
  ExerciseSearchQuery,
  NormalizedMuscleId,
  NormalizedEquipmentId,
  ExerciseFamilyId,
  ExerciseRelationship,
} from "./types";
import { ExerciseDBAdapter } from "./providers/exercisedb/ExerciseDBAdapter";
import { CanonicalStore } from "@/lib/fitness/canonical-store";
import { MUSCLE_TAXONOMY, EQUIPMENT_TAXONOMY } from "@/lib/fitness/taxonomy";
import { EXERCISE_FAMILIES } from "@/lib/fitness/exercise-graph";

export class ExerciseServiceEngine {
  private adapter: ExerciseDBAdapter;
  private responseCache: Map<string, { data: any; expiresAt: number }> = new Map();
  private cacheTtlMs: number = 300_000; // 5 min default TTL

  constructor(adapter?: ExerciseDBAdapter) {
    this.adapter = adapter || new ExerciseDBAdapter();
  }

  private getCached<T>(key: string): T | null {
    const entry = this.responseCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.responseCache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  private setCache(key: string, data: any) {
    this.responseCache.set(key, { data, expiresAt: Date.now() + this.cacheTtlMs });
  }

  // ── 1. Search Exercises ──
  public async searchExercises(query: ExerciseSearchQuery = {}): Promise<LifeifyExercise[]> {
    const cacheKey = `search::${JSON.stringify(query)}`;
    const cached = this.getCached<LifeifyExercise[]>(cacheKey);
    if (cached) return cached;

    try {
      const adapterResults = await this.adapter.searchExercises(query);
      if (adapterResults && adapterResults.length > 0) {
        this.setCache(cacheKey, adapterResults);
        return adapterResults;
      }
    } catch (err: any) {
      console.warn(`[ExerciseService] Adapter search failed, using canonical fallback: ${err.message}`);
    }

    // Canonical Datastore Fallback
    const canonicalList = CanonicalStore.search({
      q: query.q,
      bodyPart: query.bodyPart,
      muscleGroup: query.muscle,
      equipment: query.equipment,
      difficulty: query.difficulty,
      limit: query.limit,
    });

    const mapped = canonicalList.map((c) => this.canonicalRecordToLifeifyExercise(c));
    this.setCache(cacheKey, mapped);
    return mapped;
  }

  // ── 2. Get Exercise by ID ──
  public async getExercise(id: string): Promise<LifeifyExercise | null> {
    const cacheKey = `get::${id}`;
    const cached = this.getCached<LifeifyExercise>(cacheKey);
    if (cached) return cached;

    try {
      const ex = await this.adapter.getExerciseById(id);
      if (ex) {
        this.setCache(cacheKey, ex);
        return ex;
      }
    } catch (err: any) {
      console.warn(`[ExerciseService] Adapter getExercise failed for ${id}: ${err.message}`);
    }

    // Fallback to canonical store
    const c = CanonicalStore.getById(id.replace(/^life_/, ""));
    if (c) {
      const ex = this.canonicalRecordToLifeifyExercise(c);
      this.setCache(cacheKey, ex);
      return ex;
    }

    return null;
  }

  // ── 3. Get Exercise Alternatives (for Adaptive Engine) ──
  public async getExerciseAlternatives(id: string): Promise<LifeifyExercise[]> {
    const current = await this.getExercise(id);
    if (!current) return [];

    const familyExercises = await this.searchExercises({ familyId: current.familyId, limit: 10 });
    return familyExercises.filter((ex) => ex.id !== current.id);
  }

  // ── 4. Get Exercises by Muscle ──
  public async getExercisesByMuscle(muscle: NormalizedMuscleId | string): Promise<LifeifyExercise[]> {
    return this.searchExercises({ muscle });
  }

  // ── 5. Get Exercises by Equipment ──
  public async getExercisesByEquipment(equipment: NormalizedEquipmentId | string): Promise<LifeifyExercise[]> {
    return this.searchExercises({ equipment });
  }

  // ── 6. Get Exercises by Body Part ──
  public async getExercisesByBodyPart(bodyPart: string): Promise<LifeifyExercise[]> {
    return this.searchExercises({ bodyPart });
  }

  // ── 7. Get Exercises by Difficulty ──
  public async getExercisesByDifficulty(difficulty: string): Promise<LifeifyExercise[]> {
    return this.searchExercises({ difficulty });
  }

  // ── 8. Retrieve Muscle Information Taxonomy ──
  public getMuscleTaxonomy() {
    return MUSCLE_TAXONOMY;
  }

  // ── 9. Retrieve Equipment Information Taxonomy ──
  public getEquipmentTaxonomy() {
    return EQUIPMENT_TAXONOMY;
  }

  // ── 10. Retrieve Exercise Family System ──
  public getExerciseFamilies() {
    return EXERCISE_FAMILIES;
  }

  // ── Helper: Map CanonicalStore record to LifeifyExercise model ──
  private canonicalRecordToLifeifyExercise(c: any): LifeifyExercise {
    return {
      id: `life_${c.id}`,
      externalId: c.id,
      source: "canonical_store",
      canonicalName: c.canonicalName,
      slug: c.slug,
      exerciseType: c.exerciseType || "Strength",
      bodyParts: [c.bodyPart],
      primaryMuscles: c.primaryMuscles as NormalizedMuscleId[],
      secondaryMuscles: c.secondaryMuscles as NormalizedMuscleId[],
      equipment: [c.equipment as NormalizedEquipmentId],
      difficulty: (c.difficulty as any) || "Intermediate",
      familyId: "CHEST_HORIZONTAL_PRESS",
      instructions: c.instructions,
      tips: c.coachingCues,
      variations: [],
      relatedExercises: [],
      media: [
        {
          id: `media_${c.id}_mp4`,
          exerciseId: `life_${c.id}`,
          source: "vital",
          type: "VIDEO",
          url: c.mediaUrl,
          licenseStatus: "VERIFIED_COMMERCIAL",
          isPrimary: true,
        },
      ],
      sourceMetadata: { sourcePriority: c.sourcePriority },
      licenseStatus: "VERIFIED_COMMERCIAL",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export const ExerciseService = new ExerciseServiceEngine();