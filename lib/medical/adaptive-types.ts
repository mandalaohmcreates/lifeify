import type { SymptomInferenceResult, InferenceCandidate } from "./types";

export type AgentPersonaId = "ALCHEMIST_SAGE" | "CLINICAL_DETECTIVE" | "CYBER_AI_SYNTH" | "HOLISTIC_MONK" | "TRAUMA_PARAMEDIC";

export interface AgentPersona {
  id: AgentPersonaId;
  name: string;
  title: string;
  avatar: string;
  badgeColor: string;
  bgGradient: string;
  voiceIntro: string;
  thinkingDialogue: string;
  revelationDialogue: string;
}

export const AGENT_PERSONAS: Record<AgentPersonaId, AgentPersona> = {
  ALCHEMIST_SAGE: {
    id: "ALCHEMIST_SAGE",
    name: "Arch-Alchemist Nicholas",
    title: "Master of the Healing Cauldron",
    avatar: "🧙‍♂️",
    badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-300",
    bgGradient: "from-purple-900/40 via-indigo-950 to-slate-950",
    voiceIntro: "Greetings, seeker of vitality. Drop the glowing essence of thy ailments into my cauldron, and together we shall divine the hidden malady.",
    thinkingDialogue: "The alchemical vapors are shifting... A pattern emerges in the celestial taxonomy.",
    revelationDialogue: "Behold! The ancient scroll of 8,724 conditions has spoken. The crystal clearly points to:",
  },
  CLINICAL_DETECTIVE: {
    id: "CLINICAL_DETECTIVE",
    name: "Dr. Gregory Holmes",
    title: "Chief Differential Diagnostician",
    avatar: "🩺",
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300",
    bgGradient: "from-blue-900/40 via-slate-900 to-slate-950",
    voiceIntro: "Alright, let's skip the small talk and look at the facts. Drag your primary symptoms into the workup zone so we can build the differential.",
    thinkingDialogue: "Ruling out the obvious impostors... Cross-referencing symptom specificity against disease cohorts.",
    revelationDialogue: "The clinical evidence is conclusive. Our primary differential diagnosis is:",
  },
  CYBER_AI_SYNTH: {
    id: "CYBER_AI_SYNTH",
    name: "Med-Core Nexus 9",
    title: "Quantum Bio-Intelligence AI",
    avatar: "🤖",
    badgeColor: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-300",
    bgGradient: "from-cyan-900/40 via-slate-900 to-slate-950",
    voiceIntro: "Neural diagnostics online. Connecting to the 8,724-node clinical knowledge matrix. Ingesting active physiological telemetry.",
    thinkingDialogue: "Executing Bayesian graph traversal... Calculating entropy reduction across candidate disease clusters.",
    revelationDialogue: "Diagnostic convergence achieved with high probability confidence. Target pathology identified as:",
  },
  HOLISTIC_MONK: {
    id: "HOLISTIC_MONK",
    name: "Zen Master Bodhi",
    title: "Circadian Energy & Mind-Body Sage",
    avatar: "🌿",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300",
    bgGradient: "from-emerald-900/40 via-slate-900 to-slate-950",
    voiceIntro: "Peace to you, traveler. Your body communicates in quiet whispers before it cries out. Place your sensations before us and let us listen.",
    thinkingDialogue: "Observing the flow between your internal organs and physiological meridians...",
    revelationDialogue: "The harmony of your symptoms reveals the underlying imbalance. The primary condition to tend is:",
  },
  TRAUMA_PARAMEDIC: {
    id: "TRAUMA_PARAMEDIC",
    name: "Captain Maya Vance",
    title: "Emergency Response & Triage Officer",
    avatar: "⚡",
    badgeColor: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300",
    bgGradient: "from-rose-900/40 via-slate-900 to-slate-950",
    voiceIntro: "Paramedic rapid-assessment team ready. Let's isolate acute red flags and prioritize life-critical symptoms first.",
    thinkingDialogue: "Analyzing vital stability and acute escalation pathways in real-time...",
    revelationDialogue: "Triage protocol completed. Diagnostic workup strongly indicates:",
  },
};

export interface CuratedImportantSymptom {
  id: string;
  name: string;
  category: "Constitutional" | "Cardiovascular" | "Respiratory" | "Neurological" | "Gastrointestinal" | "Musculoskeletal" | "Metabolic";
  icon: string;
  description: string;
  urgency: "Red Flag" | "Warning" | "Routine";
  color: string;
}

