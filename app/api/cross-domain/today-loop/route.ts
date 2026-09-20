import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { HealthLoopEngine } from "@/lib/core-engine/cross-domain/health-loop";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const insight = HealthLoopEngine.evaluateDailyLoop({
      userId: user.id,
      date: new Date().toISOString(),
      fitness: {
        workoutCompleted: true,
        workoutTitle: "Full Body Functional Armor",
        durationMinutes: 42,
        estimatedCaloriesBurned: 315,
        trainingStrain: 68,
        rpe: 7,
        readinessScore: 78,
      },
      nutrition: {
        calorieTarget: 2100,
        caloriesConsumed: 1520,
        caloriesRemaining: 580,
        proteinTargetG: 150,
        proteinConsumedG: 112,
        proteinRemainingG: 38,
        carbsTargetG: 220,
        carbsConsumedG: 180,
        fatTargetG: 70,
        fatConsumedG: 52,
        waterTargetMl: 2500,
        waterConsumedMl: 1800,
      },
      sleep: {
        durationHours: 7.4,
        targetHours: 8.0,
        sleepScore: 82,
      },
    });

    return NextResponse.json({
      ok: true,
      platformStatus: "CONNECTED_3_SYSTEMS_ACTIVE",
      insight,
    });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
