import { GenerationCohort } from "./rpg-generation-data";

/**
 * Generates an optional Gemini-powered narrative prophecy or dialogue
 */
export async function generateGeminiNarrative(params: {
  characterName: string;
  characterClass: string;
  cohort: GenerationCohort;
  topDisease: string;
  matchScore: number;
  uncoveredSymptoms: string[];
  vitalityHp: number;
  customApiKey?: string;
}): Promise<string | null> {
  const apiKey =
    params.customApiKey ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_AI_API_KEY;

  if (!apiKey) return null;

  try {
    const prompt = `You are the High Oracle in a gamified health diagnostic RPG.
Character: ${params.characterName} (${params.characterClass})
Cohort / Dialect: ${params.cohort} (e.g. Gen Z slang / Millennial burnout / Boomer wisdom / Classic Fantasy)
Current HP: ${params.vitalityHp}/100
Decoded Symptoms: ${params.uncoveredSymptoms.join(", ")}
Top Candidate Disease from Medical Knowledge Graph: ${params.topDisease} (${params.matchScore}% affinity).

Write a short, immersive, 2-3 sentence personalized High Oracle decree tailored in the requested ${params.cohort} dialect and tone, summarizing their health situation, constitution status, and recommending positive health action.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 180,
          temperature: 0.7,
        },
      }),
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && text.trim().length > 0) {
        return text.trim();
      }
    }
    return null;
  } catch (err) {
    console.log("Gemini narrative generation skipped, using Knowledge Graph baseline.");
    return null;
  }
}
