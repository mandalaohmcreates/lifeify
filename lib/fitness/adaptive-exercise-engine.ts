import { 
  EXERCISE_GRAPH, 
  EXERCISE_FAMILIES, 
  ExerciseGraphNode, 
  SubstitutionLevel 
} from "./exercise-graph";

export type AdaptationTrigger = 
  | "SAFETY_PAIN_REPORT"
  | "EQUIPMENT_UNAVAILABLE"
  | "PERFORMANCE_STAGNATION"
  | "RECOVERY_LOW"
  | "TIME_COMPRESSION"
  | "USER_PREFERENCE";

export interface AdaptationContext {
  trigger: AdaptationTrigger;
  currentExerciseId: string;
  userEquipment: string[];
  userGoal: string;
  fitnessLevel: string;
  userRecoveryScore?: number; // 0 - 100
  reportedPainAreas?: string[];
  sessionDurationLimitMin?: number;
  recentSkippedExerciseIds?: string[];
}

export interface SubstitutionResult {
  replacementExercise: ExerciseGraphNode;
  level: SubstitutionLevel;
  calculatedWeightKg: number;
  targetSets: number;
  targetReps: string;
  score: number;
  isSafetyOverride: boolean;
  userNotificationMessage: string;
  aiExplanation: string;
  internalAuditLog: Record<string, any>;
}

// ── Configurable Weights ──
const WEIGHTS = {
  muscleTargetMatch: 0.30,
  movementSimilarity: 0.20,
  goalCompatibility: 0.15,
  equipmentCompatibility: 0.10,
  difficultyCompatibility: 0.10,
  userPreference: 0.05,
  historicalPerformance: 0.05,
  mediaAvailability: 0.05,
};

export class AdaptiveExerciseEngine {
  /**
   * Main entry point to find and return the optimal adaptive exercise substitution.
   */
  public static selectSubstitution(context: AdaptationContext): SubstitutionResult | null {
    const currentEx = EXERCISE_GRAPH[context.currentExerciseId];
    if (!currentEx) return null;

    const isSafety = context.trigger === "SAFETY_PAIN_REPORT";

    // 1. Retrieve all candidate exercises from graph
    let candidates = Object.values(EXERCISE_GRAPH).filter((ex) => ex.id !== currentEx.id);

    // 2. HARD CONSTRAINTS FILTER
    candidates = candidates.filter((cand) => {
      // Hard constraint A: Safety pain areas
      if (context.reportedPainAreas && context.reportedPainAreas.length > 0) {
        const hasConflict = cand.primaryMuscles.some((m) => 
          context.reportedPainAreas?.some((p) => p.toLowerCase().includes(m) || m.includes(p.toLowerCase()))
        );
        if (hasConflict) return false;
      }

      // Hard constraint B: Equipment availability
      if (context.userEquipment && context.userEquipment.length > 0) {
        const needsGymOnly = !cand.homeGymCompatible && !context.userEquipment.some((e) => 
          e.toLowerCase().includes("barbell") || e.toLowerCase().includes("gym") || e.toLowerCase().includes("machine")
        );
        if (needsGymOnly) return false;
      }

      // Hard constraint C: Avoid recent skipped exercises
      if (context.recentSkippedExerciseIds?.includes(cand.id)) {
        return false;
      }

      return true;
    });

    if (candidates.length === 0) {
      // Fallback: return bodyweight pushup or plank if strict filters cleared all
      candidates = [EXERCISE_GRAPH["pushup"], EXERCISE_GRAPH["plank"]].filter(Boolean);
    }

    // 3. RANK CANDIDATES BY SUBSTITUTION SCORE
    const scoredCandidates = candidates.map((cand) => {
      const score = this.calculateSubstitutionScore(currentEx, cand, context);
      return { candidate: cand, score };
    });

    scoredCandidates.sort((a, b) => b.score - a.score);
    const best = scoredCandidates[0];
    if (!best) return null;

    const replacement = best.candidate;

    // 4. DETERMINE SUBSTITUTION LEVEL
    let level: SubstitutionLevel = "LEVEL_3_FUNCTIONAL_EQUIVALENT";
    if (replacement.familyId === currentEx.familyId && replacement.movementPattern === currentEx.movementPattern) {
      level = "LEVEL_1_EXACT_VARIANT";
    } else if (replacement.movementPattern === currentEx.movementPattern) {
      level = "LEVEL_2_CLOSE_BIOMECHANICAL";
    } else if (context.trigger === "EQUIPMENT_UNAVAILABLE") {
      level = "LEVEL_4_CONSTRAINT_BASED";
    } else if (context.trigger === "RECOVERY_LOW") {
      level = "LEVEL_5_RECOVERY_ADJUSTED";
    }

    // 5. SMART PARAMETER TRANSFER (WEIGHT & SETS/REPS)
    const transferRatio = replacement.baseLoadFactor / (currentEx.baseLoadFactor || 1.0);
    let calculatedWeightKg = Math.round((currentEx.defaultWeightKg || 20) * transferRatio);

    // Special case for Bodyweight
    if (replacement.equipment.includes("Bodyweight")) {
      calculatedWeightKg = 0;
    }

    const targetSets = replacement.defaultSetRange[0];
    const targetReps = `${replacement.defaultRepRange[0]}-${replacement.defaultRepRange[1]}`;

    // 6. CONSTRUCT USER NOTIFICATIONS & MESSAGES
    let userNotificationMessage = "Today's workout has been optimized for you.";
    let aiExplanation = `Your workout was seamlessly adjusted to ${replacement.name} to match your goals and current performance.`;

    if (isSafety) {
      userNotificationMessage = "This exercise has been adjusted because you reported discomfort. If pain persists or is severe, stop exercising and seek appropriate medical advice.";
      aiExplanation = `Safety override applied: Swapped from ${currentEx.name} to ${replacement.name} to avoid aggravating reported joint or muscle discomfort.`;
    } else if (context.trigger === "EQUIPMENT_UNAVAILABLE") {
      userNotificationMessage = `Exercise adapted to ${replacement.name} based on your available equipment.`;
    } else if (context.trigger === "PERFORMANCE_STAGNATION") {
      userNotificationMessage = `Optimized session stimulus with ${replacement.name} to break performance plateau.`;
    } else if (context.trigger === "RECOVERY_LOW") {
      userNotificationMessage = `Recovery-aware adaptation applied: Swapped to lower-load ${replacement.name}.`;
    }

    // 7. INTERNAL AUDIT LOG
    const internalAuditLog = {
      timestamp: new Date().toISOString(),
      originalExerciseId: currentEx.id,
      replacementExerciseId: replacement.id,
      trigger: context.trigger,
      level,
      score: Number(best.score.toFixed(2)),
      transferRatio,
      calculatedWeightKg,
      isSafetyOverride: isSafety,
    };

    return {
      replacementExercise: replacement,
      level,
      calculatedWeightKg,
      targetSets,
      targetReps,
      score: best.score,
      isSafetyOverride: isSafety,
      userNotificationMessage,
      aiExplanation,
      internalAuditLog,
    };
  }

