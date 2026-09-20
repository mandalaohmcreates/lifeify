/**
 * services/fitness/ExerciseService.ts
 *
 * Master Exercise Service for Lifeify Platform
 * ─────────────────────────────────────────────
 * Architecture:
 *   Lifeify Frontend → Lifeify API → ExerciseService → Adapters (ExerciseDB + FreeExerciseDB)
 *
 * Exposes canonical LifeifyExercise records, decouples external API formats,
 * provides candidate alternative selection for the adaptive engine, and handles
 * multi-source attribution, provider filtering & caching.
 */

import {
  LifeifyExercise,
  ExerciseSearchQuery,
  NormalizedMuscleId,
  NormalizedEquipmentId,
  ExerciseFamilyId,
  ExerciseProviderSource,
} from "./types";
import { ExerciseDBAdapter } from "./providers/exercisedb/ExerciseDBAdapter";
import { FreeExerciseDBClient } from "./providers/free-exercise-db/FreeExerciseDBClient";
import { CanonicalStore } from "@/lib/fitness/canonical-store";
import { MUSCLE_TAXONOMY, EQUIPMENT_TAXONOMY } from "@/lib/fitness/taxonomy";
import { EXERCISE_FAMILIES } from "@/lib/fitness/exercise-graph";
import { ExerciseRankingEngine, RankedSubstitution } from "./recommendation/ExerciseRankingEngine";

export class ExerciseServiceEngine {
  private exDbAdapter: ExerciseDBAdapter;
  private responseCache: Map<string, { data: any; expiresAt: number }> = new Map();
  private cacheTtlMs: number = 300_000;

  constructor(exDbAdapter?: ExerciseDBAdapter) {
    this.exDbAdapter = exDbAdapter || new ExerciseDBAdapter();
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

    const allSources: LifeifyExercise[] = [];

    // Source 1: Free Exercise DB
    if (!query.provider || query.provider === "ALL" || query.provider === "FREE_EXERCISE_DB") {
      try {
        const fedbList = await FreeExerciseDBClient.fetchAllExercises();
        allSources.push(...fedbList);
      } catch (err: any) {
        console.warn(`[ExerciseService] FreeExerciseDB fetch failed: ${err.message}`);
      }
    }

    // Source 2: ExerciseDB
    if (!query.provider || query.provider === "ALL" || query.provider === "EXERCISE_DB") {
      try {
        const exdbList = await this.exDbAdapter.searchExercises(query);
        allSources.push(...exdbList);
      } catch (err: any) {
        console.warn(`[ExerciseService] ExerciseDB fetch failed: ${err.message}`);
      }
    }

    // Source 3: Canonical Datastore Fallback
    if (allSources.length === 0 || query.provider === "LIFEIFY") {
      const canonicalList = CanonicalStore.search({
        q: query.q,
        bodyPart: query.bodyPart,
        muscleGroup: query.muscle,
        equipment: query.equipment,
        difficulty: query.difficulty,
        limit: query.limit,
      });
      allSources.push(...canonicalList.map((c) => this.canonicalRecordToLifeifyExercise(c)));
    }

    // Filter results
    let filtered = allSources;

    if (query.provider && query.provider !== "ALL") {
      filtered = filtered.filter((ex) => ex.source === query.provider);
    }
    if (query.q && query.q.trim().length > 0) {
      const q = query.q.toLowerCase().trim();
      filtered = filtered.filter(
        (ex) =>
          ex.canonicalName.toLowerCase().includes(q) ||
          ex.displayName.toLowerCase().includes(q) ||
          ex.primaryMuscles.some((m) => m.toLowerCase().includes(q))
      );
    }
    if (query.muscle) {
      const m = query.muscle.toLowerCase();
      filtered = filtered.filter((ex) => ex.primaryMuscles.some((pm) => pm.toLowerCase().includes(m)));
    }
    if (query.equipment) {
      const eq = query.equipment.toLowerCase();
      filtered = filtered.filter((ex) => ex.equipment.some((peq) => peq.toLowerCase().includes(eq)));
    }
    if (query.difficulty) {
      filtered = filtered.filter((ex) => ex.difficulty.toLowerCase() === query.difficulty!.toLowerCase());
    }

    const limit = query.limit || 50;
    const offset = query.offset || 0;
    const finalResult = filtered.slice(offset, offset + limit);

    this.setCache(cacheKey, finalResult);
    return finalResult;
  }

