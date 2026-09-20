import { LifeifyExercise } from "../types";

export class DuplicateDetector {
  static calculateJaroWinkler(s1: string, s2: string): number {
    const a = s1.toLowerCase().trim();
    const b = s2.toLowerCase().trim();
    if (a === b) return 1.0;
    if (!a.length || !b.length) return 0.0;

    const matchDistance = Math.floor(Math.max(a.length, b.length) / 2) - 1;
    const aMatches = new Array(a.length).fill(false);
    const bMatches = new Array(b.length).fill(false);

    let matches = 0;
    for (let i = 0; i < a.length; i++) {
      const start = Math.max(0, i - matchDistance);
      const end = Math.min(i + matchDistance + 1, b.length);

      for (let j = start; j < end; j++) {
        if (!bMatches[j] && a[i] === b[j]) {
          aMatches[i] = true;
          bMatches[j] = true;
          matches++;
          break;
        }
      }
    }

    if (matches === 0) return 0.0;

    let transpositions = 0;
    let k = 0;
    for (let i = 0; i < a.length; i++) {
      if (aMatches[i]) {
        while (!bMatches[k]) k++;
        if (a[i] !== b[k]) transpositions++;
        k++;
      }
    }

    const m = matches;
    const jaro = (m / a.length + m / b.length + (m - transpositions / 2) / m) / 3;

    let prefix = 0;
    const maxPrefix = 4;
    for (let i = 0; i < Math.min(maxPrefix, a.length, b.length); i++) {
      if (a[i] === b[i]) prefix++;
      else break;
    }

    return jaro + prefix * 0.1 * (1 - jaro);
  }

  static computeMatchConfidence(ex1: LifeifyExercise, ex2: LifeifyExercise): number {
    const nameScore = this.calculateJaroWinkler(ex1.canonicalName, ex2.canonicalName);

    const pMuscles1 = new Set(ex1.primaryMuscles);
    const pMuscles2 = new Set(ex2.primaryMuscles);
    let muscleOverlap = 0;
    pMuscles1.forEach((m) => {
      if (pMuscles2.has(m)) muscleOverlap++;
    });
    const muscleScore = pMuscles1.size > 0 ? muscleOverlap / Math.max(pMuscles1.size, pMuscles2.size) : 0.5;

    const eq1 = new Set(ex1.equipment);
    const eq2 = new Set(ex2.equipment);
    let eqOverlap = 0;
    eq1.forEach((e) => {
      if (eq2.has(e)) eqOverlap++;
    });
    const equipmentScore = eq1.size > 0 ? eqOverlap / Math.max(eq1.size, eq2.size) : 0.5;

    const patternScore = ex1.movementPattern === ex2.movementPattern ? 1.0 : 0.0;

    const weightedScore =
      nameScore * 0.55 +
      muscleScore * 0.20 +
      equipmentScore * 0.15 +
      patternScore * 0.10;

    return Number(weightedScore.toFixed(2));
  }
}