import { inferDiseasesFromSymptoms } from "./inference-engine";
import type {
  SymptomInferenceResult,
  InferenceGraph,
  InferenceGraphNode,
  InferenceGraphEdge,
} from "./types";

export interface DailyHabitsInput {
  sleepHours: number; // e.g. 5
  sleepQuality: "POOR" | "FAIR" | "GOOD" | "EXCELLENT";
  waterIntakeLiters: number; // e.g. 1.2
  activityLevel: "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE";
  screenTimeHours: number; // e.g. 9
  stressLevel: number; // 1 to 10
  dietType: "BALANCED" | "FAST_FOOD_HEAVY" | "IRREGULAR" | "HIGH_SUGAR";
  caffeineCups: number; // e.g. 4
  reportedSymptoms?: string[];
  age?: number;
}

export interface HabitInsight {
  domain: "Sleep" | "Hydration" | "Activity" | "Stress" | "Nutrition" | "Screen";
  score: number; // 0 to 100
  status: "OPTIMAL" | "ATTENTION_NEEDED" | "HIGH_RISK";
  headline: string;
  contributingSymptoms: string[];
  lifestyleAdvice: string;
}

export interface GamifiedQuest {
  id: string;
  title: string;
  xp: number;
  category: "Hydration" | "Rest" | "Movement" | "Mindfulness" | "Clinical";
  actionText: string;
}

export interface LifestyleAnalysisResult {
  vitalityScore: number; // 0 to 100
  vitalityTier: "EXCELLENT" | "BALANCED" | "NEEDS_IMPROVEMENT" | "CRITICAL_FATIGUE";
  earnedXp: number;
  healthLevel: number;
  habitInsights: HabitInsight[];
  inferredSymptomsFromHabits: string[];
  allAnalyzedSymptoms: string[];
  inferenceResult: SymptomInferenceResult;
  lifestyleReasoningGraph: InferenceGraph;
  personalizedQuests: GamifiedQuest[];
  habitCorrelationSummary: string;
  processedAt: string;
}

/**
 * Analyzes daily habits, derives implicit symptoms, runs graph inference, and generates habit-augmented graph
 */