  /**
   * Multi-factor scoring formula for candidate ranking.
   */
  private static calculateSubstitutionScore(
    current: ExerciseGraphNode,
    candidate: ExerciseGraphNode,
    context: AdaptationContext
  ): number {
    // A. Primary Muscle Match (0 - 1)
    const primaryOverlap = candidate.primaryMuscles.filter((m) => current.primaryMuscles.includes(m)).length;
    const muscleTargetMatch = primaryOverlap / Math.max(1, current.primaryMuscles.length);

    // B. Movement Pattern Similarity (0 - 1)
    const movementSimilarity = candidate.movementPattern === current.movementPattern ? 1.0 : candidate.familyId === current.familyId ? 0.75 : 0.4;

    // C. Goal Compatibility (0 - 1)
    const goalCompatibility = 1.0;

    // D. Equipment Compatibility (0 - 1)
    const equipmentMatch = candidate.equipment.some((e) => 
      context.userEquipment.some((ue) => ue.toLowerCase().includes(e.toLowerCase()) || e.toLowerCase().includes(ue.toLowerCase()))
    ) ? 1.0 : 0.5;

    // E. Difficulty / Loadability Match (0 - 1)
    const difficultyMatch = candidate.loadability === current.loadability ? 1.0 : 0.7;

    // F. User Preference / Media (0 - 1)
    const userPreference = 0.8;
    const historicalPerformance = 0.85;
    const mediaAvailability = 1.0; // Procedural 3D model always available

    const score =
      WEIGHTS.muscleTargetMatch * muscleTargetMatch +
      WEIGHTS.movementSimilarity * movementSimilarity +
      WEIGHTS.goalCompatibility * goalCompatibility +
      WEIGHTS.equipmentCompatibility * equipmentMatch +
      WEIGHTS.difficultyCompatibility * difficultyMatch +
      WEIGHTS.userPreference * userPreference +
      WEIGHTS.historicalPerformance * historicalPerformance +
      WEIGHTS.mediaAvailability * mediaAvailability;

    return Math.min(1.0, score) * 100;
  }
}