  // ── 2. Get Exercise by ID ──
  public async getExercise(id: string): Promise<LifeifyExercise | null> {
    const cacheKey = `get::${id}`;
    const cached = this.getCached<LifeifyExercise>(cacheKey);
    if (cached) return cached;

    const all = await this.searchExercises({ limit: 500 });
    const found = all.find((ex) => ex.id === id || ex.slug === id || ex.externalId === id);
    if (found) {
      this.setCache(cacheKey, found);
      return found;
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

  // ── 3. Get Ranked Exercise Alternatives (Deterministic Engine) ──
  public async getExerciseAlternatives(id: string): Promise<RankedSubstitution[]> {
    const current = await this.getExercise(id);
    if (!current) return [];
    const catalog = await this.searchExercises({ limit: 100 });
    return ExerciseRankingEngine.rankAlternatives(current, catalog);
  }

  // ── 4. Retrieve Muscle Taxonomy ──
  public getMuscleTaxonomy() {
    return MUSCLE_TAXONOMY;
  }

  // ── 5. Retrieve Equipment Taxonomy ──
  public getEquipmentTaxonomy() {
    return EQUIPMENT_TAXONOMY;
  }

  // ── 6. Retrieve Exercise Family System ──
  public getExerciseFamilies() {
    return EXERCISE_FAMILIES;
  }

  // ── Helper: Map CanonicalStore record to LifeifyExercise model ──
  private canonicalRecordToLifeifyExercise(c: any): LifeifyExercise {
    return {
      id: `life_${c.id}`,
      externalId: c.id,
      source: "LIFEIFY",
      sourceName: "Lifeify Core Graph",
      sourceUrl: "https://lifeify.ai/fitness/canonical",
      canonicalName: c.canonicalName,
      displayName: c.canonicalName,
      slug: c.slug,
      exerciseFamily: "CHEST_HORIZONTAL_PRESS",
      movementPattern: "HORIZONTAL_PUSH",
      exerciseType: c.exerciseType || "Strength",
      bodyParts: [c.bodyPart],
      primaryMuscles: (c.primaryMuscles || ["PECTORALIS_MAJOR"]) as NormalizedMuscleId[],
      secondaryMuscles: (c.secondaryMuscles || []) as NormalizedMuscleId[],
      equipment: [(c.equipment || "BARBELL") as NormalizedEquipmentId],
      difficulty: (c.difficulty as any) || "Intermediate",
      instructions: c.instructions || [],
      tips: c.coachingCues || [],
      goals: ["Strength", "Hypertrophy"],
      variations: [],
      relatedExercises: [],
      media: [
        {
          id: `media_${c.id}_mp4`,
          exerciseId: `life_${c.id}`,
          provider: "LIFEIFY",
          type: "VIDEO",
          url: c.mediaUrl,
          licenseStatus: "VERIFIED",
          attributionRequired: false,
          isActive: true,
        },
      ],
      sources: [
        {
          id: `src_canonical_${c.id}`,
          exerciseId: `life_${c.id}`,
          provider: "LIFEIFY",
          providerName: "Lifeify Core Graph",
          externalId: c.id,
          originalName: c.canonicalName,
          sourceUrl: "https://lifeify.ai/fitness/canonical",
          rawMetadata: c,
          licenseStatus: "VERIFIED",
          createdAt: new Date().toISOString(),
        },
      ],
      attribution: {
        provider: "Lifeify",
        externalId: c.id,
        license: "VERIFIED",
        text: "Lifeify Proprietary Health Graph",
      },
      licenseStatus: "VERIFIED",
      sourceMetadata: { sourcePriority: c.sourcePriority },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export const ExerciseService = new ExerciseServiceEngine();