export function analyzeHabitsAndHealth(input: DailyHabitsInput): LifestyleAnalysisResult {
  const derivedSymptoms = new Set<string>();
  const habitInsights: HabitInsight[] = [];
  const quests: GamifiedQuest[] = [];

  let sleepScore = 100;
  let hydrationScore = 100;
  let activityScore = 100;
  let stressScore = 100;
  let nutritionScore = 100;

  // 1. Sleep Analysis
  const sleepSymps: string[] = [];
  if (input.sleepHours < 6) {
    sleepScore -= (6 - input.sleepHours) * 20;
    sleepSymps.push("Fatigue", "Difficulty Concentrating");
    derivedSymptoms.add("Fatigue");
    derivedSymptoms.add("Headache");
  }
  if (input.sleepQuality === "POOR") {
    sleepScore -= 25;
    sleepSymps.push("Insomnia", "Daytime Drowsiness");
    derivedSymptoms.add("Insomnia");
  }
  sleepScore = Math.max(10, Math.min(100, sleepScore));

  habitInsights.push({
    domain: "Sleep",
    score: sleepScore,
    status: sleepScore >= 75 ? "OPTIMAL" : sleepScore >= 50 ? "ATTENTION_NEEDED" : "HIGH_RISK",
    headline: input.sleepHours < 6 ? `Sleep deficit (${input.sleepHours}h) is driving fatigue & stress` : "Sleep duration is adequate",
    contributingSymptoms: sleepSymps,
    lifestyleAdvice: "Aim for a consistent 7.5h sleep window with 30m screen-off buffer before bedtime.",
  });

  if (sleepScore < 70) {
    quests.push({
      id: "quest_sleep_recharge",
      title: "Sleep Sanctuary Protocol",
      xp: 45,
      category: "Rest",
      actionText: "Set a screen-off curfew 45 minutes before sleep tonight.",
    });
  }

  // 2. Hydration Analysis
  const hydroSymps: string[] = [];
  if (input.waterIntakeLiters < 1.5) {
    hydrationScore = Math.round((input.waterIntakeLiters / 2.5) * 100);
    hydroSymps.push("Mild Dehydration", "Headache", "Lethargy");
    derivedSymptoms.add("Headache");
    derivedSymptoms.add("Fatigue");
    derivedSymptoms.add("Dizziness");
  }
  hydrationScore = Math.max(15, Math.min(100, hydrationScore));

  habitInsights.push({
    domain: "Hydration",
    score: hydrationScore,
    status: hydrationScore >= 75 ? "OPTIMAL" : hydrationScore >= 50 ? "ATTENTION_NEEDED" : "HIGH_RISK",
    headline: input.waterIntakeLiters < 1.5 ? `Low water intake (${input.waterIntakeLiters}L) triggers mild vascular headaches` : "Hydration level is on target",
    contributingSymptoms: hydroSymps,
    lifestyleAdvice: "Target 2.5–3.0 liters daily. Keep a water bottle at your workstation.",
  });

  if (hydrationScore < 75) {
    quests.push({
      id: "quest_hydrate_boost",
      title: "Hydration Streak (+1.0L)",
      xp: 30,
      category: "Hydration",
      actionText: "Drink 2 large glasses of water before lunch today.",
    });
  }

  // 3. Movement & Activity Analysis
  const activitySymps: string[] = [];
  if (input.activityLevel === "SEDENTARY") {
    activityScore = 40;
    activitySymps.push("Musculoskeletal Stiffness", "Back Ache");
    derivedSymptoms.add("Back Pain");
    derivedSymptoms.add("Joint Pain");
  } else if (input.activityLevel === "LIGHT") {
    activityScore = 65;
  }
  if (input.screenTimeHours > 8) {
    activityScore -= 15;
    derivedSymptoms.add("Eye Strain");
    derivedSymptoms.add("Neck Pain");
    activitySymps.push("Digital Eye Strain");
  }
  activityScore = Math.max(15, Math.min(100, activityScore));

  habitInsights.push({
    domain: "Activity",
    score: activityScore,
    status: activityScore >= 75 ? "OPTIMAL" : activityScore >= 50 ? "ATTENTION_NEEDED" : "HIGH_RISK",
    headline: input.activityLevel === "SEDENTARY" ? "Prolonged sitting elevates musculoskeletal stiffness & metabolic stagnation" : "Healthy activity baseline",
    contributingSymptoms: activitySymps,
    lifestyleAdvice: "Take a 3-minute walking break every 50 minutes of seated desk work.",
  });

  if (activityScore < 70) {
    quests.push({
      id: "quest_active_steps",
      title: "5,000 Step Reset",
      xp: 40,
      category: "Movement",
      actionText: "Complete a brisk 15-minute walk during your afternoon break.",
    });
  }

  // 4. Stress & Mental Load Analysis
  const stressSymps: string[] = [];
  stressScore = Math.max(10, Math.min(100, 100 - (input.stressLevel - 1) * 10));
  if (input.stressLevel >= 7) {
    stressSymps.push("Elevated Cortisol Strain", "Tension Headache", "Palpitations / Restlessness");
    derivedSymptoms.add("Palpitations");
    derivedSymptoms.add("Anxiety");
    derivedSymptoms.add("Tension Headache");
  }
  if (input.caffeineCups >= 4) {
    stressScore -= 10;
    stressSymps.push("Caffeine-Induced Jitters");
    derivedSymptoms.add("Tremors");
  }
  stressScore = Math.max(10, Math.min(100, stressScore));

  habitInsights.push({
    domain: "Stress",
    score: stressScore,
    status: stressScore >= 75 ? "OPTIMAL" : stressScore >= 50 ? "ATTENTION_NEEDED" : "HIGH_RISK",
    headline: input.stressLevel >= 7 ? `High stress index (${input.stressLevel}/10) places autonomic load on the cardiovascular system` : "Stress resilience is balanced",
    contributingSymptoms: stressSymps,
    lifestyleAdvice: "Practice 4-7-8 diaphragmatic breathing for 3 minutes during acute stress peaks.",
  });

  if (stressScore < 65) {
    quests.push({
      id: "quest_calm_mind",
      title: "3-Minute Breathwork Reset",
      xp: 35,
      category: "Mindfulness",
      actionText: "Do 3 cycles of deep box breathing to lower your resting pulse.",
    });
  }

  // 5. Nutrition & Digestion
  const nutritionSymps: string[] = [];
  if (input.dietType === "FAST_FOOD_HEAVY" || input.dietType === "IRREGULAR") {
    nutritionScore = 45;
    nutritionSymps.push("Dyspepsia", "Acid Reflux", "Energy Crash");
    derivedSymptoms.add("Dyspepsia");
    derivedSymptoms.add("Abdominal Pain");
  } else if (input.dietType === "HIGH_SUGAR") {
    nutritionScore = 55;
    derivedSymptoms.add("Fatigue");
    derivedSymptoms.add("Polydipsia");
  }

  habitInsights.push({
    domain: "Nutrition",
    score: nutritionScore,
    status: nutritionScore >= 75 ? "OPTIMAL" : nutritionScore >= 50 ? "ATTENTION_NEEDED" : "HIGH_RISK",
    headline: input.dietType !== "BALANCED" ? "Irregular or refined dietary patterns increase glycemic fluctuations & GI distress" : "Dietary habits support gut health",
    contributingSymptoms: nutritionSymps,
    lifestyleAdvice: "Prioritize dietary fiber and whole foods; avoid eating within 2 hours of sleep.",
  });

  // Combine user manually reported symptoms with derived symptoms
  const allSymptomsSet = new Set<string>();
  if (input.reportedSymptoms && input.reportedSymptoms.length > 0) {
    input.reportedSymptoms.forEach((s) => allSymptomsSet.add(s));
  }
  derivedSymptoms.forEach((s) => allSymptomsSet.add(s));

  const allSymptomsList = Array.from(allSymptomsSet);

  // Run knowledge graph inference on combined symptom vector
  const inferenceResult = inferDiseasesFromSymptoms({
    symptoms: allSymptomsList,
    severity: Math.round((10 - (sleepScore + hydrationScore + stressScore) / 30) * 10) / 10,
    age: input.age || 35,
    limit: 6,
  });

  // Calculate Overall Vitality Score
  const vitalityScore = Math.round(
    (sleepScore * 0.25 +
      hydrationScore * 0.2 +
      activityScore * 0.2 +
      stressScore * 0.2 +
      nutritionScore * 0.15)
  );

  let vitalityTier: "EXCELLENT" | "BALANCED" | "NEEDS_IMPROVEMENT" | "CRITICAL_FATIGUE" = "BALANCED";
  if (vitalityScore >= 80) vitalityTier = "EXCELLENT";
  else if (vitalityScore >= 60) vitalityTier = "BALANCED";
  else if (vitalityScore >= 40) vitalityTier = "NEEDS_IMPROVEMENT";
  else vitalityTier = "CRITICAL_FATIGUE";

  // Earned XP
  const earnedXp = 120 + (100 - vitalityScore) * 2;
  const healthLevel = Math.max(1, Math.floor(vitalityScore / 10));

  // Build Augmented Graph (Habits ➔ Derived Symptoms ➔ Inferred Diseases ➔ Triage)
  const lifestyleReasoningGraph = buildHabitAugmentedGraph({
    habitInsights,
    derivedSymptoms: Array.from(derivedSymptoms),
    baseGraph: inferenceResult.inferenceGraph,
  });

  // Summary
  const habitCorrelationSummary = `Your Vitality Index is ${vitalityScore}/100 (${vitalityTier}). Lifestyle habit analysis identified ${derivedSymptoms.size} contributing physiological strain markers (including ${Array.from(derivedSymptoms).slice(0, 3).join(", ")}). When cross-referenced with the medical knowledge graph, the primary matching clinical differential is "${inferenceResult.topCandidate?.diseaseName || "General Lifestyle Fatigue"}" (${inferenceResult.topCandidate?.matchScore || 0}% match).`;

  return {
    vitalityScore,
    vitalityTier,
    earnedXp,
    healthLevel,
    habitInsights,
    inferredSymptomsFromHabits: Array.from(derivedSymptoms),
    allAnalyzedSymptoms: allSymptomsList,
    inferenceResult,
    lifestyleReasoningGraph,
    personalizedQuests: quests,
    habitCorrelationSummary,
    processedAt: new Date().toISOString(),
  };
}

