import { NextRequest, NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";
import { ExerciseProviderSource } from "@/services/fitness/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || undefined;
    const provider = (searchParams.get("provider") as ExerciseProviderSource) || undefined;
    const muscle = searchParams.get("muscle") || undefined;
    const equipment = searchParams.get("equipment") || undefined;
    const bodyPart = searchParams.get("bodyPart") || undefined;
    const difficulty = searchParams.get("difficulty") || undefined;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined;

    const exercises = await ExerciseService.searchExercises({
      q,
      provider,
      muscle,
      equipment,
      bodyPart,
      difficulty,
      limit,
    });

    return NextResponse.json({
      success: true,
      count: exercises.length,
      exercises,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch exercises" },
      { status: 500 }
    );
  }
}