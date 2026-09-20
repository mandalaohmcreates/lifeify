import { NextRequest, NextResponse } from "next/server";
import { analyzeHabitsAndHealth, type DailyHabitsInput } from "@/lib/medical/lifestyle-analyzer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as DailyHabitsInput;

    const result = analyzeHabitsAndHealth({
      sleepHours: typeof body.sleepHours === "number" ? body.sleepHours : 7,
      sleepQuality: body.sleepQuality || "GOOD",
      waterIntakeLiters: typeof body.waterIntakeLiters === "number" ? body.waterIntakeLiters : 2.0,
      activityLevel: body.activityLevel || "MODERATE",
      screenTimeHours: typeof body.screenTimeHours === "number" ? body.screenTimeHours : 6,
      stressLevel: typeof body.stressLevel === "number" ? body.stressLevel : 5,
      dietType: body.dietType || "BALANCED",
      caffeineCups: typeof body.caffeineCups === "number" ? body.caffeineCups : 1,
      reportedSymptoms: body.reportedSymptoms || [],
      age: body.age || 35,
    });

    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error evaluating habit quiz inference:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Internal server error during habit quiz analysis",
      },
      { status: 500 }
    );
  }
}
