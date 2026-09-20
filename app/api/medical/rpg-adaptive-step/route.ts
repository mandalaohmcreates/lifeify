import { NextRequest, NextResponse } from "next/server";
import { inferDiseasesFromSymptoms } from "@/lib/medical/inference-engine";
import { GENERATION_PROFILES, GenerationCohort } from "@/lib/medical/rpg-generation-data";

export const dynamic = "force-dynamic";

export interface RPGAdaptiveQuestion {
  questionId: string;
  symptomTested: string;
  narrativePrompt: string;
  cohortVoiceNote: string;
  options: Array<{
    id: "YES" | "NO" | "UNSURE";
    label: string;
    sublabel: string;
  }>;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cohort: GenerationCohort = body.cohort || "GEN_Z";
    const confirmedSymptoms: string[] = Array.isArray(body.confirmedSymptoms) ? body.confirmedSymptoms : [];
    const deniedSymptoms: string[] = Array.isArray(body.deniedSymptoms) ? body.deniedSymptoms : [];
    const askedSymptomNames = new Set(
      Array.isArray(body.askedSymptoms) ? body.askedSymptoms.map((s: string) => s.toLowerCase()) : []
    );

    const deniedSet = new Set(deniedSymptoms.map((s) => s.toLowerCase()));

    // Run graph inference
    const inference = inferDiseasesFromSymptoms({
      symptoms: confirmedSymptoms.length > 0 ? confirmedSymptoms : ["Fatigue"],
      limit: 6,
    });

    const topCandidate = inference.candidates[0] || null;
    const runnerUp = inference.candidates[1] || null;

    const topScore = topCandidate ? topCandidate.matchScore : 0;
    const runnerUpScore = runnerUp ? runnerUp.matchScore : 0;

    // Convergence threshold: match >= 82% OR wide separation OR >= 12 clarifying questions
    const isConverged =
      (topScore >= 82 && confirmedSymptoms.length >= 4) ||
      (topScore >= 70 && topScore - runnerUpScore >= 25 && confirmedSymptoms.length >= 3) ||
      askedSymptomNames.size >= 12;

    let nextQuestion: RPGAdaptiveQuestion | null = null;

    if (!isConverged && topCandidate) {
      // Find missing core symptom in topCandidate
      const unaskedFromTop = topCandidate.missingCoreSymptoms.find(
        (m) => !deniedSet.has(m.name.toLowerCase()) && !askedSymptomNames.has(m.name.toLowerCase())
      );

      let symptomToTest = unaskedFromTop ? unaskedFromTop.name : null;

      if (!symptomToTest && runnerUp) {
        const unaskedRunner = runnerUp.missingCoreSymptoms.find(
          (m) => !deniedSet.has(m.name.toLowerCase()) && !askedSymptomNames.has(m.name.toLowerCase())
        );
        if (unaskedRunner) symptomToTest = unaskedRunner.name;
      }

      if (symptomToTest) {
        const prompt = formatCohortAdaptivePrompt(cohort, symptomToTest, topCandidate.diseaseName);
        nextQuestion = {
          questionId: `rpg_adapt_${Date.now()}_${symptomToTest.replace(/\s+/g, "_")}`,
          symptomTested: symptomToTest,
          narrativePrompt: prompt.prompt,
          cohortVoiceNote: prompt.voiceNote,
          options: [
            { id: "YES", label: prompt.yesLabel, sublabel: "Increases match certainty" },
            { id: "NO", label: prompt.noLabel, sublabel: "Rules out this specific branch" },
            { id: "UNSURE", label: prompt.unsureLabel, sublabel: "Mild or intermittent" },
          ],
        };
      }
    }

    return NextResponse.json({
      ok: true,
      success: true,
      data: {
        cohort,
        confirmedSymptoms,
        deniedSymptoms,
        currentCandidates: inference.candidates,
        topProbability: topScore,
        isConverged: isConverged || nextQuestion === null,
        nextQuestion,
        inferenceResult: inference,
      },
    });
  } catch (error: any) {
    console.error("RPG Adaptive step error:", error);
    return NextResponse.json(
      {
        ok: false,
        success: false,
        error: error.message || "Failed to compute adaptive RPG diagnostic step",
      },
      { status: 500 }
    );
  }
}

function formatCohortAdaptivePrompt(cohort: GenerationCohort, symptom: string, disease: string) {
  switch (cohort) {
    case "GEN_Z":
      return {
        prompt: `Yo chat, to verify if the final boss is "${disease}", quick vibe check: are you feeling any "${symptom}" in your system fr?`,
        voiceNote: `Validating ${symptom} locks in the diagnostic aura.`,
        yesLabel: `Yeah fr fr (Present)`,
        noLabel: `Cap, zero ${symptom} (Absent)`,
        unsureLabel: `Kinda lowkey / Not sure`,
      };
    case "MILLENNIAL":
      return {
        prompt: `Let's debug our prime candidate "${disease}". Are you experiencing any "${symptom}" during your daily routine or workday?`,
        voiceNote: `Cross-checking ${symptom} against our differential backlog.`,
        yesLabel: `Yes, definitely feeling this`,
        noLabel: `No, haven't noticed this at all`,
        unsureLabel: `Unsure / Comes and goes`,
      };
    case "GEN_X_BOOMER":
      return {
        prompt: `Taking a close look under the hood for "${disease}". Have you had any trouble with "${symptom}" lately?`,
        voiceNote: `Checking standard wear-and-tear benchmarks for ${symptom}.`,
        yesLabel: `Yes, I have that`,
        noLabel: `No, not having that problem`,
        unsureLabel: `A little bit / Hard to say`,
      };
    case "CLASSIC_FANTASY":
      return {
        prompt: `The crystal gaze settles upon "${disease}". Tell me, brave adventurer, does the affliction of "${symptom}" plague thy physical form?`,
        voiceNote: `Inscribing ${symptom} onto the sacred health parchment.`,
        yesLabel: `Verily, it troubles me (Yes)`,
        noLabel: `Nay, my body is free of it (No)`,
        unsureLabel: `Perchance / Uncertain`,
      };
  }
}
