import { prisma } from "@/lib/prisma";

export interface SetPerformance {
  weightKg: number;
  reps: number;
  rpe?: number;
  targetReps?: number;
}

export interface OverloadRecommendation {
  recommendedWeightKg: number;
  recommendedReps: string;
  reasoning: string;
  loadChangeKg: number;
}

export class ProgressiveOverloadEngine {
  public static calculateOneRm(weightKg: number, reps: number): number {
    if (reps <= 0 || weightKg <= 0) return 0;
    if (reps === 1) return weightKg;
    // Epley Formula: 1RM = Weight * (1 + Reps / 30)
    return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
  }

  public static getNextRecommendation(
    previousSets: SetPerformance[],
    targetReps: number = 10
  ): OverloadRecommendation {
    if (!previousSets || previousSets.length === 0) {
      return {
        recommendedWeightKg: 20,
        recommendedReps: `${targetReps}`,
        reasoning: "Baseline initial set recommendation.",
        loadChangeKg: 0,
      };
    }

    const lastSet = previousSets[previousSets.length - 1];
    const avgWeight = previousSets.reduce((a, c) => a + c.weightKg, 0) / previousSets.length;
    const avgRpe = previousSets.reduce((a, c) => a + (c.rpe || 8), 0) / previousSets.length;
    const allHitTarget = previousSets.every((s) => s.reps >= targetReps);

    if (allHitTarget && avgRpe <= 7.5) {
      const increment = avgWeight >= 50 ? 2.5 : 1.25;
      const nextWeight = Math.round((avgWeight + increment) * 10) / 10;
      return {
        recommendedWeightKg: nextWeight,
        recommendedReps: `${Math.max(6, targetReps - 2)}-${targetReps}`,
        reasoning: `Hit all target reps with low exertion (RPE ${avgRpe.toFixed(1)}). Increased load by +${increment}kg.`,
        loadChangeKg: increment,
      };
    }

    if (allHitTarget && avgRpe <= 9) {
      return {
        recommendedWeightKg: avgWeight,
        recommendedReps: `${targetReps + 1}`,
        reasoning: `Maintained weight (${avgWeight}kg). Progressing rep target by +1 rep.`,
        loadChangeKg: 0,
      };
    }

    if (avgRpe >= 9.5) {
      const reduction = avgWeight >= 40 ? 2.5 : 1.0;
      const nextWeight = Math.max(0, Math.round((avgWeight - reduction) * 10) / 10);
      return {
        recommendedWeightKg: nextWeight,
        recommendedReps: `${targetReps}`,
        reasoning: `High perceived exertion (RPE ${avgRpe.toFixed(1)}). Deloading load slightly by -${reduction}kg for optimal recovery.`,
        loadChangeKg: -reduction,
      };
    }

    return {
      recommendedWeightKg: avgWeight,
      recommendedReps: `${targetReps}`,
      reasoning: "Solid performance. Maintain current load to consolidate form.",
      loadChangeKg: 0,
    };
  }

  public static async logCompletedSetAndCheckPR(
    userId: string,
    exerciseId: string,
    exerciseName: string,
    weightKg: number,
    reps: number
  ): Promise<{ isNewPr: boolean; prMessage?: string; prType?: string }> {
    const oneRm = this.calculateOneRm(weightKg, reps);
    const volume = weightKg * reps;

    const existingPr = await prisma.exercisePR.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
    });

    if (!existingPr) {
      await prisma.exercisePR.create({
        data: {
          userId,
          exerciseId,
          exerciseName,
          maxWeightKg: weightKg,
          maxReps: reps,
          estimatedOneRm: oneRm,
          maxVolumeKg: volume,
        },
      });
      return {
        isNewPr: true,
        prType: "FIRST_PR",
        prMessage: `🎉 First PR set for ${exerciseName}! ${weightKg}kg × ${reps} reps (1RM: ${oneRm}kg)`,
      };
    }

    let isNewPr = false;
    let prType = "";
    let prMessage = "";

    if (weightKg > existingPr.maxWeightKg) {
      isNewPr = true;
      prType = "MAX_WEIGHT";
      prMessage = `🏆 NEW WEIGHT PR! ${weightKg}kg (Previous: ${existingPr.maxWeightKg}kg)`;
    } else if (oneRm > existingPr.estimatedOneRm) {
      isNewPr = true;
      prType = "1RM";
      prMessage = `⚡ NEW 1RM PR! ${oneRm}kg (Previous: ${existingPr.estimatedOneRm}kg)`;
    } else if (volume > existingPr.maxVolumeKg) {
      isNewPr = true;
      prType = "VOLUME";
      prMessage = `🔥 NEW SET VOLUME PR! ${volume}kg (Previous: ${existingPr.maxVolumeKg}kg)`;
    }

    if (isNewPr) {
      await prisma.exercisePR.update({
        where: { userId_exerciseId: { userId, exerciseId } },
        data: {
          maxWeightKg: Math.max(weightKg, existingPr.maxWeightKg),
          maxReps: Math.max(reps, existingPr.maxReps),
          estimatedOneRm: Math.max(oneRm, existingPr.estimatedOneRm),
          maxVolumeKg: Math.max(volume, existingPr.maxVolumeKg),
          achievedAt: new Date(),
        },
      });
    }

    return { isNewPr, prType, prMessage };
  }
}
