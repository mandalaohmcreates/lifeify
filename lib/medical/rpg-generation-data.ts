import { RPGQuestion, RPGQuestionChoice } from "./rpg-types";

export type GenerationCohort = "GEN_Z" | "MILLENNIAL" | "GEN_X_BOOMER" | "CLASSIC_FANTASY";

export interface GenerationProfile {
  id: GenerationCohort;
  name: string;
  tagline: string;
  ageRange: string;
  avatar: string;
  badge: string;
  bgGradient: string;
  themeColor: string;
  narratorVoice: string;
  slangSample: string;
}

export const GENERATION_PROFILES: Record<GenerationCohort, GenerationProfile> = {
  GEN_Z: {
    id: "GEN_Z",
    name: "Gen Z Mode (Aura & Brainrot)",
    tagline: "Doomscrolling, iced matcha, TikTok vibes, and existential gaming fatigue",
    ageRange: "Ages 12 – 27",
    avatar: "📱⚡",
    badge: "bg-pink-950 text-pink-300 border-pink-700/60",
    bgGradient: "from-pink-950/50 via-purple-950/40 to-slate-950",
    themeColor: "text-pink-400",
    narratorVoice: "Yo chat, let's do a quick vibe check on your meat-suit before you lose all your aura.",
    slangSample: "fr fr, no cap, cook or get cooked, low battery, brainrot",
  },
  MILLENNIAL: {
    id: "MILLENNIAL",
    name: "Millennial Mode (Burnout & Iced Coffee)",
    tagline: "47 Slack pings, lower back tension, existential adulting, and 90s nostalgia",
    ageRange: "Ages 28 – 43",
    avatar: "☕💻",
    badge: "bg-amber-950 text-amber-300 border-amber-700/60",
    bgGradient: "from-amber-950/50 via-slate-900 to-slate-950",
    themeColor: "text-amber-400",
    narratorVoice: "Another day, another cup of cold brew and mysterious lower back spasm. Let's debug this bodily backlog.",
    slangSample: "adulting, slack burnout, iced oat latte, 90s kid, spine crunchy",
  },
  GEN_X_BOOMER: {
    id: "GEN_X_BOOMER",
    name: "Classic Wisdom (Gen X & Boomer)",
    tagline: "Practical grit, weather-sensitive joints, classic rock, and real-world stamina",
    ageRange: "Ages 44+",
    avatar: "🎸🛠️",
    badge: "bg-emerald-950 text-emerald-300 border-emerald-700/60",
    bgGradient: "from-emerald-950/50 via-slate-900 to-slate-950",
    themeColor: "text-emerald-400",
    narratorVoice: "No fancy jargon here. Let's inspect the engine, check the tires, and see what's squeaking under the hood.",
    slangSample: "kick the tires, weather in my knees, straight talk, solid mileage",
  },
  CLASSIC_FANTASY: {
    id: "CLASSIC_FANTASY",
    name: "Mythic RPG Lore (Guild Master)",
    tagline: "Ancient scrolls, dragon flames, tavern potions, and mystical mana crystals",
    ageRange: "All Lore Seekers",
    avatar: "🧙‍♂️⚔️",
    badge: "bg-purple-950 text-purple-300 border-purple-700/60",
    bgGradient: "from-purple-950/50 via-indigo-950/40 to-slate-950",
    themeColor: "text-purple-400",
    narratorVoice: "Hearken, brave adventurer! The High Oracle examines the mystical threads of thy bodily constitution.",
    slangSample: "mana depleted, tavern brew, dragon bite, celestial alignment",
  },
};

/**
 * Generation-specific prompts and choices mapping for the 20 RPG trials
 */
