import type { SymptomInferenceResult, InferenceGraph } from "./types";

export interface RPGQuestionChoice {
  id: string;
  text: string;
  subtext?: string;
  icon?: string;
  statEffect: { [stat: string]: number }; // e.g. { vit: -10, sta: -5 }
  impliedSymptoms: Array<{
    symptomName: string;
    weight: number; // 0.1 to 1.0 confidence
    severity: number; // 1 to 10
  }>;
}

export interface RPGQuestion {
  id: number;
  questTitle: string;
  chapter: "Dawn in the Realm" | "The Journey & Trials" | "The Citadel Feast" | "The Shadow Forest" | "The Oracle Chamber";
  narrativePrompt: string;
  characterDialogue?: string;
  choices: RPGQuestionChoice[];
}

export interface LocalhostTelemetryData {
  connected: boolean;
  endpoint: string;
  heartRate?: number;
  spO2?: number;
  sleepHours?: number;
  dailySteps?: number;
  stressScore?: number;
  temperatureC?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  sourceDevice?: string;
  lastSyncedAt?: string;
}

export interface RPGQuestEvaluationInput {
  characterName: string;
  characterClass: "WARRIOR" | "MAGE" | "ROGUE" | "PALADIN" | "HEALER";
  answers: Record<number, string>; // questionId -> choiceId
  telemetry?: LocalhostTelemetryData;
  age?: number;
}

export interface RPGQuestResult {
  characterName: string;
  characterClass: string;
  characterLevel: number;
  totalXp: number;
  statsRadar: {
    vitality: number; // 0 - 100
    stamina: number;
    cognitiveMana: number;
    immuneDefense: number;
    autonomicBalance: number;
  };
  uncoveredSymptoms: Array<{
    name: string;
    impliedByQuest: string;
    severity: number;
    confidencePct: number;
  }>;
  telemetryApplied: LocalhostTelemetryData;
  inferenceResult: SymptomInferenceResult;
  rpgReasoningGraph: InferenceGraph;
  storySummary: string;
  oracleDecree: string;
  adventureQuests: Array<{
    id: string;
    title: string;
    xp: number;
    reward: string;
    action: string;
  }>;
  processedAt: string;
}

