import { config } from 'dotenv';
config();
import { HealthContextEngine } from '../lib/ai/health-context';
import { GeminiAIProvider } from '../lib/ai/provider';

async function run() {
  const ctx = new HealthContextEngine('test-user');
  const data = await ctx.buildContext();
  
  const provider = new GeminiAIProvider();
  console.log("Calling Gemini...");
  const insight = await provider.generateHealthInsight(data);
  console.log(JSON.stringify(insight, null, 2));
}

run().catch(console.error);
