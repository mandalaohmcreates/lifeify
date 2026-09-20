export interface MealEntry {
  name: string;
  type: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
}

export interface MealPlanResult {
  meals: MealEntry[];
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export class NutritionCoachAI {
  private static getHeaders() {
    return {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY || '',
    };
  }

  private static readonly SYSTEM_PROMPT = "You are the Lifeify AI Nutrition Coach, an expert dietitian. You provide evidence-based, safe, and practical nutritional advice tailored to user goals and dietary restrictions. Keep your tone professional, encouraging, and easy to understand.";

  static async generateMealPlan(profile: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    dietType: string;
    allergies: string[];
    cuisine?: string;
  }): Promise<MealPlanResult> {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
    
    const prompt = `Create a single day meal plan that meets these targets.
Calories: ${profile.calories}
Protein: ${profile.protein}g
Carbs: ${profile.carbs}g
Fat: ${profile.fat}g
Diet Type: ${profile.dietType}
Allergies: ${profile.allergies.join(', ') || 'None'}
Preferred Cuisine: ${profile.cuisine || 'Any'}

Return ONLY a raw JSON object. It must match this exact structure:
{
  "meals": [
    {
      "name": "Oatmeal with Berries",
      "type": "BREAKFAST",
      "calories": 350,
      "protein": 15,
      "carbs": 60,
      "fat": 5,
      "ingredients": ["Oats", "Milk", "Mixed Berries"]
    }
  ],
  "totalCalories": 2000,
  "macros": {
    "protein": 150,
    "carbs": 200,
    "fat": 65
  }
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
      throw new Error(`Gemini API Error: ${res.status}`);
    }

    const data = await res.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) {
      throw new Error('Failed to generate meal plan: No text returned');
    }

    try {
      return JSON.parse(resultText) as MealPlanResult;
    } catch (e) {
      throw new Error('Failed to parse Gemini response as JSON');
    }
  }

  static async analyseLoggedMeals(meals: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }[]): Promise<string> {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
    
    const mealsText = meals.map(m => `- ${m.name}: ${m.calories}kcal, ${m.protein}g P, ${m.carbs}g C, ${m.fat}g F`).join('\\n');
    
    const prompt = `Analyze these logged meals and provide a brief macro gap analysis. Are they on track? Any improvements for their next meal?
Meals Logged:
${mealsText}`;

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
    
    return resultText || 'Your meals look well balanced!';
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
      const lines = buffer.split('\\n');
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
