import { HealthContextData } from './provider';

// This would eventually connect to your database (Prisma)
export class HealthContextEngine {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  async buildContext(): Promise<HealthContextData> {
    // 1. Fetch raw data from database
    const profile = await this.fetchProfile();
    const goals = await this.fetchGoals();
    const rawActivity = await this.fetchActivity();
    const rawSleep = await this.fetchSleep();
    const rawNutrition = await this.fetchNutrition();
    const rawMedications = await this.fetchMedications();
    const rawSymptoms = await this.fetchSymptoms();

    // 2. Calculate deterministic statistics
    const activityStats = this.calculateActivityStats(rawActivity);
    const sleepStats = this.calculateSleepStats(rawSleep);
    const nutritionStats = this.calculateNutritionStats(rawNutrition);

    // 3. Return the normalized context to be passed to the AI
    return {
      profile,
      goals,
      recentActivity: activityStats,
      recentSleep: sleepStats,
      recentNutrition: nutritionStats,
      recentMedications: rawMedications,
      recentSymptoms: rawSymptoms,
    };
  }

  // --- Mock Data Fetchers (To be replaced with real DB queries) ---
  
  private async fetchProfile() {
    return {
      age: 32,
      gender: "male",
      dietPreference: "Indian vegetarian",
      fitnessLevel: "intermediate",
    };
  }

  private async fetchGoals() {
    return {
      primary: "Improve fitness",
      secondary: "Consistent sleep",
      preferredWorkoutTime: "19:00",
      targetProtein: 120, // grams
    };
  }

  private async fetchActivity() {
    return [
      { date: '2023-10-25', steps: 12000, activeMinutes: 45 },
      { date: '2023-10-26', steps: 14500, activeMinutes: 60 },
      { date: '2023-10-27', steps: 6000, activeMinutes: 10 }, // Yesterday
    ];
  }

  private async fetchSleep() {
    return [
      { date: '2023-10-25', durationMinutes: 420 }, // 7h
      { date: '2023-10-26', durationMinutes: 440 }, // 7h 20m
      { date: '2023-10-27', durationMinutes: 348 }, // 5h 48m (Last night)
    ];
  }

  private async fetchNutrition() {
    return {
      today: { calories: 1200, protein: 68, carbs: 150, fat: 40 },
    };
  }

  private async fetchMedications() {
    return {
      schedule: [
        { name: "Medicine A", times: ["08:00", "20:00"] }
      ],
      adherence: 85.7, // percentage
      missedDoses: 4 // in last 14 days
    };
  }

  private async fetchSymptoms() {
    return [
      { date: '2023-10-27', symptom: 'Fatigue', severity: 'moderate' },
      { date: '2023-10-26', symptom: 'Nausea', severity: 'mild' }
    ];
  }

  // --- Deterministic Calculations ---
  
  private calculateActivityStats(activityLogs: any[]) {
    // Example: Calculate 7-day average, trends, percentage change
    // For now, returning mock calculated stats
    return {
      logs: activityLogs,
      sevenDayAverageSteps: 10833,
      yesterdayVsBaseline: 22, // +22%
      trend: "increasing",
    };
  }

  private calculateSleepStats(sleepLogs: any[]) {
    return {
      logs: sleepLogs,
      personalBaselineMinutes: 440, // 7h 20m
      lastNightMinutes: 348, // 5h 48m
      deficit: 92, // minutes below baseline
    };
  }

  private calculateNutritionStats(nutritionLogs: any) {
    return {
      today: nutritionLogs.today,
      remainingProtein: Math.max(0, 120 - nutritionLogs.today.protein),
    };
  }
}
