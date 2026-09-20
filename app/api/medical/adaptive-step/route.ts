import { NextRequest, NextResponse } from "next/server";
import { calculateNextAdaptiveStep } from "@/lib/medical/adaptive-inference";
import type { AgentPersonaId } from "@/lib/medical/adaptive-types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const personaId: AgentPersonaId = body.personaId || "CLINICAL_DETECTIVE";
    const confirmedSymptoms: string[] = Array.isArray(body.confirmedSymptoms) ? body.confirmedSymptoms : [];
    const deniedSymptoms: string[] = Array.isArray(body.deniedSymptoms) ? body.deniedSymptoms : [];
    const questionHistory = Array.isArray(body.questionHistory) ? body.questionHistory : [];

    const state = calculateNextAdaptiveStep({
      personaId,
      confirmedSymptoms,
      deniedSymptoms,
      questionHistory,
    });

    return NextResponse.json({
      success: true,
      data: state,
    });
  } catch (error) {
    console.error("Adaptive step inference error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to calculate adaptive step",
      },
      { status: 500 }
    );
  }
}
