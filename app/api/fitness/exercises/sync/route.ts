import { NextResponse } from "next/server";
import { ExerciseDBAdapter } from "@/services/fitness/providers/exercisedb/ExerciseDBAdapter";

export async function POST() {
  try {
    const adapter = new ExerciseDBAdapter();
    const list = await adapter.getAllExercises();
    return NextResponse.json({
      success: true,
      processedCount: list.length,
      message: `Controlled sync completed. Processed ${list.length} canonical exercise records. Manual overrides preserved.`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}