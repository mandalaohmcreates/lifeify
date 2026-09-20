import {
  getDiseasesMap,
  getSymptomsMap,
  getSymptoms,
} from "./server-data";
import type {
  SymptomInferenceInput,
  SymptomInferenceResult,
  InferenceCandidate,
  InferenceGraph,
  InferenceGraphNode,
  InferenceGraphEdge,
  SymptomRecord,
} from "./types";

/**
 * Normalizes symptom query string for lookup
 */
function normalizeSymptomKey(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Resolves a list of user symptom queries into matched SymptomRecord objects
 */
export function resolveQuerySymptoms(queries: string[]): Array<{
  id: string;
  name: string;
  organSystem?: string;
  urgency?: string;
  isRedFlag: boolean;
  rawQuery: string;
}> {
  const symptomsMap = getSymptomsMap();
  const allSymptoms = getSymptoms();

  const results: Array<{
    id: string;
    name: string;
    organSystem?: string;
    urgency?: string;
    isRedFlag: boolean;
    rawQuery: string;
  }> = [];

  const seen = new Set<string>();

  for (const q of queries) {
    if (!q || !q.trim()) continue;
    const clean = q.trim();
    const key = normalizeSymptomKey(clean);

    let match: SymptomRecord | null = symptomsMap[key] || null;

    if (!match) {
      // Try by exact name (case-insensitive)
      const lower = clean.toLowerCase();
      match =
        allSymptoms.find(
          (s) =>
            s.name.toLowerCase() === lower ||
            s.id.toLowerCase() === key ||
            s.name.toLowerCase().includes(lower) ||
            lower.includes(s.name.toLowerCase())
        ) || null;
    }

    const name = match ? match.name : clean;
    const id = match ? match.id : key;
    const urgency = match ? match.urgencyTier : "Routine";
    const isRedFlag =
      urgency.toLowerCase().includes("red") ||
      urgency.toLowerCase().includes("emergency") ||
      urgency.toLowerCase().includes("critical") ||
      ["chest_pain", "shortness_of_breath", "hemoptysis", "loss_of_consciousness", "altered_mental_status", "cyanosis"].includes(id);

    if (!seen.has(id)) {
      seen.add(id);
      results.push({
        id,
        name,
        organSystem: match?.organSystem || "General",
        urgency,
        isRedFlag,
        rawQuery: clean,
      });
    }
  }

  return results;
}

/**
 * Core Graph-based Symptom Inference & Disease Ranking
 */
export function inferDiseasesFromSymptoms(input: SymptomInferenceInput): SymptomInferenceResult {
  const resolvedSymptoms = resolveQuerySymptoms(input.symptoms || []);
  const limit = Math.min(input.limit || 10, 50);

  if (resolvedSymptoms.length === 0) {
    return {
      querySymptoms: [],
      candidates: [],
      topCandidate: null,
      inferenceGraph: { nodes: [], edges: [] },
      overallTriage: {
        level: "SELF_CARE",
        badgeText: "NO SYMPTOMS ENTERED",
        color: "text-slate-500",
        reason: "No recognized symptoms provided for inference.",
        criticalRedFlags: [],
        escalationProtocol: "Please input symptoms to perform diagnostic inference.",
      },
      discriminatingQuestions: [],
      clinicalReasoning: "No symptoms entered to analyze.",
      processedAt: new Date().toISOString(),
    };
  }

  const queryNamesLower = new Set(resolvedSymptoms.map((s) => s.name.toLowerCase()));
  const queryIds = new Set(resolvedSymptoms.map((s) => s.id));
  const redFlagSymptoms = resolvedSymptoms.filter((s) => s.isRedFlag);

  const diseasesMap = getDiseasesMap();
  const candidateScores: InferenceCandidate[] = [];

  for (const d of Object.values(diseasesMap)) {
    const matched: Array<{ name: string; frequency?: number | null; isCore?: boolean }> = [];
    let frequencySum = 0;
    let freqCount = 0;

    const coreNamesLower = new Set(d.primarySymptoms.map((s) => s.name.toLowerCase()));

    for (const sym of d.allSymptoms) {
      const symLower = sym.name.toLowerCase();
      const symId = normalizeSymptomKey(sym.name);

      if (queryNamesLower.has(symLower) || queryIds.has(symId)) {
        const isCore = coreNamesLower.has(symLower);
        matched.push({
          name: sym.name,
          frequency: sym.frequency ?? null,
          isCore,
        });

        if (typeof sym.frequency === "number" && !isNaN(sym.frequency)) {
          frequencySum += sym.frequency;
          freqCount++;
        }
      }
    }

    if (matched.length === 0) continue;

    // Metric 1: Coverage (% of user query symptoms explained by this disease)
    const coveragePct = Math.round((matched.length / resolvedSymptoms.length) * 100);

    // Metric 2: Specificity (% of disease's core symptoms matched)
    const coreTargetCount = d.primarySymptoms.length > 0 ? d.primarySymptoms.length : Math.min(d.allSymptoms.length, 5);
    const specificityPct = Math.min(100, Math.round((matched.length / coreTargetCount) * 100));

    // Metric 3: Empirical prevalence frequency weight
    const avgEmpiricalFreq = freqCount > 0 ? frequencySum / freqCount : 50;

    // Metric 4: Jaccard similarity
    const unionCount = resolvedSymptoms.length + d.allSymptoms.length - matched.length;
    const jaccardPct = unionCount > 0 ? (matched.length / unionCount) * 100 : 0;

    // Metric 5: Empirical profile boost
    const empiricalBonus = d.hasEmpiricalProfile ? 5 : 0;

    // Composite Match Score (0 - 100)
    const rawScore =
      coveragePct * 0.40 +
      specificityPct * 0.25 +
      avgEmpiricalFreq * 0.15 +
      jaccardPct * 0.15 +
      empiricalBonus;

    // Cap score at 100
    const matchScore = Math.min(99.9, Math.max(1, Math.round(rawScore * 10) / 10));

    // Confidence tier
    let confidenceTier: "HIGH" | "MODERATE" | "LOW" = "LOW";
    if (matchScore >= 68 && coveragePct >= 60) {
      confidenceTier = "HIGH";
    } else if (matchScore >= 42 || coveragePct >= 40) {
      confidenceTier = "MODERATE";
    }

    // Missing core symptoms
    const matchedNamesSet = new Set(matched.map((m) => m.name.toLowerCase()));
    const missingCore = d.allSymptoms
      .filter((s) => !matchedNamesSet.has(s.name.toLowerCase()))
      .slice(0, 4)
      .map((s) => ({ name: s.name, frequency: s.frequency ?? null }));

    // Natural explanation
    const matchExplanation = `Matches ${matched.length} of ${resolvedSymptoms.length} reported symptoms (${coveragePct}% coverage)${
      d.hasEmpiricalProfile ? " with validated empirical clinical profile" : ""
    }.`;

    candidateScores.push({
      diseaseCode: d.code,
      diseaseName: d.name,
      categoryId: d.categoryId,
      categoryName: d.categoryName,
      subcategoryId: d.subcategoryId,
      subcategoryName: d.subcategoryName,
      matchScore,
      confidenceTier,
      coveragePct,
      specificityPct,
      matchedSymptoms: matched,
      missingCoreSymptoms: missingCore,
      triageRecommendation: d.triageRecommendation,
      clinicalSeverityTier: d.clinicalSeverityTier,
      hasEmpiricalProfile: !!d.hasEmpiricalProfile,
      referenceMatchedDisease: d.referenceMatchedDisease,
      matchExplanation,
    });
  }

  // Sort candidates by matchScore DESC, then coveragePct DESC, then empirical profile
  candidateScores.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (b.coveragePct !== a.coveragePct) return b.coveragePct - a.coveragePct;
    return (b.hasEmpiricalProfile ? 1 : 0) - (a.hasEmpiricalProfile ? 1 : 0);
  });

  const topCandidates = candidateScores.slice(0, limit);
  const topCandidate = topCandidates[0] || null;

  // Determine Overall Clinical Triage
  const criticalRedFlags: string[] = [];
  let triageLevel: "EMERGENCY" | "URGENT_CARE" | "PRIMARY_CARE" | "SELF_CARE" = "SELF_CARE";
  let badgeText = "🌿 SELF CARE & MONITORING";
  let badgeColor = "text-emerald-600 bg-emerald-50 border-emerald-300";
  let escalationProtocol = "Monitor symptoms for 48-72 hours. Rest, maintain hydration, and seek medical advice if symptoms persist or worsen.";
  let triageReason = "No acute red-flag symptoms or critical vitals detected. Recommended for self-care and outpatient observation.";

  // Vitals checks
  if (input.vitals) {
    if (input.vitals.spO2 && input.vitals.spO2 < 92) {
      criticalRedFlags.push(`Critical SpO2 Level: ${input.vitals.spO2}% (Hypoxemia)`);
      triageLevel = "EMERGENCY";
    }
    if (input.vitals.heartRate && (input.vitals.heartRate > 130 || input.vitals.heartRate < 45)) {
      criticalRedFlags.push(`Abnormal Heart Rate: ${input.vitals.heartRate} bpm`);
      if (triageLevel !== "EMERGENCY") triageLevel = "URGENT_CARE";
    }
    if (input.vitals.systolicBp && input.vitals.systolicBp >= 180) {
      criticalRedFlags.push(`Hypertensive Crisis Alert: ${input.vitals.systolicBp} mmHg systolic`);
      triageLevel = "EMERGENCY";
    }
    if (input.vitals.painScale && input.vitals.painScale >= 8) {
      criticalRedFlags.push(`Severe Pain Score: ${input.vitals.painScale}/10`);
      if (triageLevel !== "EMERGENCY") triageLevel = "URGENT_CARE";
    }
    if (input.vitals.tempF && input.vitals.tempF >= 103.5) {
      criticalRedFlags.push(`High Hyperpyrexia: ${input.vitals.tempF}°F`);
      if (triageLevel !== "EMERGENCY") triageLevel = "URGENT_CARE";
    }
  }

  // Symptom checks
  if (redFlagSymptoms.length > 0) {
    redFlagSymptoms.forEach((r) => criticalRedFlags.push(`Red Flag Symptom: ${r.name} (${r.urgency})`));
    triageLevel = "EMERGENCY";
  }

  // Top candidate disease triage check
  if (triageLevel !== "EMERGENCY" && topCandidate) {
    const candTriage = topCandidate.triageRecommendation.toLowerCase();
    if (candTriage.includes("emergency") || candTriage.includes("immediate")) {
      triageLevel = "EMERGENCY";
    } else if (candTriage.includes("urgent") || candTriage.includes("doctor consultation")) {
      triageLevel = "URGENT_CARE";
    } else if (candTriage.includes("primary care") || candTriage.includes("clinic")) {
      triageLevel = "PRIMARY_CARE";
    }
  }

  // Severity input check
  if (input.severity && input.severity >= 8 && triageLevel !== "EMERGENCY") {
    triageLevel = "URGENT_CARE";
  }

  // Set final triage details
  if (triageLevel === "EMERGENCY") {
    badgeText = "🚨 CRITICAL EMERGENCY";
    badgeColor = "text-red-700 bg-red-50 border-red-500";
    triageReason = criticalRedFlags.length > 0
      ? `Critical red flag triggers detected: ${criticalRedFlags.slice(0, 2).join("; ")}.`
      : "High-acuity disease profile detected requiring immediate emergency medical evaluation.";
    escalationProtocol = "IMMEDIATE ACTION REQUIRED: Call local emergency services (112 / 911 / 108) or proceed to the nearest Emergency Department immediately. Do not drive yourself.";
  } else if (triageLevel === "URGENT_CARE") {
    badgeText = "⚠️ URGENT CLINICAL EVALUATION";
    badgeColor = "text-amber-700 bg-amber-50 border-amber-500";
    triageReason = "Significant clinical symptom profile detected requiring same-day or 24h medical assessment by a physician.";
    escalationProtocol = "Schedule an urgent consultation with a physician or visit an urgent care clinic within 12-24 hours. Seek immediate care if symptoms rapidly escalate.";
  } else if (triageLevel === "PRIMARY_CARE") {
    badgeText = "🩺 PRIMARY CARE CONSULTATION";
    badgeColor = "text-blue-700 bg-blue-50 border-blue-500";
    triageReason = "Symptom constellation consistent with outpatient primary care evaluation.";
    escalationProtocol = "Book an appointment with your general physician or relevant specialist within 2-3 business days for diagnostic workup.";
  }

  // Generate Diagnostic Inference Graph
  const inferenceGraph = buildInferenceGraph({
    resolvedSymptoms,
    topCandidates: topCandidates.slice(0, 5),
    triageLevel,
    triageBadgeText: badgeText,
  });

  // Generate Differential Reasoning & Discriminator Questions
  const discriminatingQuestions: string[] = [];
  if (topCandidates.length >= 2) {
    const topA = topCandidates[0];
    const topB = topCandidates[1];
    if (topA.missingCoreSymptoms.length > 0) {
      discriminatingQuestions.push(
        `Are you experiencing ${topA.missingCoreSymptoms[0].name}? (Present in ${topA.diseaseName}, absent in current report)`
      );
    }
    if (topB.missingCoreSymptoms.length > 0) {
      discriminatingQuestions.push(
        `Do you have signs of ${topB.missingCoreSymptoms[0].name}? (Characteristic of ${topB.diseaseName})`
      );
    }
    discriminatingQuestions.push(
      `How rapidly did symptoms develop? Sudden onset favors acute etiologies over chronic progression.`
    );
  } else if (topCandidates.length === 1 && topCandidates[0].missingCoreSymptoms.length > 0) {
    discriminatingQuestions.push(
      `Are you also experiencing ${topCandidates[0].missingCoreSymptoms[0].name}?`
    );
  }

  // Clinical reasoning synthesis
  let clinicalReasoning = "";
  if (topCandidate) {
    clinicalReasoning = `Based on graph traversal across ${resolvedSymptoms.length} reported symptoms, the primary candidate is "${topCandidate.diseaseName}" (${topCandidate.categoryName} → ${topCandidate.subcategoryName}) with a ${topCandidate.matchScore}% composite match score. It accounts for ${topCandidate.matchedSymptoms.length} reported manifestations (${topCandidate.matchedSymptoms.map((m) => m.name).join(", ")}).`;
    if (topCandidates.length > 1) {
      clinicalReasoning += ` Secondary differentials include "${topCandidates[1].diseaseName}" (${topCandidates[1].matchScore}% match) and "${topCandidates[2]?.diseaseName || ""}".`;
    }
  } else {
    clinicalReasoning = "No high-confidence disease matches found in the knowledge graph for this symptom combination.";
  }

  return {
    querySymptoms: resolvedSymptoms,
    candidates: topCandidates,
    topCandidate,
    inferenceGraph,
    overallTriage: {
      level: triageLevel,
      badgeText,
      color: badgeColor,
      reason: triageReason,
      criticalRedFlags,
      escalationProtocol,
    },
    discriminatingQuestions,
    clinicalReasoning,
    processedAt: new Date().toISOString(),
  };
}

