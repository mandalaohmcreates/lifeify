import { NextRequest, NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { currentExerciseId, userEquipment } = body;
    const alternatives = await ExerciseService.getExerciseAlternatives(currentExerciseId || "barbell-bench");

    const selected = alternatives.find((ex) =>
      userEquipment ? ex.exercise.equipment.some((eq: string) => userEquipment.includes(eq)) : true
    )?.exercise || alternatives[0]?.exercise;

    return NextResponse.json({
      success: true,
      substitutedExercise: selected || null,
      message: "Your workout has been optimized.",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}