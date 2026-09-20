import { NextRequest, NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const alternatives = await ExerciseService.getExerciseAlternatives(id);
    return NextResponse.json({ success: true, count: alternatives.length, alternatives });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}