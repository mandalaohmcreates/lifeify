import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProgressiveOverloadEngine } from "@/lib/fitness/progressive-overload";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      sessionId,
      exerciseId,
      exerciseName = "Exercise",
      setNumber = 1,
      weightKg = 0,
      reps = 10,
      rpe = 8,
      durationSeconds = 0,
    } = body;

    let activeSessionId = sessionId;

    if (!activeSessionId) {
      const activeSession = await prisma.workoutSession.create({
        data: {
          userId: user.id,
          title: "Active Workout Session",
          startTime: new Date(),
        },
      });
      activeSessionId = activeSession.id;
    }

    // Save set in DB
    const workoutSet = await prisma.workoutSet.create({
      data: {
        sessionId: activeSessionId,
        exerciseId,
        setNumber: Number(setNumber),
        weightKg: Number(weightKg),
        reps: Number(reps),
        rpe: Number(rpe),
        durationSeconds: Number(durationSeconds),
        completed: true,
      },
    });

    // Check PR
    const prResult = await ProgressiveOverloadEngine.logCompletedSetAndCheckPR(
      user.id,
      exerciseId,
      exerciseName,
      Number(weightKg),
      Number(reps)
    );

    // Calculate historical comparison vs user average for this exercise
    const previousSets = await prisma.workoutSet.findMany({
      where: {
        exerciseId,
        session: { userId: user.id },
      },
      take: 20,
    });

    const avgWeight = previousSets.length > 0
      ? previousSets.reduce((a, c) => a + (c.weightKg || 0), 0) / previousSets.length
      : Number(weightKg);

    const diffPercent = avgWeight > 0 ? Math.round(((Number(weightKg) - avgWeight) / avgWeight) * 100) : 0;

    return NextResponse.json({
      success: true,
      sessionId: activeSessionId,
      set: workoutSet,
      prResult,
      comparison: {
        avgWeightKg: Math.round(avgWeight * 10) / 10,
        diffPercent,
        badge: diffPercent > 0 ? `+${diffPercent}% vs your average` : diffPercent < 0 ? `${diffPercent}% vs average` : "Matches your average",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
