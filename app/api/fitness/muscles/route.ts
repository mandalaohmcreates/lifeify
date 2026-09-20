import { NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET() {
  const muscles = ExerciseService.getMuscleTaxonomy();
  return NextResponse.json({ success: true, count: Object.keys(muscles).length, muscles });
}