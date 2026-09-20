import { NextRequest, NextResponse } from 'next/server';
import { FitnessCoachAI } from '@/lib/ai/fitness-coach';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('lifeify_session');

    if (!session) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const profile = await req.json();

    if (!profile || !profile.goal || !profile.fitnessLevel || !profile.daysPerWeek) {
      return new NextResponse(JSON.stringify({ error: 'Incomplete profile data' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const workoutPlan = await FitnessCoachAI.generateWorkoutPlan({
      goal: profile.goal,
      fitnessLevel: profile.fitnessLevel,
      equipment: profile.equipment || [],
      daysPerWeek: profile.daysPerWeek,
      injuryNotes: profile.injuryNotes,
    });

    return NextResponse.json(workoutPlan);
  } catch (error: any) {
    console.error('Generate workout error:', error);
    return new NextResponse(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
