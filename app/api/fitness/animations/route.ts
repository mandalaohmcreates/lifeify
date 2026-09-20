import { NextRequest, NextResponse } from "next/server";
import { AnimationLibrary, resolveAnimationMedia } from "@/lib/fitness/animation-library";
import { EXERCISE_LIBRARY } from "@/lib/fitness/exercise-data";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const exerciseId = searchParams.get("exerciseId");
    const source = searchParams.get("source");
    const bodyPart = searchParams.get("bodyPart");

    if (exerciseId) {
      const ex = EXERCISE_LIBRARY[exerciseId];
      const name = ex?.name || exerciseId.replace(/-/g, " ");
      const media = await resolveAnimationMedia(exerciseId, name, { includeWorkoutX: true });
      return NextResponse.json({
        success: true,
        exercise: {
          id: exerciseId,
          name,
          ...(ex ? {
            category: ex.category,
            equipment: ex.equipment,
            primaryMuscles: ex.primaryMuscles,
            secondaryMuscles: ex.secondaryMuscles,
            instructions: ex.instructions,
            postureCue: ex.postureCue,
          } : {}),
        },
        media,
        sources: {
          vital: { label: "Vital Animations MP4", url: media.vital?.mp4Url, type: "video/mp4", available: media.vital?.available },
          freeExerciseDb: { label: "Free Exercise DB", urlStart: media.freeExerciseDb?.imageUrl0, urlEnd: media.freeExerciseDb?.imageUrl1, type: "image/jpg", available: media.freeExerciseDb?.available },
          exerciseDb: { label: "ExerciseDB Animated GIF", url: media.exerciseDb?.gifUrl, type: "image/gif", available: media.exerciseDb?.available, apiId: media.exerciseDb?.apiExerciseId },
          workoutX: { label: "WorkoutX", videoUrl: media.workoutX?.videoUrl, thumbnailUrl: media.workoutX?.thumbnailUrl, available: media.workoutX?.available },
        },
      });
    }

    if (source === "vital") {
      const manifest = AnimationLibrary.getVitalManifest();
      const entries = manifest.map((entry) => ({ ...entry, mp4Url: AnimationLibrary.vitalMp4Url(entry.id) }));
      return NextResponse.json({ success: true, count: entries.length, exercises: entries });
    }

    let exercises = Object.values(EXERCISE_LIBRARY);
    if (bodyPart) {
      exercises = exercises.filter(
        (ex) =>
          ex.category?.toLowerCase().includes(bodyPart.toLowerCase()) ||
          ex.primaryMuscles?.some((m) => m.toLowerCase().includes(bodyPart.toLowerCase()))
      );
    }

    const results = exercises.map((ex) => ({
      id: ex.id,
      name: ex.name,
      category: ex.category,
      equipment: ex.equipment,
      primaryMuscles: ex.primaryMuscles,
      secondaryMuscles: ex.secondaryMuscles,
      media: {
        vital: AnimationLibrary.vitalMp4Url(51 + (ex.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 50)),
        freeExerciseDb: AnimationLibrary.freeDbImageUrls(ex.id),
        exerciseDb: AnimationLibrary.exerciseDbGifUrl(ex.id),
      },
    }));

    return NextResponse.json({ success: true, count: results.length, exercises: results });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || "Failed to resolve animations" }, { status: 500 });
  }
}