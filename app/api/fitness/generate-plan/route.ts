import { NextRequest, NextResponse } from 'next/server';
import { RecoveryEngine } from '@/lib/core-engine/fitness/recovery-engine';
import { INITIAL_EXERCISES } from '@/lib/core-engine/fitness/exercise-db';

interface GeneratedExercise {
  exercise: string;
  sets: number;
  reps: number;
  restSeconds: number;
  targetIntensity: string;
  equipment: string;
  muscleGroups: string[];
}

function selectExercises(equipment: string[], level: string, minutes: number, decision: string): GeneratedExercise[] {
  const available = INITIAL_EXERCISES.filter(ex => {
    if (ex.equipment === 'None') return true;
    return equipment.some(eq => ex.equipment.toLowerCase().includes(eq.toLowerCase()));
  });

  const isRecovery = decision === 'RECOVER' || decision === 'REST';
  const isReduce = decision === 'REDUCE';
  const maxExercises = minutes <= 20 ? 3 : minutes <= 30 ? 4 : minutes <= 45 ? 5 : 6;

  const exercises: GeneratedExercise[] = [];
  for (const ex of available.slice(0, maxExercises)) {
    const sets = isRecovery ? 2 : isReduce ? 2 : level === 'Beginner' ? 3 : 3;
    const reps = isRecovery ? 8 : isReduce ? 10 : level === 'Beginner' ? 10 : 12;
    exercises.push({
      exercise: ex.name,
      sets,
      reps,
      restSeconds: isRecovery ? 120 : 90,
      targetIntensity: isRecovery ? 'low' : isReduce ? 'moderate' : 'moderate-high',
      equipment: ex.equipment,
      muscleGroups: JSON.parse(ex.muscleGroups),
    });
  }
  return exercises;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      goal = 'General Fitness',
      fitnessLevel = 'Beginner',
      availableMinutes = 30,
      equipment = ['Bodyweight only'],
      sleepScore = 70,
      recentStrain = 50,
      subjectiveEnergy = 6,
    } = body;

    const readiness = RecoveryEngine.calculateReadiness({ sleepScore, recentStrain, subjectiveEnergy });
    const decision = RecoveryEngine.getTrainingRecommendation(readiness);
    const exercises = selectExercises(equipment, fitnessLevel, availableMinutes, decision);
    const intensity = decision === 'PROGRESS' ? 'HIGH' : decision === 'MAINTAIN' ? 'MODERATE' : 'LOW';

    let reason = '';
    if (decision === 'RECOVER' || decision === 'REST') {
      reason = 'Your recent training load is elevated and recovery is below baseline. Today focuses on active recovery.';
    } else if (decision === 'REDUCE') {
      reason = "Moderate readiness detected. Today's session is adjusted to lower intensity to support recovery.";
    } else if (decision === 'MAINTAIN') {
      reason = "Your readiness is good. Today's session maintains your current training pattern.";
    } else {
      reason = "Readiness is optimal. Today's plan pushes progression within your training cycle.";
    }

    const plan = {
      title: decision === 'RECOVER' ? 'Recovery-Focused Session' : decision === 'REDUCE' ? 'Adjusted Training' : `${goal} Training`,
      objective: goal,
      durationMinutes: availableMinutes,
      intensity,
      readinessScore: readiness,
      decision,
      reason,
      warmup: [{ exercise: 'Joint Circles + Light Walk', sets: 1, reps: 1, restSeconds: 0, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Full Body'] }],
      exercises,
      cooldown: [{ exercise: 'Static Stretching', sets: 1, reps: 1, restSeconds: 0, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Full Body'] }],
      recoveryGuidance: [
        readiness < 50 ? 'Prioritize sleep tonight and reassess readiness tomorrow.' : 'Maintain hydration and adequate protein intake post-workout.',
      ],
      safetyNotes: ['This plan is a LIFIFY Training Load Estimate and does not replace professional fitness guidance.'],
      confidence: readiness > 70 ? 'HIGH' : 'MODERATE',
    };

    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
