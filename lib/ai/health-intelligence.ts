import { HealthContextEngine } from './health-context';
import { getAIProvider } from './provider';
import { AIOutput } from './schema';
import {
  FitnessIntelligence,
  NutritionIntelligence,
  SleepIntelligence,
  MedicationIntelligence,
  SymptomIntelligence,
  RiskIntelligence,
  PersonalizationEngine
} from './engines';

export class HealthIntelligenceEngine {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  async generateDailyBriefing(): Promise<AIOutput> {
    // 1. Gather all context deterministically
    const contextEngine = new HealthContextEngine(this.userId);
    const rawContext = await contextEngine.buildContext();

    // 2. Run domain-specific rules & aggregations
    // These engines calculate domain-specific deterministic insights 
    // to feed the LLM a clean, safe, context-rich payload.
    const fitness = new FitnessIntelligence().analyze(rawContext);
    const nutrition = new NutritionIntelligence().analyze(rawContext);
    const sleep = new SleepIntelligence().analyze(rawContext);
    const medication = new MedicationIntelligence().analyze(rawContext);
    const symptoms = new SymptomIntelligence().analyze(rawContext);
    const risk = new RiskIntelligence().analyze(rawContext);
    const personalization = new PersonalizationEngine().analyze(rawContext);

    const enrichedContext = {
      ...rawContext,
      domainAnalysis: {
        fitness,
        nutrition,
        sleep,
        medication,
        symptoms,
        risk,
        personalization
      }
    };

    // 3. Ask the AI Provider to interpret this enriched context
    const aiProvider = getAIProvider();
    
    try {
      const aiInsight = await aiProvider.generateHealthInsight(enrichedContext);
      return aiInsight;
    } catch (error) {
      console.error("Primary AI Provider failed, falling back to Mock:", error);
      const { MockAIProvider } = await import('./provider');
      const fallbackProvider = new MockAIProvider();
      return fallbackProvider.generateHealthInsight(enrichedContext);
    }
  }
}
