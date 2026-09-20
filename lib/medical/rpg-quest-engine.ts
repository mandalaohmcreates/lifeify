import { inferDiseasesFromSymptoms } from "./inference-engine";
import type { SymptomInferenceResult, InferenceGraph, InferenceGraphNode, InferenceGraphEdge } from "./types";
import {
  RPG_20_QUESTIONS,
  type RPGQuestion,
  type RPGQuestionChoice,
  type LocalhostTelemetryData,
  type RPGQuestEvaluationInput,
  type RPGQuestResult,
} from "./rpg-types";

export * from "./rpg-types";

/**
 * Evaluates the full 20-question RPG adventure, merges telemetry, and triggers knowledge graph inference
 */
export function evaluateRPGQuest(input: RPGQuestEvaluationInput): RPGQuestResult {
  const discoveredSymptomsMap = new Map<string, { impliedByQuest: string; severity: number; confidencePct: number }>();

  let vitality = 80;
  let stamina = 80;
  let cognitiveMana = 80;
  let immuneDefense = 80;
  let autonomicBalance = 80;
  let xpTotal = 150;

  // Process answers
  for (const q of RPG_20_QUESTIONS) {
    const choiceId = input.answers[q.id];
    if (!choiceId) continue;

    const choice = q.choices.find((c) => c.id === choiceId);
    if (!choice) continue;

    xpTotal += 20;

    // Apply stat effects
    if (choice.statEffect.vit) vitality += choice.statEffect.vit;
    if (choice.statEffect.sta) stamina += choice.statEffect.sta;
    if (choice.statEffect.cog) cognitiveMana += choice.statEffect.cog;
    if (choice.statEffect.imm) immuneDefense += choice.statEffect.imm;
    if (choice.statEffect.aut) autonomicBalance += choice.statEffect.aut;

    // Extract implied symptoms
    for (const sym of choice.impliedSymptoms) {
      const existing = discoveredSymptomsMap.get(sym.symptomName);
      if (!existing || existing.severity < sym.severity) {
        discoveredSymptomsMap.set(sym.symptomName, {
          impliedByQuest: q.questTitle,
          severity: sym.severity,
          confidencePct: Math.round(sym.weight * 100),
        });
      }
    }
  }

  // Incorporate Localhost 1234 Telemetry if provided
  const telemetry: LocalhostTelemetryData = input.telemetry || {
    connected: false,
    endpoint: "http://localhost:1234",
  };

  if (telemetry.connected) {
    if (telemetry.heartRate) {
      if (telemetry.heartRate > 100) {
        autonomicBalance -= 15;
        discoveredSymptomsMap.set("Tachycardia", { impliedByQuest: "Localhost:1234 Live Biometrics (HR > 100)", severity: 7, confidencePct: 95 });
      } else if (telemetry.heartRate < 50) {
        autonomicBalance -= 10;
        discoveredSymptomsMap.set("Bradycardia", { impliedByQuest: "Localhost:1234 Live Biometrics (HR < 50)", severity: 6, confidencePct: 90 });
      }
    }
    if (telemetry.spO2 && telemetry.spO2 < 95) {
      vitality -= 20;
      discoveredSymptomsMap.set("Hypoxemia", { impliedByQuest: `Localhost:1234 SpO2 Alert (${telemetry.spO2}%)`, severity: 8, confidencePct: 98 });
    }
    if (telemetry.sleepHours && telemetry.sleepHours < 6) {
      stamina -= 15;
      discoveredSymptomsMap.set("Sleep Deprivation", { impliedByQuest: `Localhost:1234 Sleep Tracker (${telemetry.sleepHours}h)`, severity: 6, confidencePct: 90 });
    }
  }

  // Normalize stats (0 - 100)
  vitality = Math.max(10, Math.min(100, vitality));
  stamina = Math.max(10, Math.min(100, stamina));
  cognitiveMana = Math.max(10, Math.min(100, cognitiveMana));
  immuneDefense = Math.max(10, Math.min(100, immuneDefense));
  autonomicBalance = Math.max(10, Math.min(100, autonomicBalance));

  const uncoveredSymptoms = Array.from(discoveredSymptomsMap.entries()).map(([name, data]) => ({
    name,
    impliedByQuest: data.impliedByQuest,
    severity: data.severity,
    confidencePct: data.confidencePct,
  }));

  // Build query symptom list for Knowledge Graph Inference
  const symptomNamesList = uncoveredSymptoms.map((s) => s.name);
  const maxSeverity = uncoveredSymptoms.reduce((max, s) => Math.max(max, s.severity), 5);

  // Run Knowledge Graph Inference
  const inferenceResult = inferDiseasesFromSymptoms({
    symptoms: symptomNamesList.length > 0 ? symptomNamesList : ["General Wellness"],
    severity: maxSeverity,
    age: input.age || 35,
    vitals: telemetry.connected
      ? {
          heartRate: telemetry.heartRate,
          spO2: telemetry.spO2,
          systolicBp: telemetry.bloodPressureSystolic,
          diastolicBp: telemetry.bloodPressureDiastolic,
        }
      : undefined,
    limit: 6,
  });

  // Build RPG-Augmented Reasoning Graph
  const rpgReasoningGraph = buildRPGReasoningGraph({
    characterName: input.characterName || "Adventurer",
    characterClass: input.characterClass || "WARRIOR",
    uncoveredSymptoms,
    telemetry,
    baseGraph: inferenceResult.inferenceGraph,
  });

  // Story & Oracle Summary
  const topDis = inferenceResult.topCandidate;
  const oracleDecree = topDis
    ? `The Oracle has unraveled your 20 quest trials. The hidden constellation of your symptoms points primarily toward "${topDis.diseaseName}" (${topDis.categoryName} → ${topDis.subcategoryName}) with a ${topDis.matchScore}% affinity. ${topDis.matchExplanation}`
    : "Your constitution remains resilient against acute maladies, showing strong vitality across all realms.";

  const storySummary = `${input.characterName || "The Adventurer"} traversed 20 trials, uncovering ${uncoveredSymptoms.length} physiological signals. Telemetry from localhost:1234 (${telemetry.connected ? "Active" : "Simulated/Offline"}) combined with quest decisions yields a Vitality Level of ${Math.floor(vitality / 10)} (${vitality}/100 HP).`;

  // Dynamic Adventure Quests
  const adventureQuests = [
    {
      id: "rpg_quest_1",
      title: "Potion of Deep Slumber",
      xp: 50,
      reward: "+15 Vitality HP",
      action: "Maintain a strict 8-hour sleep sanctuary with zero blue-light exposure tonight.",
    },
    {
      id: "rpg_quest_2",
      title: "The Elixir of Crystal Hydration",
      xp: 40,
      reward: "+10 Stamina",
      action: "Consume 2.5 Liters of water infused with electrolyte minerals today.",
    },
    {
      id: "rpg_quest_3",
      title: "Scroll of Clinical Consultation",
      xp: 75,
      reward: "Master Shield Badge",
      action: topDis
        ? `Discuss the ${topDis.diseaseName} match profile with your physician for diagnostic confirmation.`
        : "Complete your annual clinical check-up with your primary physician.",
    },
  ];

  return {
    characterName: input.characterName || "Hero",
    characterClass: input.characterClass || "WARRIOR",
    characterLevel: Math.max(1, Math.floor(xpTotal / 100)),
    totalXp: xpTotal,
    statsRadar: {
      vitality,
      stamina,
      cognitiveMana,
      immuneDefense,
      autonomicBalance,
    },
    uncoveredSymptoms,
    telemetryApplied: telemetry,
    inferenceResult,
    rpgReasoningGraph,
    storySummary,
    oracleDecree,
    adventureQuests,
    processedAt: new Date().toISOString(),
  };
}

