import { NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET() {
  const families = ExerciseService.getExerciseFamilies();
  return NextResponse.json({ success: true, count: Object.keys(families).length, families });
}