// 20 Full Story-Driven RPG Questions that indirectly diagnose symptoms
export const RPG_20_QUESTIONS: RPGQuestion[] = [
  {
    id: 1,
    questTitle: "The Morning Awakening",
    chapter: "Dawn in the Realm",
    narrativePrompt: "You awaken in the realm's tavern after a night of rest. As your eyes open, how does your energy crystal feel?",
    choices: [
      {
        id: "1_a",
        text: "Fully charged crystal (Bursting with vigor and ready to march)",
        statEffect: { vit: 10, sta: 10 },
        impliedSymptoms: [],
      },
      {
        id: "1_b",
        text: "Flickering dim (Heavy grogginess, feeling as tired as before sleeping)",
        statEffect: { vit: -10, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Fatigue", weight: 0.9, severity: 6 },
          { symptomName: "Daytime Drowsiness", weight: 0.8, severity: 5 },
        ],
      },
      {
        id: "1_c",
        text: "Drained & shivering (Woke up bathed in cold sweat with dry mouth)",
        statEffect: { vit: -20, sta: -15 },
        impliedSymptoms: [
          { symptomName: "Night Sweats", weight: 0.85, severity: 7 },
          { symptomName: "Fatigue", weight: 0.9, severity: 7 },
          { symptomName: "Chills", weight: 0.75, severity: 6 },
        ],
      },
      {
        id: "1_d",
        text: "Sharp lightning flash in skull upon standing up quickly",
        statEffect: { vit: -15, cog: -10 },
        impliedSymptoms: [
          { symptomName: "Dizziness", weight: 0.9, severity: 6 },
          { symptomName: "Orthostatic Hypotension", weight: 0.7, severity: 5 },
          { symptomName: "Headache", weight: 0.8, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 2,
    questTitle: "The Citadel's Grand Staircase",
    chapter: "Dawn in the Realm",
    narrativePrompt: "To meet the High Council, you must ascend 4 flights of grand stone stairs. How do your lungs and chest respond?",
    choices: [
      {
        id: "2_a",
        text: "Ascend with swift, steady breath like a mountain ranger",
        statEffect: { sta: 10, vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "2_b",
        text: "Gasping for air halfway up, wheezing as if thin alpine air invaded",
        statEffect: { sta: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Shortness of Breath", weight: 0.95, severity: 7 },
          { symptomName: "Wheezing", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "2_c",
        text: "A heavy iron weight presses tight across your chestplate",
        statEffect: { sta: -25, vit: -25 },
        impliedSymptoms: [
          { symptomName: "Chest Pain", weight: 0.95, severity: 8 },
          { symptomName: "Shortness of Breath", weight: 0.85, severity: 7 },
        ],
      },
      {
        id: "2_d",
        text: "Leg muscles burn with sudden severe cramps, forcing you to stop",
        statEffect: { sta: -10, vit: -5 },
        impliedSymptoms: [
          { symptomName: "Muscle Cramps", weight: 0.85, severity: 6 },
          { symptomName: "Fatigue", weight: 0.7, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 3,
    questTitle: "The Ancient Scholar's Scroll",
    chapter: "Dawn in the Realm",
    narrativePrompt: "The Council gives you an ancient spellbook. After reading tiny magical runes for 30 minutes, what occurs?",
    choices: [
      {
        id: "3_a",
        text: "Vision remains crystal clear, absorbing ancient lore effortlessly",
        statEffect: { cog: 10 },
        impliedSymptoms: [],
      },
      {
        id: "3_b",
        text: "Runes blur; a throbbing ache tightens like a vise around temples",
        statEffect: { cog: -15, vit: -5 },
        impliedSymptoms: [
          { symptomName: "Headache", weight: 0.9, severity: 6 },
          { symptomName: "Eye Strain", weight: 0.85, severity: 5 },
        ],
      },
      {
        id: "3_c",
        text: "Flashing halos and zig-zag shimmering lights obscure your left eye",
        statEffect: { cog: -20, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Visual Disturbance", weight: 0.9, severity: 7 },
          { symptomName: "Migraine", weight: 0.85, severity: 7 },
        ],
      },
      {
        id: "3_d",
        text: "Your mind feels wrapped in thick fog, struggling to retain a single word",
        statEffect: { cog: -15 },
        impliedSymptoms: [
          { symptomName: "Difficulty Concentrating", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.8, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 4,
    questTitle: "The Sun-Drenched Canyon",
    chapter: "The Journey & Trials",
    narrativePrompt: "Traveling through the arid Sunfire Canyon, what is your thirst and water pattern?",
    choices: [
      {
        id: "4_a",
        text: "Normal periodic sips; comfortably hydrated all day",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "4_b",
        text: "Insatiable parching thirst; emptying canteens and constantly needing to relieve bladder",
        statEffect: { vit: -15, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Polydipsia", weight: 0.95, severity: 7 },
          { symptomName: "Polyuria", weight: 0.95, severity: 7 },
          { symptomName: "Fatigue", weight: 0.7, severity: 5 },
        ],
      },
      {
        id: "4_c",
        text: "Dry mouth with parched cracked lips and dark amber urine despite drinking",
        statEffect: { vit: -10 },
        impliedSymptoms: [
          { symptomName: "Dehydration", weight: 0.9, severity: 6 },
          { symptomName: "Dry Mouth", weight: 0.85, severity: 5 },
        ],
      },
      {
        id: "4_d",
        text: "Swallowing water causes a scratchy razor sensation in your throat",
        statEffect: { vit: -10 },
        impliedSymptoms: [
          { symptomName: "Sore Throat", weight: 0.95, severity: 6 },
          { symptomName: "Difficulty Swallowing", weight: 0.7, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 5,
    questTitle: "The Feast at the Crossroads Inn",
    chapter: "The Journey & Trials",
    narrativePrompt: "You stop for a meal of spiced roast meats and hearth bread. 45 minutes later, how does your stomach feel?",
    choices: [
      {
        id: "5_a",
        text: "Warmly nourished and ready to resume the journey",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "5_b",
        text: "A burning pillar of dragon-fire surges up into your throat and chest",
        statEffect: { vit: -10 },
        impliedSymptoms: [
          { symptomName: "Heartburn", weight: 0.95, severity: 6 },
          { symptomName: "Acid Reflux", weight: 0.9, severity: 6 },
          { symptomName: "Dyspepsia", weight: 0.8, severity: 5 },
        ],
      },
      {
        id: "5_c",
        text: "Sharp cramp under right ribs with sudden waves of nausea",
        statEffect: { vit: -20, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Abdominal Pain", weight: 0.95, severity: 7 },
          { symptomName: "Nausea", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "5_d",
        text: "Feeling painfully bloated and full after just 3 small bites",
        statEffect: { vit: -10 },
        impliedSymptoms: [
          { symptomName: "Early Satiety", weight: 0.85, severity: 5 },
          { symptomName: "Abdominal Distension", weight: 0.8, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 6,
    questTitle: "Equipping the Knight's Armor",
    chapter: "The Journey & Trials",
    narrativePrompt: "You don heavy steel gauntlets, knee guards, and boots before battle. How do your joints feel?",
    choices: [
      {
        id: "6_a",
        text: "Smooth and flexible like well-oiled clockwork gears",
        statEffect: { sta: 5 },
        impliedSymptoms: [],
      },
      {
        id: "6_b",
        text: "Fingers and wrists are stiff and swollen, taking over an hour to loosen",
        statEffect: { sta: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Joint Stiffness", weight: 0.95, severity: 6 },
          { symptomName: "Joint Pain", weight: 0.9, severity: 6 },
        ],
      },
      {
        id: "6_c",
        text: "Lower back shoots a sharp electric shock when bending down",
        statEffect: { sta: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Back Pain", weight: 0.95, severity: 7 },
          { symptomName: "Radiculopathy", weight: 0.7, severity: 6 },
        ],
      },
      {
        id: "6_d",
        text: "Big toe or ankle is red-hot, inflamed, and agonizing to touch",
        statEffect: { sta: -20, vit: -15 },
        impliedSymptoms: [
          { symptomName: "Joint Swelling", weight: 0.9, severity: 8 },
          { symptomName: "Acute Arthralgia", weight: 0.85, severity: 8 },
        ],
      },
    ],
  },
  {
    id: 7,
    questTitle: "The Dragon's Roar in the Night",
    chapter: "The Journey & Trials",
    narrativePrompt: "A loud crash echoes through the forest camp. Even after realizing it was just thunder, how does your heart beat?",
    choices: [
      {
        id: "7_a",
        text: "Brief startled jump, then pulse quickly returns to calm rhythm",
        statEffect: { aut: 10 },
        impliedSymptoms: [],
      },
      {
        id: "7_b",
        text: "Heart flutters erratically like a trapped bird, skipping beats for 10 minutes",
        statEffect: { aut: -20, vit: -15 },
        impliedSymptoms: [
          { symptomName: "Palpitations", weight: 0.95, severity: 7 },
          { symptomName: "Arrhythmia", weight: 0.75, severity: 6 },
        ],
      },
      {
        id: "7_c",
        text: "Overwhelming wave of dread, dizzy trembling, and hyperventilating",
        statEffect: { aut: -20, cog: -15 },
        impliedSymptoms: [
          { symptomName: "Anxiety", weight: 0.95, severity: 7 },
          { symptomName: "Tremors", weight: 0.8, severity: 6 },
          { symptomName: "Hyperventilation", weight: 0.75, severity: 6 },
        ],
      },
      {
        id: "7_d",
        text: "Sudden cold drenching sweat with tingling numbness in fingertips",
        statEffect: { aut: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Diaphoresis", weight: 0.85, severity: 6 },
          { symptomName: "Paresthesia", weight: 0.8, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 8,
    questTitle: "The Chilled Mists of Frostfall",
    chapter: "The Citadel Feast",
    narrativePrompt: "A freezing glacial mist descends over the mountain pass. How do your hands and chest react to the sudden chill?",
    choices: [
      {
        id: "8_a",
        text: "Body adapts naturally; cheeks pink and breathing stays smooth",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "8_b",
        text: "Airway constricts tightly with persistent dry coughing and audible wheezing",
        statEffect: { sta: -15, vit: -15 },
        impliedSymptoms: [
          { symptomName: "Cough", weight: 0.95, severity: 6 },
          { symptomName: "Wheezing", weight: 0.9, severity: 7 },
          { symptomName: "Chest Tightness", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "8_c",
        text: "Fingertips turn ghost-white, then blue and numb, throbbing painfully",
        statEffect: { vit: -15, aut: -10 },
        impliedSymptoms: [
          { symptomName: "Peripheral Vasospasm", weight: 0.9, severity: 6 },
          { symptomName: "Numbness In Extremities", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "8_d",
        text: "Shivering uncontrollably with intense muscle aches all over",
        statEffect: { vit: -15, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Chills", weight: 0.9, severity: 7 },
          { symptomName: "Myalgia", weight: 0.85, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 9,
    questTitle: "The Precarious Suspension Bridge",
    chapter: "The Citadel Feast",
    narrativePrompt: "You walk across a swaying rope bridge over a deep chasm. You quickly turn your head to check behind you—what happens?",
    choices: [
      {
        id: "9_a",
        text: "Steadfast balance; gaze locks onto the far cliff edge",
        statEffect: { sta: 5 },
        impliedSymptoms: [],
      },
      {
        id: "9_b",
        text: "The whole canyon spins violently around you in circles with sudden nausea",
        statEffect: { cog: -20, vit: -15 },
        impliedSymptoms: [
          { symptomName: "Vertigo", weight: 0.95, severity: 8 },
          { symptomName: "Dizziness", weight: 0.9, severity: 7 },
          { symptomName: "Nausea", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "9_c",
        text: "A high-pitched ringing or buzzing sound fills your left ear",
        statEffect: { cog: -10 },
        impliedSymptoms: [
          { symptomName: "Tinnitus", weight: 0.9, severity: 5 },
          { symptomName: "Ear Fullness", weight: 0.75, severity: 4 },
        ],
      },
      {
        id: "9_d",
        text: "Vision momentarily blacks out at the edges like a fading lantern",
        statEffect: { vit: -20, aut: -15 },
        impliedSymptoms: [
          { symptomName: "Presyncope", weight: 0.9, severity: 7 },
          { symptomName: "Dizziness", weight: 0.85, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 10,
    questTitle: "The Alchemist's Healing Brew",
    chapter: "The Citadel Feast",
    narrativePrompt: "The royal herbalist offers you a diagnostic tea. Upon drinking, what strange sensation lingers on your tongue?",
    choices: [
      {
        id: "10_a",
        text: "Clean herbal taste with pleasant minty aftertaste",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "10_b",
        text: "Persistent foul metallic or bitter taste that hasn't gone away in weeks",
        statEffect: { vit: -10 },
        impliedSymptoms: [
          { symptomName: "Metallic Taste", weight: 0.9, severity: 5 },
          { symptomName: "Dysgeusia", weight: 0.8, severity: 5 },
        ],
      },
      {
        id: "10_c",
        text: "Tongue feels swollen and tingling, with itchy hives on neck",
        statEffect: { vit: -25, imm: -20 },
        impliedSymptoms: [
          { symptomName: "Allergic Reaction", weight: 0.95, severity: 8 },
          { symptomName: "Pruritus", weight: 0.85, severity: 7 },
          { symptomName: "Facial Swelling", weight: 0.8, severity: 7 },
        ],
      },
      {
        id: "10_d",
        text: "Cannot smell or taste the herbal aroma at all; completely blank",
        statEffect: { cog: -10 },
        impliedSymptoms: [
          { symptomName: "Anosmia", weight: 0.95, severity: 6 },
          { symptomName: "Ageusia", weight: 0.9, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 11,
    questTitle: "The Mirror of Truth in the Grotto",
    chapter: "The Shadow Forest",
    narrativePrompt: "You look into the enchanted spring water to inspect your reflection. What do you notice about your face and eyes?",
    choices: [
      {
        id: "11_a",
        text: "Clear bright eyes, healthy skin tone, and vibrant complexion",
        statEffect: { vit: 10 },
        impliedSymptoms: [],
      },
      {
        id: "11_b",
        text: "The whites of your eyes and under-tongue have a noticeable yellowish tint",
        statEffect: { vit: -25, imm: -15 },
        impliedSymptoms: [
          { symptomName: "Jaundice", weight: 0.95, severity: 8 },
          { symptomName: "Fatigue", weight: 0.8, severity: 6 },
        ],
      },
      {
        id: "11_d",
        text: "Red butterfly-shaped rash across bridge of nose and cheeks",
        statEffect: { imm: -20, vit: -15 },
        impliedSymptoms: [
          { symptomName: "Malar Rash", weight: 0.9, severity: 7 },
          { symptomName: "Skin Rash", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "11_c",
        text: "Extremely pale, almost ghostly skin with dark purple circles under eyes",
        statEffect: { vit: -15, sta: -15 },
        impliedSymptoms: [
          { symptomName: "Pallor", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
          { symptomName: "Weakness", weight: 0.8, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 12,
    questTitle: "Removing the Leather Boots at Nightfall",
    chapter: "The Shadow Forest",
    narrativePrompt: "After a full day of traveling, you unlace your leather boots by the campfire. What do you see on your ankles?",
    choices: [
      {
        id: "12_a",
        text: "Normal slender ankles with zero swelling or indentations",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "12_b",
        text: "Puffy swollen ankles where pressing leaves a deep pit for seconds",
        statEffect: { vit: -20, aut: -15 },
        impliedSymptoms: [
          { symptomName: "Peripheral Edema", weight: 0.95, severity: 7 },
          { symptomName: "Swollen Ankles", weight: 0.95, severity: 7 },
        ],
      },
      {
        id: "12_c",
        text: "Burning, tingling 'pins and needles' on soles of feet keeping you awake",
        statEffect: { vit: -15, cog: -10 },
        impliedSymptoms: [
          { symptomName: "Peripheral Neuropathy", weight: 0.9, severity: 6 },
          { symptomName: "Paresthesia", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "12_d",
        text: "Itchy red scaling between toes with small peeling blisters",
        statEffect: { imm: -5 },
        impliedSymptoms: [
          { symptomName: "Skin Rash", weight: 0.8, severity: 4 },
          { symptomName: "Pruritus", weight: 0.8, severity: 4 },
        ],
      },
    ],
  },
  {
    id: 13,
    questTitle: "The Potion Master's Steady Hand Test",
    chapter: "The Shadow Forest",
    narrativePrompt: "The potion master asks you to hold an open glass vial of bubbling elixir steady without spilling a drop. How are your hands?",
    choices: [
      {
        id: "13_a",
        text: "Steady as granite bedrock; not a single droplet quivers",
        statEffect: { sta: 5, cog: 5 },
        impliedSymptoms: [],
      },
      {
        id: "13_b",
        text: "Involuntary rhythmic shaking of fingertips and hands making it spill",
        statEffect: { cog: -15, aut: -15 },
        impliedSymptoms: [
          { symptomName: "Tremors", weight: 0.95, severity: 6 },
          { symptomName: "Muscle Twitching", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "13_c",
        text: "Grip strength is weak; fingers feel numb and drop the flask accidentally",
        statEffect: { sta: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Muscle Weakness", weight: 0.9, severity: 6 },
          { symptomName: "Numbness", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "13_d",
        text: "Sudden sharp twitching/spasms across eyelids and thumb muscles",
        statEffect: { aut: -10 },
        impliedSymptoms: [
          { symptomName: "Fasciculations", weight: 0.85, severity: 4 },
          { symptomName: "Muscle Twitching", weight: 0.8, severity: 4 },
        ],
      },
    ],
  },
  {
    id: 14,
    questTitle: "The Campfire Warmth",
    chapter: "The Shadow Forest",
    narrativePrompt: "While all companions sit comfortably around the warm hearth fire, how is your internal body temperature?",
    choices: [
      {
        id: "14_a",
        text: "Comfortably warm, matching everyone else in camp",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "14_b",
        text: "Shivering cold, wearing 3 heavy cloaks while others wear light shirts",
        statEffect: { vit: -15, imm: -10 },
        impliedSymptoms: [
          { symptomName: "Cold Intolerance", weight: 0.95, severity: 6 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
          { symptomName: "Dry Skin", weight: 0.7, severity: 5 },
        ],
      },
      {
        id: "14_c",
        text: "Flushed, sweating excessively, and fanning yourself as if in an oven",
        statEffect: { vit: -15, aut: -10 },
        impliedSymptoms: [
          { symptomName: "Heat Intolerance", weight: 0.95, severity: 6 },
          { symptomName: "Diaphoresis", weight: 0.9, severity: 6 },
          { symptomName: "Palpitations", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "14_d",
        text: "Skin feels burning hot to touch; forehead radiating fever heat",
        statEffect: { vit: -20, imm: -15 },
        impliedSymptoms: [
          { symptomName: "Fever", weight: 0.95, severity: 8 },
          { symptomName: "Chills", weight: 0.85, severity: 7 },
        ],
      },
    ],
  },
  {
    id: 15,
    questTitle: "The Thorn Scratch & Healing Rate",
    chapter: "The Oracle Chamber",
    narrativePrompt: "A bramble thorn cuts your forearm during the quest. How does the wound behave?",
    choices: [
      {
        id: "15_a",
        text: "Clots immediately and begins healing clean within 24 hours",
        statEffect: { imm: 10 },
        impliedSymptoms: [],
      },
      {
        id: "15_b",
        text: "Bleeds for an unusually long time; easy purple bruising around it",
        statEffect: { imm: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Easy Bruising", weight: 0.9, severity: 6 },
          { symptomName: "Bleeding Tendency", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "15_c",
        text: "Takes weeks to heal, remaining red, slow, and prone to festering",
        statEffect: { imm: -15, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Slow Wound Healing", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "15_d",
        text: "Red streaks and hot throbbing swelling spreading from the scratch",
        statEffect: { imm: -25, vit: -20 },
        impliedSymptoms: [
          { symptomName: "Local Infection", weight: 0.95, severity: 8 },
          { symptomName: "Erythema", weight: 0.9, severity: 7 },
          { symptomName: "Fever", weight: 0.75, severity: 6 },
        ],
      },
    ],
  },
  {
    id: 16,
    questTitle: "The Memory of the Secret Password",
    chapter: "The Oracle Chamber",
    narrativePrompt: "The Gatekeeper asks for the 4-rune passkey given to you yesterday. How is your recall?",
    choices: [
      {
        id: "16_a",
        text: "Instant effortless recall without hesitation",
        statEffect: { cog: 10 },
        impliedSymptoms: [],
      },
      {
        id: "16_b",
        text: "Severe brain fog; you struggle to recall basic words, names, or where you placed gear",
        statEffect: { cog: -20, vit: -10 },
        impliedSymptoms: [
          { symptomName: "Memory Impairment", weight: 0.9, severity: 6 },
          { symptomName: "Difficulty Concentrating", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.8, severity: 6 },
        ],
      },
      {
        id: "16_c",
        text: "Feeling irritable and intensely short-tempered over minor questions",
        statEffect: { aut: -10, cog: -10 },
        impliedSymptoms: [
          { symptomName: "Mood Swings", weight: 0.85, severity: 5 },
          { symptomName: "Anxiety", weight: 0.8, severity: 5 },
        ],
      },
      {
        id: "16_d",
        text: "Mind is racing at 100 mph with inability to sit still or focus",
        statEffect: { aut: -15 },
        impliedSymptoms: [
          { symptomName: "Restlessness", weight: 0.9, severity: 6 },
          { symptomName: "Insomnia", weight: 0.8, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 17,
    questTitle: "The Dragon's Toxic Smoke Plume",
    chapter: "The Oracle Chamber",
    narrativePrompt: "A nearby chimney spews soot and sulfur smoke. How does your throat and airway react?",
    choices: [
      {
        id: "17_a",
        text: "Brief cough, step away, airway recovers instantly",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "17_b",
        text: "Violent hacking cough producing thick yellowish/greenish phlegm",
        statEffect: { vit: -15, sta: -15 },
        impliedSymptoms: [
          { symptomName: "Productive Cough", weight: 0.95, severity: 7 },
          { symptomName: "Cough", weight: 0.95, severity: 7 },
          { symptomName: "Chest Congestion", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "17_c",
        text: "Coughing up small flecks of blood with sharp pleuritic chest pain",
        statEffect: { vit: -30, sta: -25 },
        impliedSymptoms: [
          { symptomName: "Hemoptysis", weight: 0.95, severity: 9 },
          { symptomName: "Chest Pain", weight: 0.9, severity: 8 },
          { symptomName: "Shortness of Breath", weight: 0.85, severity: 8 },
        ],
      },
      {
        id: "17_d",
        text: "Constant tickle in throat with runny nose and sneezing fits",
        statEffect: { imm: -10 },
        impliedSymptoms: [
          { symptomName: "Rhinorrhea", weight: 0.9, severity: 5 },
          { symptomName: "Sneezing", weight: 0.85, severity: 4 },
          { symptomName: "Nasal Congestion", weight: 0.8, severity: 4 },
        ],
      },
    ],
  },
  {
    id: 18,
    questTitle: "The Weighing Scale of the Guild",
    chapter: "The Oracle Chamber",
    narrativePrompt: "The Guild clerk weighs your physical bulk against last season's parchment records. What do they note?",
    choices: [
      {
        id: "18_a",
        text: "Weight has remained stable and balanced (+/- 1 kg)",
        statEffect: { vit: 5 },
        impliedSymptoms: [],
      },
      {
        id: "18_b",
        text: "Unintentional rapid weight loss (lost > 5kg despite normal eating)",
        statEffect: { vit: -20, sta: -15 },
        impliedSymptoms: [
          { symptomName: "Weight Loss", weight: 0.95, severity: 7 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "18_c",
        text: "Rapid unexplained weight gain with facial puffiness and sluggishness",
        statEffect: { vit: -15, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Weight Gain", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
          { symptomName: "Edema", weight: 0.75, severity: 5 },
        ],
      },
      {
        id: "18_d",
        text: "Complete loss of appetite for weeks; food feels like cardboard",
        statEffect: { vit: -15, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Anorexia", weight: 0.9, severity: 6 },
          { symptomName: "Nausea", weight: 0.75, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 19,
    questTitle: "The Silent Night & Midnight Awakening",
    chapter: "The Oracle Chamber",
    narrativePrompt: "At 3:00 AM, in complete quiet, what routinely interrupts your sleep cycle?",
    choices: [
      {
        id: "19_a",
        text: "Nothing; sleeping deeply until sunrise uninterrupted",
        statEffect: { vit: 10, aut: 5 },
        impliedSymptoms: [],
      },
      {
        id: "19_b",
        text: "Waking up choking / gasping for air, needing to sit upright to breathe",
        statEffect: { vit: -25, sta: -20 },
        impliedSymptoms: [
          { symptomName: "Paroxysmal Nocturnal Dyspnea", weight: 0.95, severity: 8 },
          { symptomName: "Orthopnea", weight: 0.9, severity: 8 },
          { symptomName: "Shortness of Breath", weight: 0.9, severity: 7 },
        ],
      },
      {
        id: "19_c",
        text: "Waking up 3 to 4 times every single night to empty bladder",
        statEffect: { vit: -15, sta: -10 },
        impliedSymptoms: [
          { symptomName: "Nocturia", weight: 0.95, severity: 6 },
          { symptomName: "Insomnia", weight: 0.8, severity: 5 },
        ],
      },
      {
        id: "19_d",
        text: "Severe painful calf cramps locking up lower legs abruptly",
        statEffect: { sta: -10 },
        impliedSymptoms: [
          { symptomName: "Muscle Cramps", weight: 0.9, severity: 6 },
          { symptomName: "Insomnia", weight: 0.75, severity: 5 },
        ],
      },
    ],
  },
  {
    id: 20,
    questTitle: "The High Oracle's Final Diagnostic Gaze",
    chapter: "The Oracle Chamber",
    narrativePrompt: "The High Oracle places a glowing emerald crystal upon your shoulder. How does your entire bodily constitution feel right now?",
    choices: [
      {
        id: "20_a",
        text: "Strong, balanced, and ready for future grand quests",
        statEffect: { vit: 10, sta: 10, cog: 10 },
        impliedSymptoms: [],
      },
      {
        id: "20_b",
        text: "Generalized heavy exhaustion, persistent low-grade fever, and aching bones",
        statEffect: { vit: -25, imm: -20 },
        impliedSymptoms: [
          { symptomName: "Malaise", weight: 0.95, severity: 7 },
          { symptomName: "Fever", weight: 0.85, severity: 6 },
          { symptomName: "Bone Pain", weight: 0.8, severity: 6 },
        ],
      },
      {
        id: "20_c",
        text: "Chronic recurrent headaches, neck tightness, and feeling on the edge of burnout",
        statEffect: { cog: -20, aut: -20 },
        impliedSymptoms: [
          { symptomName: "Tension Headache", weight: 0.9, severity: 7 },
          { symptomName: "Neck Pain", weight: 0.85, severity: 6 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
        ],
      },
      {
        id: "20_d",
        text: "Abdominal cramping, irregular digestion, and unpredictable energy crashes",
        statEffect: { vit: -20, sta: -15 },
        impliedSymptoms: [
          { symptomName: "Abdominal Pain", weight: 0.9, severity: 6 },
          { symptomName: "Fatigue", weight: 0.85, severity: 6 },
          { symptomName: "Dyspepsia", weight: 0.8, severity: 5 },
        ],
      },
    ],
  },
];
