import { NextRequest, NextResponse } from "next/server";
import { AdaptiveExerciseEngine } from "@/lib/fitness/adaptive-exercise-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = AdaptiveExerciseEngine.selectSubstitution({
      trigger: body.trigger || "EQUIPMENT_UNAVAILABLE",
      currentExerciseId: body.currentExerciseId || "barbell-bench",
      userEquipment: body.userEquipment || ["dumbbell", "bench"],
      userGoal: body.userGoal || "HYPERTROPHY",
      fitnessLevel: body.fitnessLevel || "INTERMEDIATE",
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}