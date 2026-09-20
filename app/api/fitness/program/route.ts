import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FitnessPlanGenerator } from "@/lib/fitness/plan-generator";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const program = await prisma.fitnessProgram.findFirst({
      where: { userId: user.id, active: true },
      include: {
        phases: {
          orderBy: { phaseNumber: "asc" },
          include: {
            weeks: { orderBy: { weekNumber: "asc" } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, program });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.fitnessProfile.findUnique({
      where: { userId: user.id },
    });

    const equipment = profile?.equipment ? JSON.parse(profile.equipment) : ["dumbbells", "barbell", "bench"];
    const daysPerWeek = profile?.availableDays || 4;
    const minutesPerSession = profile?.availableMinutes || 45;
    const goal = profile?.primaryGoal || "Muscle Gain";
    const fitnessLevel = profile?.fitnessLevel || "Intermediate";

    const generated = await FitnessPlanGenerator.generateProgram({
      goal,
      fitnessLevel,
      daysPerWeek,
      minutesPerSession,
      equipment,
    });

    // Deactivate existing active programs
    await prisma.fitnessProgram.updateMany({
      where: { userId: user.id, active: true },
      data: { active: false },
    });

    // Create new program hierarchy
    const program = await prisma.fitnessProgram.create({
      data: {
        userId: user.id,
        title: generated.title,
        description: generated.description,
        targetGoal: generated.targetGoal,
        totalWeeks: generated.totalWeeks,
        currentWeek: 1,
        daysPerWeek: generated.daysPerWeek,
        sessionDuration: minutesPerSession,
        active: true,
        phases: {
          create: generated.phases.map((p) => ({
            phaseNumber: p.phaseNumber,
            title: p.title,
            focus: p.focus,
            startWeek: p.startWeek,
            endWeek: p.endWeek,
            weeks: {
              create: Array.from({ length: p.endWeek - p.startWeek + 1 }, (_, i) => ({
                weekNumber: p.startWeek + i,
                title: `Week ${p.startWeek + i}`,
                workoutsJson: JSON.stringify(p.workouts),
              })),
            },
          })),
        },
      },
      include: {
        phases: {
          include: { weeks: true },
        },
      },
    });

    return NextResponse.json({ success: true, program });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