export const GENERATION_QUESTION_OVERLAYS: Record<GenerationCohort, Record<number, { prompt: string; choices: string[] }>> = {
  GEN_Z: {
    1: {
      prompt: "You wake up at 11 AM after doomscrolling TikTok until 3:30 AM. How does your physical battery feel right now, no cap?",
      choices: [
        "100% max aura (Locked in, ready to cook)",
        "Flickering at 1% (Spawned in feeling totally cooked and groggy fr)",
        "Drenched in cold sweat, shivering like a broken vape",
        "Skull hit with instant 500ms lag & dizziness when standing up",
      ],
    },
    2: {
      prompt: "You gotta run up 3 flights of stairs because the elevator in the apartment building is out. What's the chest situation?",
      choices: [
        "Speedrunning stairs with zero cardio struggle, EZ claps",
        "Wheezing like an overheating GPU halfway up, lungs out of breath",
        "Heavy iron tightness across the chest like an intense panic lock",
        "Calves hit with sudden severe muscle cramps, rage-quitting the stairs",
      ],
    },
    3: {
      prompt: "Staring at Discord, iPad, and monitor screens for 4 hours grinding ranked matches. How are the optics holding up?",
      choices: [
        "20/20 vision, tracking fps effortlessly like an esports pro",
        "Eyes burning, temples throbbing with a massive migraine headache",
        "Seeing weird shimmering RGB lights & visual blind spots in one eye",
        "Total brainrot mode: zero focus, brain feels like mashed potatoes",
      ],
    },
    4: {
      prompt: "You're at an outdoor music festival in 32°C heat. How thirsty is your vessel right now?",
      choices: [
        "Chilling with standard iced water, hydration bar is full",
        "Extreme dry mouth, drinking 3 Stanley cups and still parched",
        "Tongue like sandpaper, throat raw, swallowing hurts like hell",
        "Pounding headache, dizzy on the verge of fainting in the crowd",
      ],
    },
    5: {
      prompt: "You order super spicy ultra-hot Cheetos ramen at midnight. What happens 30 minutes later?",
      choices: [
        "Iron stomach, digested with zero issues fr",
        "Chest volcano burning, acid reflux rising into the throat",
        "Severe sharp stomach cramps, rushing to the bathroom instantly",
        "Heavy nauseous sickness, losing appetite completely",
      ],
    },
  },
  MILLENNIAL: {
    1: {
      prompt: "Your iPhone alarm goes off after 6 hours of broken sleep before a 9 AM standup. How's the body holding up?",
      choices: [
        "Surprisingly well-rested, energized without needing caffeine yet",
        "Chronic exhaustion, dragging yourself to the espresso machine",
        "Woke up soaked in night sweats with a dry mouth and chills",
        "Sudden lightheadedness and head rush upon sitting up out of bed",
      ],
    },
    2: {
      prompt: "You take the subway stairs briskly to catch the train on your commute. How are your lungs and heart feeling?",
      choices: [
        "Jogging up the steps smoothly, good cardio fitness",
        "Gasping for breath at the top, wheezing with tight airways",
        "Sudden heavy pressure across the chest and sternum",
        "Lower back and hamstring spasms stop you in your tracks",
      ],
    },
    3: {
      prompt: "You've been reviewing spreadsheets and Slack pings for 6 straight hours. How's your head and focus?",
      choices: [
        "Sharp mental clarity, deep focus without fatigue",
        "Vise-grip tension headache crushing temples and neck",
        "Migraine aura with flickering blind spots and light sensitivity",
        "Severe brain fog, struggling to remember simple action items",
      ],
    },
    4: {
      prompt: "After 3 cups of coffee and back-to-back Zoom meetings, how is your hydration and mouth feeling?",
      choices: [
        "Hydrated and balanced, drinking filtered water steadily",
        "Unquenchable thirst, drinking endless water but constantly thirsty",
        "Scratchy, swollen throat with difficulty swallowing comfortably",
        "Lightheaded with heart fluttering faster than usual",
      ],
    },
    5: {
      prompt: "You ate spicy Thai takeout at your desk during a stressful sprint. What's your GI tract doing?",
      choices: [
        "Smooth digestion, feeling satisfied and nourished",
        "Violent acid reflux and burning heartburn right behind the breastbone",
        "Sharp abdominal cramping and bloating in the lower abdomen",
        "Nausea and sudden sour stomach with loss of energy",
      ],
    },
  },
  GEN_X_BOOMER: {
    1: {
      prompt: "Dawn breaks and it's time to start the day. How do the joints and motor feel as you get out of bed?",
      choices: [
        "Engine purrs right up, good stamina and ready for a full day",
        "Stiff and sluggish, takes 30 minutes of coffee to shake the fog",
        "Woke up clammy with chills and a heavy sweat",
        "Head spins for a second when standing up too fast",
      ],
    },
    2: {
      prompt: "You're carrying two heavy bags of groceries or gardening soil up the driveway. How's the breathing?",
      choices: [
        "Steady and solid, good working stamina",
        "Winded and huffing for air much sooner than you used to be",
        "Uncomfortable tight squeezing sensation across the chest",
        "Sudden sharp cramp or stiffness in legs and lower back",
      ],
    },
    3: {
      prompt: "Doing taxes, paperwork, or reading fine print in the evening. How are your head and eyes feeling?",
      choices: [
        "Clear as day, reading comfortably without strain",
        "Dull throbbing ache behind the eyes and across the brow",
        "Distorted vision, bright zig-zag lines or floaters in one eye",
        "Forgetful and hazy, taking longer to process details",
      ],
    },
    4: {
      prompt: "Working out in the yard on a warm afternoon. How is your thirst and throat feeling?",
      choices: [
        "Normal thirst, quenched easily with water or iced tea",
        "Constantly parched mouth no matter how much water you drink",
        "Raspy, hoarse voice and sore throat when speaking",
        "Sudden lightheaded spell when bending down to pick up tools",
      ],
    },
    5: {
      prompt: "Having a hearty home-cooked meal with rich gravy or spices. How does the stomach settle afterwards?",
      choices: [
        "Settles nicely with zero indigestion",
        "Bitter acid backing up into the throat and burning chest",
        "Sharp gut cramps and bloating in the stomach",
        "Queasy stomach and feeling unusually heavy or sluggish",
      ],
    },
  },
  CLASSIC_FANTASY: {
    1: {
      prompt: "You awaken in the realm's tavern after a night of rest. As your eyes open, how does your energy crystal feel?",
      choices: [
        "Fully charged crystal (Bursting with vigor and ready to march)",
        "Flickering dim (Heavy grogginess, feeling as tired as before sleeping)",
        "Drained & shivering (Woke up bathed in cold sweat with dry mouth)",
        "Sharp lightning flash in skull upon standing up quickly",
      ],
    },
    2: {
      prompt: "To meet the High Council, you must ascend 4 flights of grand stone stairs. How do your lungs and chest respond?",
      choices: [
        "Ascend with swift, steady breath like a mountain ranger",
        "Gasping for air halfway up, wheezing as if thin alpine air invaded",
        "A heavy iron weight presses tight across your chestplate",
        "Leg muscles burn with sudden severe cramps, forcing you to stop",
      ],
    },
    3: {
      prompt: "The Council gives you an ancient spellbook. After reading tiny magical runes for 30 minutes, what occurs?",
      choices: [
        "Vision remains crystal clear, absorbing ancient lore effortlessly",
        "Runes blur; a throbbing ache tightens like a vise around temples",
        "Flashing halos and zig-zag shimmering lights obscure your left eye",
        "Your mind feels wrapped in thick fog, struggling to retain a single word",
      ],
    },
    4: {
      prompt: "You traverse a parched canyon under scorching twin suns. How does your hydration status manifest?",
      choices: [
        "Waterskin is sufficient; endurance remains steady",
        "Unquenchable dry mouth; drinking endlessly but still desperately parched",
        "Airway feels parched and inflamed with painful burning upon swallowing",
        "Dizziness strikes; feeling unsteady on your feet in the blistering heat",
      ],
    },
    5: {
      prompt: "At the crossroads tavern, you feast on roasted spiced dragon-fowl. How does your belly react?",
      choices: [
        "Constitution absorbs the feast with great vitality and nourishment",
        "Dragon-fire rises up your esophagus, burning bitterly behind your ribs",
        "Sharp daggers twisting in lower abdomen accompanied by rumbling cramps",
        "Sudden wave of queasiness, unable to stomach another bite",
      ],
    },
  },
};

/**
 * Returns formatted question prompt and choice texts tailored to the chosen generation cohort
 */
export function getQuestionForCohort(baseQuestion: RPGQuestion, cohort: GenerationCohort): RPGQuestion {
  const overlay = GENERATION_QUESTION_OVERLAYS[cohort]?.[baseQuestion.id];
  if (!overlay) return baseQuestion;

  return {
    ...baseQuestion,
    narrativePrompt: overlay.prompt || baseQuestion.narrativePrompt,
    choices: baseQuestion.choices.map((c, idx) => ({
      ...c,
      text: overlay.choices[idx] || c.text,
    })),
  };
}
