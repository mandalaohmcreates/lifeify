import { NextRequest, NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const exercises = await ExerciseService.searchExercises({ q, limit: 20 });
    return NextResponse.json({ success: true, count: exercises.length, exercises });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}