export interface RecoveryMetrics {
  sleepScore?: number; // 0-100
  recentStrain: number; // 0-100
  hrvBaseline?: number;
  hrvCurrent?: number;
  restingHrBaseline?: number;
  restingHrCurrent?: number;
  subjectiveEnergy?: number; // 1-10
}

export class RecoveryEngine {
  /**
   * Calculates a Readiness Index (0-100) using strain, sleep, and HRV deviations.
   */
  static calculateReadiness(metrics: RecoveryMetrics): number {
    // Start at a baseline of 100
    let readiness = 100;

    // 1. Sleep Penalty (up to -40)
    if (metrics.sleepScore !== undefined) {
      if (metrics.sleepScore < 50) readiness -= 30;
      else if (metrics.sleepScore < 70) readiness -= 15;
      else if (metrics.sleepScore < 85) readiness -= 5;
    }

    // 2. Recent Strain Penalty (up to -40)
    if (metrics.recentStrain > 80) readiness -= 35;
    else if (metrics.recentStrain > 60) readiness -= 20;
    else if (metrics.recentStrain > 40) readiness -= 10;

    // 3. HRV Deviation (up to -20 or +10)
    if (metrics.hrvCurrent && metrics.hrvBaseline) {
      const hrvRatio = metrics.hrvCurrent / metrics.hrvBaseline;
      if (hrvRatio < 0.8) readiness -= 20;
      else if (hrvRatio < 0.9) readiness -= 10;
      else if (hrvRatio > 1.1) readiness += 10;
    }

    // 4. Subjective Energy (Modifier)
    if (metrics.subjectiveEnergy !== undefined) {
      if (metrics.subjectiveEnergy <= 3) readiness -= 15;
      if (metrics.subjectiveEnergy >= 8) readiness += 10;
    }

    return Math.min(100, Math.max(0, Math.round(readiness)));
  }

  static getTrainingRecommendation(readiness: number): 'PROGRESS' | 'MAINTAIN' | 'REDUCE' | 'RECOVER' | 'REST' {
    if (readiness >= 85) return 'PROGRESS';
    if (readiness >= 70) return 'MAINTAIN';
    if (readiness >= 50) return 'REDUCE';
    if (readiness >= 30) return 'RECOVER';
    return 'REST';
  }
}
