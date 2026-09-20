export interface WorkoutInputMetrics {
  durationMinutes: number;
  rpe?: number; // 1-10
  avgHeartRate?: number;
  maxHeartRate?: number;
  age?: number;
}

export class TrainingLoadEngine {
  /**
   * Calculates a Base Training Load estimate normalized between 0-100.
   * Based loosely on session-RPE (sRPE) and TRIMP methodology.
   */
  static calculateBaseStrain(metrics: WorkoutInputMetrics): number {
    let strain = 0;

    // Method 1: sRPE (Session RPE) if available
    if (metrics.rpe && metrics.rpe > 0) {
      const rawLoad = metrics.rpe * metrics.durationMinutes;
      strain = (rawLoad / 1000) * 100;
    } 
    // Method 2: Heart Rate
    else if (metrics.avgHeartRate && metrics.age) {
      const estimatedMaxHr = 220 - metrics.age;
      const percentMax = metrics.avgHeartRate / estimatedMaxHr;
      
      let multiplier = 1.0;
      if (percentMax > 0.9) multiplier = 2.5;
      else if (percentMax > 0.8) multiplier = 2.0;
      else if (percentMax > 0.7) multiplier = 1.5;
      else if (percentMax > 0.6) multiplier = 1.0;
      else multiplier = 0.5;
      
      const rawLoad = metrics.durationMinutes * multiplier * 10;
      strain = (rawLoad / 1000) * 100;
    }
    // Method 3: Fallback (Duration only)
    else {
      const rawLoad = 6 * metrics.durationMinutes;
      strain = (rawLoad / 1000) * 100;
    }

    return Math.min(100, Math.max(0, Math.round(strain)));
  }

  static calculateRollingLoad(dailyStrains: number[]): number {
    if (dailyStrains.length === 0) return 0;
    const total = dailyStrains.reduce((a, b) => a + b, 0);
    return Math.round(total / dailyStrains.length);
  }
}
