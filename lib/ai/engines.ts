import { HealthContextData } from './provider';

// These engines serve to pre-process context and potentially 
// structure domain-specific prompts for the core Health Intelligence Engine.

export class FitnessIntelligence {
  analyze(context: HealthContextData) {
    const { recentActivity, recentSleep, goals } = context;
    let focus = "maintain";
    
    // Deterministic rules before AI
    if (recentSleep.deficit > 60 && recentActivity.yesterdayVsBaseline > 15) {
      focus = "recovery";
    }

    return {
      focus,
      activityStats: recentActivity,
      goals: goals
    };
  }
}

export class NutritionIntelligence {
  analyze(context: HealthContextData) {
    const { recentNutrition, goals, profile } = context;
    
    return {
      dietPreference: profile.dietPreference,
      macros: recentNutrition,
      targetProtein: goals.targetProtein
    };
  }
}

export class SleepIntelligence {
  analyze(context: HealthContextData) {
    const { recentSleep } = context;
    return {
      sleepStats: recentSleep
    };
  }
}

export class MedicationIntelligence {
  analyze(context: HealthContextData) {
    // Safety boundaries: we do not interpret causes, just adherence facts
    return {
      adherenceFacts: context.recentMedications
    };
  }
}

export class SymptomIntelligence {
  analyze(context: HealthContextData) {
    // Safety boundaries: we route to red flags deterministically if needed
    const { recentSymptoms } = context;
    const hasRedFlags = recentSymptoms.some((s: any) => s.severity === 'severe');
    
    return {
      symptoms: recentSymptoms,
      hasRedFlags
    };
  }
}

export class RiskIntelligence {
  analyze(context: HealthContextData) {
    // Check against deterministic thresholds
    const riskSignals = [];
    
    if (context.recentSleep.deficit > 90) {
      riskSignals.push("Significant sleep deficit detected");
    }

    return {
      signals: riskSignals
    };
  }
}

export class PersonalizationEngine {
  analyze(context: HealthContextData) {
    // Pulls it all together for scheduling
    return {
      preferredWorkoutTime: context.goals.preferredWorkoutTime
    };
  }
}
