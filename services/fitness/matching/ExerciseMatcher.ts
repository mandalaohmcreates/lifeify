import { LifeifyExercise, ExerciseSourceRecord } from "../types";
import { DuplicateDetector } from "./DuplicateDetector";

export interface MergedCanonicalExercise extends LifeifyExercise {
  mergedSources: ExerciseSourceRecord[];
  isMergedDuplicate: boolean;
}

export class ExerciseMatcher {
  private static readonly CONFIDENCE_THRESHOLD = 0.85;

  static mergeProviderDatasets(
    exDbExercises: LifeifyExercise[],
    freeDbExercises: LifeifyExercise[]
  ): { canonicalList: MergedCanonicalExercise[]; reviewRequired: Array<{ ex1: LifeifyExercise; ex2: LifeifyExercise; confidence: number }> } {
    const canonicalMap = new Map<string, MergedCanonicalExercise>();
    const reviewRequired: Array<{ ex1: LifeifyExercise; ex2: LifeifyExercise; confidence: number }> = [];

    exDbExercises.forEach((ex) => {
      canonicalMap.set(ex.slug, {
        ...ex,
        mergedSources: ex.sources || [],
        isMergedDuplicate: false,
      });
    });

    freeDbExercises.forEach((freeEx) => {
      let bestMatch: MergedCanonicalExercise | null = null;
      let maxConfidence = 0;

      for (const canonical of canonicalMap.values()) {
        const confidence = DuplicateDetector.computeMatchConfidence(freeEx, canonical);
        if (confidence > maxConfidence) {
          maxConfidence = confidence;
          bestMatch = canonical;
        }
      }

      if (bestMatch && maxConfidence >= this.CONFIDENCE_THRESHOLD) {
        bestMatch.mergedSources.push(...freeEx.sources);
        bestMatch.media.push(...freeEx.media);
        bestMatch.isMergedDuplicate = true;
      } else if (bestMatch && maxConfidence >= 0.65) {
        reviewRequired.push({ ex1: freeEx, ex2: bestMatch, confidence: maxConfidence });
        canonicalMap.set(freeEx.slug, {
          ...freeEx,
          mergedSources: freeEx.sources || [],
          isMergedDuplicate: false,
        });
      } else {
        canonicalMap.set(freeEx.slug, {
          ...freeEx,
          mergedSources: freeEx.sources || [],
          isMergedDuplicate: false,
        });
      }
    });

    return {
      canonicalList: Array.from(canonicalMap.values()),
      reviewRequired,
    };
  }
}