/**
 * Builds the RPG Node-Link graph connecting Hero -> Quest Choices -> Implied Symptoms -> Disease Nodes
 */
function buildRPGReasoningGraph(params: {
  characterName: string;
  characterClass: string;
  uncoveredSymptoms: Array<{ name: string; impliedByQuest: string; severity: number; confidencePct: number }>;
  telemetry: LocalhostTelemetryData;
  baseGraph: InferenceGraph;
}): InferenceGraph {
  const nodes: InferenceGraphNode[] = [...params.baseGraph.nodes];
  const edges: InferenceGraphEdge[] = [...params.baseGraph.edges];
  const addedNodeIds = new Set(nodes.map((n) => n.id));

  // 1. Hero Avatar Node
  const heroNodeId = "node_rpg_hero";
  if (!addedNodeIds.has(heroNodeId)) {
    nodes.push({
      id: heroNodeId,
      label: `${params.characterName} (${params.characterClass})`,
      type: "PATIENT",
      color: "#8b5cf6", // Purple
      size: 30,
    });
    addedNodeIds.add(heroNodeId);
  }

  // 2. Telemetry Node
  if (params.telemetry.connected) {
    const telemNodeId = "node_localhost_1234";
    if (!addedNodeIds.has(telemNodeId)) {
      nodes.push({
        id: telemNodeId,
        label: `localhost:1234 (HR: ${params.telemetry.heartRate || "--"} | SpO2: ${params.telemetry.spO2 || "--"}%)`,
        type: "PATIENT",
        color: "#06b6d4", // Cyan
        size: 22,
      });
      addedNodeIds.add(telemNodeId);

      edges.push({
        source: heroNodeId,
        target: telemNodeId,
        label: "telemetry stream",
        weight: 0.9,
        type: "REPORTS",
        color: "#06b6d4",
      });
    }
  }

  // 3. Connect Hero -> Discovered Symptoms with RPG context
  params.uncoveredSymptoms.forEach((s) => {
    const symKey = s.name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const symNodeId = `node_sym_${symKey}`;

    if (addedNodeIds.has(symNodeId)) {
      edges.push({
        source: heroNodeId,
        target: symNodeId,
        label: `quest clue (${s.confidencePct}%)`,
        weight: s.confidencePct / 100,
        type: "REPORTS",
        color: "#8b5cf6",
      });
    }
  });

  return { nodes, edges };
}
