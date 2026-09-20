import { NextResponse } from 'next/server';
import { RecoveryEngine } from '@/lib/core-engine/fitness/recovery-engine';

export async function GET() {
  try {
    const readiness = RecoveryEngine.calculateReadiness({
      sleepScore: 62,
      recentStrain: 72,
      subjectiveEnergy: 5,
    });
    const recommendation = RecoveryEngine.getTrainingRecommendation(readiness);
    return NextResponse.json({
      readinessScore: readiness,
      recommendation,
      context: { sleepScore: 62, recentStrain: 72, subjectiveEnergy: 5 },
    });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
