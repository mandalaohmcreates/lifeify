import { prisma } from "@/lib/prisma";
import { ExerciseService } from "@/services/fitness/ExerciseService";
import { ProgressiveOverloadEngine } from "@/lib/fitness/progressive-overload";
import { NutritionEngine } from "@/lib/fitness/nutrition-engine";

export class FitnessCoachTools {
  public static async getUserProfile(userId: string) {
    const profile = await prisma.fitnessProfile.findUnique({
      where: { userId },
    });
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, plan: true },
    });
    const healthProfile = await prisma.healthProfile.findUnique({
      where: { userId },
    });

    return {
      name: user?.name || "Athlete",
      plan: user?.plan || "FREE",
      primaryGoal: profile?.primaryGoal || "Muscle Gain",
      fitnessLevel: profile?.fitnessLevel || "Intermediate",
      availableDays: profile?.availableDays || 4,
      availableMinutes: profile?.availableMinutes || 45,
      equipment: profile?.equipment ? JSON.parse(profile.equipment) : ["dumbbells", "barbell"],
      weightKg: healthProfile?.weightKg || 70,
      heightCm: healthProfile?.heightCm || 175,
      age: healthProfile?.age || 25,
      sex: healthProfile?.sex || "male",
    };
  }

  public static async getWorkout(userId: string) {
    const activeProgram = await prisma.fitnessProgram.findFirst({
      where: { userId, active: true },
      include: {
        phases: {
          take: 1,
          include: { weeks: { take: 1 } },
        },
      },
    });

    if (!activeProgram || !activeProgram.phases[0]?.weeks[0]) {
      return { hasProgram: false, message: "No active multi-week program found." };
    }

    const week = activeProgram.phases[0].weeks[0];
    const workouts = JSON.parse(week.workoutsJson || "[]");

    return {
      hasProgram: true,
      programTitle: activeProgram.title,
      currentWeek: activeProgram.currentWeek,
      todayWorkout: workouts[0] || null,
    };
  }

  public static async getExerciseHistory(userId: string, exerciseId: string) {
    const pr = await prisma.exercisePR.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
    });

    const recentSets = await prisma.workoutSet.findMany({
      where: { exerciseId, session: { userId } },
      take: 10,
      orderBy: { id: "desc" },
    });

    return {
      exerciseId,
      pr: pr
        ? {
            maxWeightKg: pr.maxWeightKg,
            maxReps: pr.maxReps,
            estimatedOneRm: pr.estimatedOneRm,
            achievedAt: pr.achievedAt,
          }
        : null,
      recentSets: recentSets.map((s) => ({
        setNumber: s.setNumber,
        weightKg: s.weightKg,
        reps: s.reps,
        rpe: s.rpe,
      })),
    };
  }

  public static async findExerciseAlternatives(exerciseId: string) {
    const alternatives = await ExerciseService.getExerciseAlternatives(exerciseId);
    return alternatives.slice(0, 5).map((a) => ({
      exerciseId: a.exercise.id,
      name: a.exercise.displayName,
      movementPattern: a.exercise.movementPattern,
      equipment: a.exercise.equipment[0],
      confidence: Math.round(a.score * 100) + "%",
    }));
  }

  public static async getNutritionTargets(userId: string) {
    const profile = await this.getUserProfile(userId);
    const targets = NutritionEngine.calculateTargets({
      weightKg: profile.weightKg,
      heightCm: profile.heightCm,
      age: profile.age,
      sex: profile.sex as any,
      activityLevel: "moderate",
      goal: profile.primaryGoal as any,
    });
    return targets;
  }

  public static async calculateProgression(userId: string, exerciseId: string) {
    const history = await this.getExerciseHistory(userId, exerciseId);
    if (!history.recentSets || history.recentSets.length === 0) {
      return { recommendation: "Start with moderate load (10-12 reps at RPE 7)." };
    }
    const rec = ProgressiveOverloadEngine.getNextRecommendation(
      history.recentSets.map((s) => ({ weightKg: s.weightKg || 20, reps: s.reps || 10, rpe: s.rpe || 8 })),
      10
    );
    return rec;
  }
}
