import { ExerciseService } from "@/services/fitness/ExerciseService";
import { LifeifyExercise } from "@/services/fitness/types";

export interface ProgramGenerationRequest {
  goal: string; // Fat Loss, Muscle Gain, Strength, Endurance, Recomposition
  fitnessLevel: string; // Beginner, Intermediate, Advanced
  daysPerWeek: number; // 2 to 6
  minutesPerSession: number; // 15 to 90
  equipment: string[]; // ["dumbbells", "barbell", "bench", ...]
  restrictions?: string[];
}

export interface GeneratedWorkoutExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  targetRpe: number;
  restSeconds: number;
  postureCue?: string;
  equipment: string;
}

export interface GeneratedWorkout {
  name: string;
  focus: string;
  estimatedMinutes: number;
  exercises: GeneratedWorkoutExercise[];
}

export interface GeneratedPhase {
  phaseNumber: number;
  title: string;
  focus: string;
  startWeek: number;
  endWeek: number;
  workouts: GeneratedWorkout[];
}

export interface GeneratedProgram {
  title: string;
  description: string;
  targetGoal: string;
  totalWeeks: number;
  daysPerWeek: number;
  phases: GeneratedPhase[];
}

export class FitnessPlanGenerator {
  public static async generateProgram(req: ProgramGenerationRequest): Promise<GeneratedProgram> {
    const catalog = await ExerciseService.searchExercises({ limit: 200 });

    // Filter by available equipment
    const userEq = req.equipment.map((e) => e.toLowerCase());
    const availableCatalog = catalog.filter((ex) =>
      ex.equipment.some((eq) => userEq.includes(eq.toLowerCase()) || eq.toLowerCase() === "bodyweight" || userEq.includes("bodyweight"))
    );

    const safeCatalog = availableCatalog.length > 5 ? availableCatalog : catalog;

    const days = Math.min(6, Math.max(2, req.daysPerWeek));
    const title = `${req.fitnessLevel.toUpperCase()} ${req.goal.toUpperCase()} 12-WEEK COACH PROGRAM`;

    // 12-Week Periodized Split Structure
    const phases: GeneratedPhase[] = [
      {
        phaseNumber: 1,
        title: "Phase 1: Foundation & Hypertrophy",
        focus: "Volume & Technique",
        startWeek: 1,
        endWeek: 4,
        workouts: this.buildSplitWorkouts(days, safeCatalog, "hypertrophy", req.minutesPerSession),
      },
      {
        phaseNumber: 2,
        title: "Phase 2: Progressive Overload & Load",
        focus: "Strength & Progressive Load",
        startWeek: 5,
        endWeek: 8,
        workouts: this.buildSplitWorkouts(days, safeCatalog, "strength", req.minutesPerSession),
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Peak Intensity & Density",
        focus: "Maximum Overload & Density",
        startWeek: 9,
        endWeek: 12,
        workouts: this.buildSplitWorkouts(days, safeCatalog, "peak", req.minutesPerSession),
      },
    ];

    return {
      title,
      description: `Scientifically periodized 12-week program designed for ${req.goal} using ${days} training days per week.`,
      targetGoal: req.goal,
      totalWeeks: 12,
      daysPerWeek: days,
      phases,
    };
  }