export const CURATED_IMPORTANT_SYMPTOMS: CuratedImportantSymptom[] = [
  {
    id: "chest_pain",
    name: "Sharp Chest Pain",
    category: "Cardiovascular",
    icon: "🫀",
    description: "Sharp, squeezing, or radiating discomfort in the chest wall.",
    urgency: "Red Flag",
    color: "from-red-500/20 to-red-600/10 border-red-500/40 text-red-400",
  },
  {
    id: "shortness_of_breath",
    name: "Shortness Of Breath",
    category: "Respiratory",
    icon: "🫁",
    description: "Difficulty taking a full breath, breathlessness on exertion or rest.",
    urgency: "Red Flag",
    color: "from-rose-500/20 to-rose-600/10 border-rose-500/40 text-rose-400",
  },
  {
    id: "fever",
    name: "Fever",
    category: "Constitutional",
    icon: "🌡️",
    description: "Elevated internal body temperature accompanied by shivering.",
    urgency: "Warning",
    color: "from-amber-500/20 to-amber-600/10 border-amber-500/40 text-amber-400",
  },
  {
    id: "headache",
    name: "Headache",
    category: "Neurological",
    icon: "⚡",
    description: "Pounding, localized, or tension-type pain in the cranium.",
    urgency: "Warning",
    color: "from-purple-500/20 to-purple-600/10 border-purple-500/40 text-purple-400",
  },
  {
    id: "fatigue",
    name: "Fatigue",
    category: "Constitutional",
    icon: "🔋",
    description: "Overwhelming exhaustion and lack of physical stamina.",
    urgency: "Routine",
    color: "from-indigo-500/20 to-indigo-600/10 border-indigo-500/40 text-indigo-400",
  },
  {
    id: "cough",
    name: "Cough",
    category: "Respiratory",
    icon: "💨",
    description: "Hacking dry or productive cough with airway irritation.",
    urgency: "Routine",
    color: "from-sky-500/20 to-sky-600/10 border-sky-500/40 text-sky-400",
  },
  {
    id: "abdominal_pain",
    name: "Sharp Abdominal Pain",
    category: "Gastrointestinal",
    icon: "🌪️",
    description: "Sharp, dull, or colicky pain in stomach or pelvic region.",
    urgency: "Warning",
    color: "from-orange-500/20 to-orange-600/10 border-orange-500/40 text-orange-400",
  },
  {
    id: "dizziness",
    name: "Dizziness",
    category: "Neurological",
    icon: "💫",
    description: "Room spinning, lightheadedness, or sudden loss of balance.",
    urgency: "Warning",
    color: "from-yellow-500/20 to-yellow-600/10 border-yellow-500/40 text-yellow-400",
  },
  {
    id: "palpitations",
    name: "Palpitations",
    category: "Cardiovascular",
    icon: "💓",
    description: "Skipping beats, rapid fluttering, or forceful pounding in chest.",
    urgency: "Warning",
    color: "from-pink-500/20 to-pink-600/10 border-pink-500/40 text-pink-400",
  },
  {
    id: "joint_pain",
    name: "Joint Pain",
    category: "Musculoskeletal",
    icon: "🦴",
    description: "Aching or swollen joints in knees, hands, or spine.",
    urgency: "Routine",
    color: "from-teal-500/20 to-teal-600/10 border-teal-500/40 text-teal-400",
  },
  {
    id: "nausea",
    name: "Nausea",
    category: "Gastrointestinal",
    icon: "🤢",
    description: "Stomach queasiness, loss of appetite, and reflux.",
    urgency: "Routine",
    color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/40 text-emerald-400",
  },
  {
    id: "polydipsia",
    name: "Thirst",
    category: "Metabolic",
    icon: "💧",
    description: "Constant dry mouth accompanied by high hydration demand.",
    urgency: "Warning",
    color: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/40 text-cyan-400",
  },
];

export interface AdaptiveQuestion {
  questionId: string;
  symptomTested: string;
  symptomFrequencyInTopDisease?: number;
  personaPrompt: string;
  personaExplanation: string;
  yesImplies: string;
  noImplies: string;
}

export interface AdaptiveInferenceState {
  agentPersona: AgentPersonaId;
  confirmedSymptoms: string[];
  deniedSymptoms: string[];
  questionHistory: Array<{ questionId: string; symptom: string; answer: "YES" | "NO" | "UNSURE" }>;
  currentCandidates: InferenceCandidate[];
  topProbability: number; // 0 - 100
  isConverged: boolean;
  nextQuestion: AdaptiveQuestion | null;
  inferenceResult: SymptomInferenceResult;
}
