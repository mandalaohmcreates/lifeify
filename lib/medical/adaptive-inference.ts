import { inferDiseasesFromSymptoms } from "./inference-engine";
import {
  AgentPersonaId,
  AgentPersona,
  AGENT_PERSONAS,
  CuratedImportantSymptom,
  CURATED_IMPORTANT_SYMPTOMS,
  AdaptiveQuestion,
  AdaptiveInferenceState,
} from "./adaptive-types";

export {
  type AgentPersonaId,
  type AgentPersona,
  AGENT_PERSONAS,
  type CuratedImportantSymptom,
  CURATED_IMPORTANT_SYMPTOMS,
  type AdaptiveQuestion,
  type AdaptiveInferenceState,
};

/**
 * Generates the persona-styled phrasing for testing a discriminating symptom
 */
export function formatQuestionForPersona(personaId: AgentPersonaId, symptomName: string, topDiseaseName: string): { prompt: string; explanation: string } {

  switch (personaId) {
    case "ALCHEMIST_SAGE":
      return {
        prompt: `Seeker, as we peer into the essence of "${topDiseaseName}", tell me: does the shadow of ${symptomName} manifest within thy physical vessel?`,
        explanation: `In the ancient alchemical lore, ${symptomName} is a potent reagent that binds strongly with ${topDiseaseName}.`,
      };
    case "CLINICAL_DETECTIVE":
      return {
        prompt: `Let's test our prime suspect "${topDiseaseName}". Are you experiencing any ${symptomName}, even mildly?`,
        explanation: `If positive, this significantly narrows our differential. If absent, it helps us rule out other mimics.`,
      };
    case "CYBER_AI_SYNTH":
      return {
        prompt: `Query: Confirm telemetry status of parameter [${symptomName.toUpperCase()}]. Is this biometric indicator currently active?`,
        explanation: `Validating [${symptomName}] will reduce Bayesian entropy in the ${topDiseaseName} classification cluster.`,
      };
    case "HOLISTIC_MONK":
      return {
        prompt: `Take a gentle breath and look inward. Do you notice a disturbance resembling ${symptomName} flowing through your channels?`,
        explanation: `Recognizing ${symptomName} allows us to understand the roots of ${topDiseaseName} in your natural constitution.`,
      };
    case "TRAUMA_PARAMEDIC":
      return {
        prompt: `Triage evaluation step: Are you actively feeling ${symptomName}? Need a quick yes or no.`,
        explanation: `Checking for ${symptomName} is a priority benchmark for evaluating suspected ${topDiseaseName}.`,
      };
  }
}

/**
 * Next-Best Adaptive Question Generator based on Information Gain
 */
export function calculateNextAdaptiveStep(params: {
  personaId: AgentPersonaId;
  confirmedSymptoms: string[];
  deniedSymptoms: string[];
  questionHistory: Array<{ questionId: string; symptom: string; answer: "YES" | "NO" | "UNSURE" }>;
}): AdaptiveInferenceState {
  const confirmed = [...params.confirmedSymptoms];
  const denied = new Set(params.deniedSymptoms.map((s) => s.toLowerCase()));
  const askedSymptomNames = new Set(params.questionHistory.map((q) => q.symptom.toLowerCase()));

  // 1. Run live Knowledge Graph inference
  const inference = inferDiseasesFromSymptoms({
    symptoms: confirmed.length > 0 ? confirmed : ["Fatigue"],
    limit: 8,
  });

  const candidates = inference.candidates;
  const topCandidate = candidates[0] || null;
  const runnerUp = candidates[1] || null;

  // Probability score of top candidate
  const topScore = topCandidate ? topCandidate.matchScore : 0;
  const runnerUpScore = runnerUp ? runnerUp.matchScore : 0;

  // Convergence condition:
  // - Top score >= 82% OR
  // - Gap between top 1 and top 2 is > 25% OR
  // - Already asked 8 adaptive questions
  const isConverged =
    (topScore >= 82 && confirmed.length >= 3) ||
    (topScore >= 70 && topScore - runnerUpScore >= 25 && confirmed.length >= 2) ||
    params.questionHistory.length >= 8;

  let nextQuestion: AdaptiveQuestion | null = null;

  if (!isConverged && topCandidate) {
    // Look for unasked core symptoms in topCandidate that aren't denied yet
    const unaskedFromTop = topCandidate.missingCoreSymptoms.find(
      (m) => !denied.has(m.name.toLowerCase()) && !askedSymptomNames.has(m.name.toLowerCase())
    );

    let candidateSymptomToTest = unaskedFromTop ? unaskedFromTop.name : null;

    // If top candidate has no unasked, look at runner-up discriminating symptoms
    if (!candidateSymptomToTest && runnerUp) {
      const unaskedFromRunnerUp = runnerUp.missingCoreSymptoms.find(
        (m) => !denied.has(m.name.toLowerCase()) && !askedSymptomNames.has(m.name.toLowerCase())
      );
      if (unaskedFromRunnerUp) candidateSymptomToTest = unaskedFromRunnerUp.name;
    }

    // Fallback: pick high-prevalence unasked symptoms from master catalog
    if (!candidateSymptomToTest) {
      const fallbackImportant = CURATED_IMPORTANT_SYMPTOMS.find(
        (c) => !denied.has(c.name.toLowerCase()) && !askedSymptomNames.has(c.name.toLowerCase()) && !confirmed.map(s => s.toLowerCase()).includes(c.name.toLowerCase())
      );
      if (fallbackImportant) candidateSymptomToTest = fallbackImportant.name;
    }

    if (candidateSymptomToTest) {
      const styled = formatQuestionForPersona(params.personaId, candidateSymptomToTest, topCandidate.diseaseName);
      nextQuestion = {
        questionId: `q_adaptive_${Date.now()}_${candidateSymptomToTest.replace(/\s+/g, "_")}`,
        symptomTested: candidateSymptomToTest,
        symptomFrequencyInTopDisease: unaskedFromTop?.frequency ?? 65,
        personaPrompt: styled.prompt,
        personaExplanation: styled.explanation,
        yesImplies: `Increases probability of ${topCandidate.diseaseName}`,
        noImplies: `Rules out specific manifestations; shifts focus to alternative differentials`,
      };
    }
  }

  return {
    agentPersona: params.personaId,
    confirmedSymptoms: confirmed,
    deniedSymptoms: Array.from(denied),
    questionHistory: params.questionHistory,
    currentCandidates: candidates,
    topProbability: topScore,
    isConverged: isConverged || nextQuestion === null,
    nextQuestion,
    inferenceResult: inference,
  };
}