  private static buildSplitWorkouts(
    days: number,
    catalog: LifeifyExercise[],
    phaseType: "hypertrophy" | "strength" | "peak",
    minutes: number
  ): GeneratedWorkout[] {
    const exerciseCount = minutes <= 30 ? 4 : minutes <= 45 ? 5 : 6;

    if (days === 2) {
      return [
        this.createWorkout("Full Body A", "Full Body Compound", ["horizontal_push", "vertical_pull", "squat", "hinge", "triceps"], catalog, phaseType, exerciseCount),
        this.createWorkout("Full Body B", "Full Body Overload", ["incline_push", "horizontal_pull", "lunge", "biceps", "abs"], catalog, phaseType, exerciseCount),
      ];
    }

    if (days === 3) {
      return [
        this.createWorkout("Push Day", "Chest, Shoulders & Triceps", ["horizontal_push", "incline_push", "shoulder_press", "triceps"], catalog, phaseType, exerciseCount),
        this.createWorkout("Pull Day", "Back, Rear Delts & Biceps", ["vertical_pull", "horizontal_pull", "rear_delt", "biceps"], catalog, phaseType, exerciseCount),
        this.createWorkout("Legs & Core", "Quads, Hamstrings & Abs", ["squat", "hinge", "lunge", "abs"], catalog, phaseType, exerciseCount),
      ];
    }

    if (days === 4) {
      return [
        this.createWorkout("Upper Body Power", "Chest, Back & Shoulders", ["horizontal_push", "horizontal_pull", "shoulder_press", "triceps"], catalog, phaseType, exerciseCount),
        this.createWorkout("Lower Body Power", "Quads & Glutes", ["squat", "lunge", "abs"], catalog, phaseType, exerciseCount),
        this.createWorkout("Upper Body Hypertrophy", "Chest, Back & Arms", ["incline_push", "vertical_pull", "biceps", "triceps"], catalog, phaseType, exerciseCount),
        this.createWorkout("Lower Body & Posterior", "Hinge & Calves", ["hinge", "lunge", "abs"], catalog, phaseType, exerciseCount),
      ];
    }

    // 5 or 6 days PPL / Upper-Lower
    return [
      this.createWorkout("Push Focus", "Chest & Triceps", ["horizontal_push", "incline_push", "triceps"], catalog, phaseType, exerciseCount),
      this.createWorkout("Pull Focus", "Back & Biceps", ["vertical_pull", "horizontal_pull", "biceps"], catalog, phaseType, exerciseCount),
      this.createWorkout("Legs Focus", "Quads & Hamstrings", ["squat", "hinge", "lunge"], catalog, phaseType, exerciseCount),
      this.createWorkout("Shoulders & Arms", "Delts & Core", ["shoulder_press", "rear_delt", "biceps", "triceps"], catalog, phaseType, exerciseCount),
      this.createWorkout("Full Body Overload", "Compound Conditioning", ["horizontal_push", "vertical_pull", "squat", "abs"], catalog, phaseType, exerciseCount),
    ];
  }

  private static createWorkout(
    name: string,
    focus: string,
    patterns: string[],
    catalog: LifeifyExercise[],
    phaseType: "hypertrophy" | "strength" | "peak",
    count: number
  ): GeneratedWorkout {
    const exercises: GeneratedWorkoutExercise[] = [];
    const usedIds = new Set<string>();

    for (const pat of patterns) {
      if (exercises.length >= count) break;
      const match = catalog.find(
        (ex) => !usedIds.has(ex.id) && (ex.movementPattern.toLowerCase().includes(pat) || ex.primaryMuscles.some((m) => m.toLowerCase().includes(pat)))
      ) || catalog.find((ex) => !usedIds.has(ex.id));

      if (match) {
        usedIds.add(match.id);
        const repConfig =
          phaseType === "hypertrophy"
            ? { sets: 3, reps: "10-12", rpe: 7, rest: 60 }
            : phaseType === "strength"
            ? { sets: 4, reps: "6-8", rpe: 8, rest: 90 }
            : { sets: 4, reps: "4-6", rpe: 9, rest: 120 };

        exercises.push({
          exerciseId: match.id,
          name: match.displayName,
          sets: repConfig.sets,
          reps: repConfig.reps,
          targetRpe: repConfig.rpe,
          restSeconds: repConfig.rest,
          postureCue: match.tips?.[0] || "Keep core engaged and maintain stable control.",
          equipment: match.equipment?.[0] || "Barbell",
        });
      }
    }

    return {
      name,
      focus,
      estimatedMinutes: exercises.length * 9,
      exercises,
    };
  }
}
