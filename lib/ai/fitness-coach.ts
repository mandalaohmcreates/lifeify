export interface WorkoutDay {
  name: string;
  focus: string;
  exercises: { name: string; sets: number; reps: string; restSec: number }[];
}

export interface WorkoutPlanResult {
  days: WorkoutDay[];
  totalDurationMin: number;
  targetGoal: string;
}

export class FitnessCoachAI {
  private static getHeaders() {
    return {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY || '',
    };
  }

  private static readonly SYSTEM_PROMPT = "You are the Lifeify AI Fitness Coach, an expert personal trainer. You provide safe, evidence-based fitness advice. Never recommend exercises that could aggravate a user's stated injuries. Provide responses that are encouraging, professional, and clear.";

  static async generateWorkoutPlan(profile: {
    goal: string;
    fitnessLevel: string;
    equipment: string[];
    daysPerWeek: number;
    injuryNotes?: string;
  }): Promise<WorkoutPlanResult> {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
    
    const prompt = `Create a 7-day periodised workout plan based on the following profile.
Goal: ${profile.goal}
Fitness Level: ${profile.fitnessLevel}
Equipment Available: ${profile.equipment.join(', ')}
Days Per Week: ${profile.daysPerWeek}
Injury Notes: ${profile.injuryNotes || 'None'}

Return ONLY a raw JSON object with no markdown formatting. It must match this structure exactly:
{
  "days": [
    {
      "name": "Day 1",
      "focus": "Upper Body",
      "exercises": [
        { "name": "Pushups", "sets": 3, "reps": "10-15", "restSec": 60 }
      ]
    }
  ],
  "totalDurationMin": 300,
  "targetGoal": "${profile.goal}"
}`;

    const body = {
      systemInstruction: {
        parts: [{ text: this.SYSTEM_PROMPT }]
      },
      contents: [{
        role: "user",
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Gemini API Error: ${res.status} ${errorText}`);
    }

    const data = await res.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) {
      throw new Error('Failed to generate workout plan: No text returned');
    }

    try {
      return JSON.parse(resultText) as WorkoutPlanResult;
    } catch (e) {
      throw new Error('Failed to parse Gemini response as JSON');
    }
  }

  static async analyseSetPerformance(log: {
    exerciseName: string;
    sets: number;
    reps: number;
    weightKg: number;
    rpe: number;
    notes?: string;
  }): Promise<string> {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
    
    const prompt = `Analyze this set performance and provide brief, encouraging form and load recommendations.
Exercise: ${log.exerciseName}
Sets completed: ${log.sets}
Reps completed: ${log.reps}
Weight: ${log.weightKg} kg
RPE (Rate of Perceived Exertion): ${log.rpe}
Notes: ${log.notes || 'None'}`;

    const body = {
      systemInstruction: {
        parts: [{ text: this.SYSTEM_PROMPT }]
      },
      contents: [{
        role: "user",
        parts: [{ text: prompt }]
      }]
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      throw new Error(`Gemini API Error: ${res.status}`);
    }

    const data = await res.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    return resultText || 'Great job! Keep it up.';
  }

  static async *streamChat(history: {role: 'user'|'model', content: string}[], message: string): AsyncGenerator<string> {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse';
    
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }));
    
    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const body = {
      systemInstruction: {
        parts: [{ text: this.SYSTEM_PROMPT }]
      },
      contents: formattedHistory
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Gemini streaming error: ${res.status} ${err}`);
    }

    if (!res.body) {
      throw new Error('No response body from Gemini');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.replace('data: ', '').trim();
          if (dataStr === '[DONE]') break;
          
          try {
            const data = JSON.parse(dataStr);
            const textChunk = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textChunk) {
              for (const char of textChunk) {
                yield char;
              }
            }
          } catch (e) {
            // ignore parse errors for partial chunks
          }
        }
      }
    }
  }
}