/**
 * Builds extended graph containing Habit nodes linked to Symptom nodes and Disease nodes
 */
function buildHabitAugmentedGraph(params: {
  habitInsights: HabitInsight[];
  derivedSymptoms: string[];
  baseGraph: InferenceGraph;
}): InferenceGraph {
  const nodes: InferenceGraphNode[] = [...params.baseGraph.nodes];
  const edges: InferenceGraphEdge[] = [...params.baseGraph.edges];
  const addedNodeIds = new Set(nodes.map((n) => n.id));

  // Add Habit Root Node
  const habitRootId = "node_daily_habits";
  if (!addedNodeIds.has(habitRootId)) {
    nodes.push({
      id: habitRootId,
      label: "Daily Habit Profile",
      type: "PATIENT",
      color: "#ec4899", // Pink
      size: 26,
    });
    addedNodeIds.add(habitRootId);
  }

  // Add Habit Domain Nodes (Sleep, Hydration, Stress, Activity)
  params.habitInsights.forEach((hi) => {
    const habitNodeId = `node_habit_${hi.domain.toLowerCase()}`;
    if (!addedNodeIds.has(habitNodeId)) {
      const color = hi.status === "HIGH_RISK" ? "#ef4444" : hi.status === "ATTENTION_NEEDED" ? "#f59e0b" : "#10b981";
      nodes.push({
        id: habitNodeId,
        label: `${hi.domain} (${hi.score}%)`,
        type: "PATIENT",
        color,
        size: 20,
        meta: { domain: hi.domain, score: hi.score, status: hi.status },
      });
      addedNodeIds.add(habitNodeId);

      // Edge from Habit Root -> Domain
      edges.push({
        source: habitRootId,
        target: habitNodeId,
        label: "habit domain",
        weight: 0.9,
        type: "REPORTS",
        color: "#ec4899",
      });

      // Edge from Habit Domain -> Symptom Nodes
      hi.contributingSymptoms.forEach((symName) => {
        const symKey = symName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
        const symNodeId = `node_sym_${symKey}`;

        // If symptom node exists in baseGraph, link to it
        if (addedNodeIds.has(symNodeId)) {
          edges.push({
            source: habitNodeId,
            target: symNodeId,
            label: "lifestyle trigger",
            weight: 0.85,
            type: "INDICATES",
            color: "#ec4899",
            dashed: true,
          });
        }
      });
    }
  });

  return { nodes, edges };
}
