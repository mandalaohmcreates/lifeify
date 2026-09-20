import { AIOutput, AIOutputSchema } from './schema';
import { zodToJsonSchema } from 'zod-to-json-schema';

export interface HealthContextData {
  profile: any;
  goals: any;
  recentActivity: any;
  recentSleep: any;
  recentNutrition: any;
  recentMedications: any;
  recentSymptoms: any;
}

export interface AIProvider {
  generateHealthInsight(context: HealthContextData): Promise<AIOutput>;
}

export class MockAIProvider implements AIProvider {
  async generateHealthInsight(context: HealthContextData): Promise<AIOutput> {
    // Deterministic mock response for GDG prototype / local dev
    return {
      title: "Recovery & Replenishment Day",
      summary: "Your sleep was below your recent personal baseline while activity was higher than usual. Your lower energy today occurs alongside those changes.",
      observations: [
        "Sleep: 5h 48m (52 min below baseline)",
        "Activity: +22% higher than usual",
        "Protein: 68g consumed, 52g remaining for target"
      ],
      patterns: [
        "These changes (low sleep, high activity) occurred during the same period as your reported fatigue."
      ],
      riskSignals: [
        "Blood pressure readings recent trend: 134/86, 137/88 (higher than baseline 122/78)"
      ],
      actions: [
        "20–30 min low-intensity walk + mobility",
        "High-protein Indian dinner (e.g., Paneer/tofu + roti)",
        "Start wind-down 30 mins earlier tonight"
      ],
      personalizedPlan: {
        fitness: { focus: "Active Recovery", intensity: "Low", recommendation: "20–30 min low-intensity walk + mobility work. Keep heart rate below 110." },
        nutrition: { focus: "Protein Re-synthesis", hydrationTarget: "2.5L", recommendation: "High-protein dinner to repair muscle from yesterday's strain. e.g., Paneer/tofu + roti." },
        sleep: { targetBedtime: "10:30 PM", windDownRoutine: "No screens by 9:45 PM", recommendation: "Start wind-down 30 mins earlier tonight to repay sleep debt." },
      },
      questionsForDoctor: [
        "Consider reviewing your recent blood pressure trend with a healthcare professional if this pattern persists."
      ],
      safetyNotice: "These are observations from your health records and do not establish medical causes or diagnoses."
    };
  }
}

export class GeminiAIProvider implements AIProvider {
  async generateHealthInsight(context: HealthContextData): Promise<AIOutput> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment variables");
    }

    const prompt = `
      You are the LIFEIFY Health Context Engine.
      Given the following structured health data, provide insights matching the JSON schema.
      Do not provide medical diagnoses.
      
      Health Data:
      ${JSON.stringify(context, null, 2)}
    `;

    // Extract JSON schema from Zod for Gemini
    const jsonSchema = zodToJsonSchema(AIOutputSchema, { name: 'AIOutput', target: 'openApi3' });
    const schemaDef = (jsonSchema as any).definitions?.AIOutput || jsonSchema;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        systemInstruction: {
          parts: [{ text: "You are a helpful health intelligence AI. Always return JSON matching the required schema." }]
        },
        generationConfig: {
          responseMimeType: "application/json",
          // Uncomment this if Gemini complains about standard JSON schema format
          // responseSchema: schemaDef 
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini Provider Error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) {
       throw new Error("Failed to parse Gemini response");
    }
    
    const parsedData = JSON.parse(resultText);
    return AIOutputSchema.parse(parsedData);
  }
}

export class GrokAIProvider implements AIProvider {
  async generateHealthInsight(context: HealthContextData): Promise<AIOutput> {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) {
      throw new Error("GROK_API_KEY is not set in environment variables");
    }
    
    const prompt = `
      You are the LIFEIFY Health Context Engine.
      Given the following structured health data, provide insights matching the JSON schema.
      Do not provide medical diagnoses.
      
      Health Data:
      ${JSON.stringify(context, null, 2)}
    `;

    // Grok uses the OpenAI-compatible API format
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'grok-beta', // Ensure this matches Grok's model name
        messages: [
          { role: 'system', content: 'You are a helpful health intelligence AI. Always return JSON without any markdown formatting.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      throw new Error(`Grok Provider Error: ${response.statusText}`);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    
    const parsedData = JSON.parse(resultText);
    return AIOutputSchema.parse(parsedData);
  }
}

export function getAIProvider(): AIProvider {
  if (process.env.USE_MOCK_AI === 'true') {
    return new MockAIProvider();
  }
  
  const aiType = process.env.AI_PROVIDER_TYPE; // 'gemini' | 'grok'

  if (aiType === 'gemini' && process.env.GEMINI_API_KEY) {
    return new GeminiAIProvider();
  }
  
  if (aiType === 'grok' && process.env.GROK_API_KEY) {
    return new GrokAIProvider();
  }

  // Fallback if APIs are not correctly configured
  return new MockAIProvider();
}
