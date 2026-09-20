import { NextRequest, NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const exercise = await ExerciseService.getExercise(id);

    if (!exercise) {
      return NextResponse.json(
        { success: false, error: "Exercise not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, exercise });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch exercise" },
      { status: 500 }
    );
  }
}