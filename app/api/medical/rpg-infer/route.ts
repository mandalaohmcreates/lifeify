import { NextRequest, NextResponse } from "next/server";
import { evaluateRPGQuest, RPG_20_QUESTIONS, type RPGQuestEvaluationInput } from "@/lib/medical/rpg-quest-engine";
import { generateGeminiNarrative } from "@/lib/medical/generative-narrative";
import { GenerationCohort } from "@/lib/medical/rpg-generation-data";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as (RPGQuestEvaluationInput & { cohort?: GenerationCohort; customApiKey?: string });

    const telemetryData = body.telemetry || {
      connected: true,
      endpoint: "http://localhost:1234",
      heartRate: 76,
      spO2: 98,
      sleepHours: 6.5,
      dailySteps: 7200,
      stressScore: 55,
      lastSyncedAt: new Date().toISOString(),
    };

    const result = evaluateRPGQuest({
      characterName: body.characterName || "Adventurer",
      characterClass: body.characterClass || "WARRIOR",
      answers: body.answers || {},
      telemetry: telemetryData,
      age: body.age || 35,
    });

    // If Gemini key is available, generate personalized narrative
    const cohort: GenerationCohort = body.cohort || (body.age && body.age <= 27 ? "GEN_Z" : body.age && body.age <= 43 ? "MILLENNIAL" : "GEN_X_BOOMER");
    const topDis = result.inferenceResult.topCandidate;

    if (topDis) {
      const aiDecree = await generateGeminiNarrative({
        characterName: result.characterName,
        characterClass: result.characterClass,
        cohort,
        topDisease: topDis.diseaseName,
        matchScore: topDis.matchScore,
        uncoveredSymptoms: result.uncoveredSymptoms.map((s) => s.name),
        vitalityHp: result.statsRadar.vitality,
        customApiKey: body.customApiKey,
      });

      if (aiDecree) {
        result.oracleDecree = aiDecree;
      }
    }

    return NextResponse.json({
      ok: true,
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error evaluating RPG quest inference:", error);
    return NextResponse.json(
      {
        ok: false,
        success: false,
        error: error.message || "Internal server error during RPG health quest analysis",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    success: true,
    totalQuestions: RPG_20_QUESTIONS.length,
    questions: RPG_20_QUESTIONS,
  });
}
