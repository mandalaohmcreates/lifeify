import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { HealthIntelligenceEngine } from '@/lib/ai/health-intelligence';

export async function GET() {
  try {
    const user = await requireUser();
    const engine = new HealthIntelligenceEngine(user.id);
    const insight = await engine.generateDailyBriefing();
    
    return NextResponse.json(insight);
  } catch (error) {
    console.error("AI Insight Error:", error);
    return NextResponse.json({ error: "Failed to generate health insight" }, { status: 500 });
  }
}