/**
 * Builds the Node-Link Inference Graph for graph visualization & backend pipelines
 */
function buildInferenceGraph(params: {
  resolvedSymptoms: Array<{ id: string; name: string; organSystem?: string; urgency?: string; isRedFlag: boolean }>;
  topCandidates: InferenceCandidate[];
  triageLevel: string;
  triageBadgeText: string;
}): InferenceGraph {
  const nodes: InferenceGraphNode[] = [];
  const edges: InferenceGraphEdge[] = [];
  const addedNodeIds = new Set<string>();

  // 1. Patient Query Focal Node
  const patientNodeId = "node_patient_query";
  nodes.push({
    id: patientNodeId,
    label: "Patient Symptoms",
    type: "PATIENT",
    color: "#6366f1", // Indigo
    size: 28,
    meta: { symptomCount: params.resolvedSymptoms.length },
  });
  addedNodeIds.add(patientNodeId);

  // 2. Triage Node
  const triageNodeId = "node_triage_action";
  const triageColor =
    params.triageLevel === "EMERGENCY"
      ? "#ef4444"
      : params.triageLevel === "URGENT_CARE"
      ? "#f59e0b"
      : params.triageLevel === "PRIMARY_CARE"
      ? "#3b82f6"
      : "#10b981";

  nodes.push({
    id: triageNodeId,
    label: params.triageBadgeText.replace(/[^a-zA-Z0-9\s()]/g, "").trim(),
    type: "TRIAGE",
    urgency: params.triageLevel,
    color: triageColor,
    size: 26,
  });
  addedNodeIds.add(triageNodeId);

  // 3. Symptom Nodes & Organ System Nodes
  const organSystemsSeen = new Set<string>();

  for (const s of params.resolvedSymptoms) {
    const symNodeId = `node_sym_${s.id}`;
    if (!addedNodeIds.has(symNodeId)) {
      nodes.push({
        id: symNodeId,
        label: s.name,
        type: "SYMPTOM",
        organSystem: s.organSystem,
        urgency: s.urgency,
        color: s.isRedFlag ? "#dc2626" : "#0284c7",
        size: s.isRedFlag ? 22 : 18,
      });
      addedNodeIds.add(symNodeId);

      // Edge from Patient -> Symptom
      edges.push({
        source: patientNodeId,
        target: symNodeId,
        label: "reports",
        weight: 1.0,
        type: "REPORTS",
        color: "#6366f1",
      });
    }

    // Organ System Node
    if (s.organSystem && !organSystemsSeen.has(s.organSystem)) {
      organSystemsSeen.add(s.organSystem);
      const organNodeId = `node_organ_${normalizeSymptomKey(s.organSystem)}`;
      if (!addedNodeIds.has(organNodeId)) {
        nodes.push({
          id: organNodeId,
          label: `${s.organSystem} System`,
          type: "ORGAN_SYSTEM",
          organSystem: s.organSystem,
          color: "#8b5cf6", // Purple
          size: 20,
        });
        addedNodeIds.add(organNodeId);
      }

      // Edge from Symptom -> Organ System
      edges.push({
        source: symNodeId,
        target: organNodeId,
        label: "anatomical domain",
        weight: 0.75,
        type: "LOCATED_IN",
        color: "#8b5cf6",
        dashed: true,
      });
    }
  }

  // 4. Candidate Disease Nodes & Connections
  const specialtiesSeen = new Set<string>();

  for (let i = 0; i < params.topCandidates.length; i++) {
    const cand = params.topCandidates[i];
    const diseaseNodeId = `node_dis_${cand.diseaseCode}`;

    if (!addedNodeIds.has(diseaseNodeId)) {
      nodes.push({
        id: diseaseNodeId,
        label: cand.diseaseName,
        type: "DISEASE",
        category: cand.categoryName,
        score: cand.matchScore,
        color: i === 0 ? "#10b981" : "#14b8a6", // Green for top 1, teal for others
        size: i === 0 ? 28 : 22,
        meta: {
          code: cand.diseaseCode,
          score: cand.matchScore,
          category: cand.categoryName,
          subcategory: cand.subcategoryName,
          triage: cand.triageRecommendation,
        },
      });
      addedNodeIds.add(diseaseNodeId);

      // Edge to Triage Node
      edges.push({
        source: diseaseNodeId,
        target: triageNodeId,
        label: "clinical protocol",
        weight: 0.8,
        type: "TRIGGERS",
        color: triageColor,
      });

      // Specialty Node (Category Name)
      if (cand.categoryName && !specialtiesSeen.has(cand.categoryName)) {
        specialtiesSeen.add(cand.categoryName);
        const specNodeId = `node_spec_${normalizeSymptomKey(cand.categoryName)}`;
        if (!addedNodeIds.has(specNodeId)) {
          nodes.push({
            id: specNodeId,
            label: cand.categoryName,
            type: "SPECIALTY",
            category: cand.categoryName,
            color: "#f59e0b", // Amber
            size: 20,
          });
          addedNodeIds.add(specNodeId);
        }

        // Edge from Disease -> Specialty
        edges.push({
          source: diseaseNodeId,
          target: specNodeId,
          label: "specialty",
          weight: 0.7,
          type: "REQUIRES_SPECIALTY",
          color: "#f59e0b",
        });
      }
    }

    // Edges from Symptoms to Candidate Disease
    for (const m of cand.matchedSymptoms) {
      const symKey = normalizeSymptomKey(m.name);
      const symNodeId = `node_sym_${symKey}`;
      if (addedNodeIds.has(symNodeId)) {
        const freqPct = typeof m.frequency === "number" ? m.frequency : 50;
        edges.push({
          source: symNodeId,
          target: diseaseNodeId,
          label: `${freqPct}% prevalence`,
          percentage: freqPct,
          weight: Math.max(0.2, freqPct / 100),
          type: "INDICATES",
          color: i === 0 ? "#10b981" : "#14b8a6",
        });
      }
    }
  }

  return { nodes, edges };
}
