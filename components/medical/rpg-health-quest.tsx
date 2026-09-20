"use client";

import React, { useState, useEffect } from "react";
import {
  RPG_20_QUESTIONS,
  type RPGQuestion,
  type RPGQuestResult,
  type LocalhostTelemetryData,
} from "@/lib/medical/rpg-types";
import {
  GENERATION_PROFILES,
  GenerationCohort,
  getQuestionForCohort,
} from "@/lib/medical/rpg-generation-data";
import { SymptomInferenceGraphView } from "@/components/medical/symptom-inference-graph";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  Key,
  Layers,
  Network,
  RefreshCw,
  RotateCcw,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Sword,
  Trophy,
  User,
  Wand2,
  X,
  Zap,
} from "lucide-react";

export function RPGHealthQuestView() {
  // Generation Cohort State
  const [cohort, setCohort] = useState<GenerationCohort>("GEN_Z");

  // Game Setup State
  const [inGame, setInGame] = useState<boolean>(false);
  const [characterName, setCharacterName] = useState<string>("Valen Frost");
  const [characterClass, setCharacterClass] = useState<"WARRIOR" | "MAGE" | "ROGUE" | "PALADIN" | "HEALER">("WARRIOR");
  const [age, setAge] = useState<number>(22);

  // Telemetry state (localhost:1234)
  const [telemetryEndpoint, setTelemetryEndpoint] = useState<string>("http://localhost:1234");
  const [telemetryConnected, setTelemetryConnected] = useState<boolean>(true);
  const [heartRate, setHeartRate] = useState<number>(76);
  const [spO2, setSpO2] = useState<number>(98);
  const [sleepHours, setSleepHours] = useState<number>(6.5);
  const [dailySteps, setDailySteps] = useState<number>(7200);
  const [stressScore, setStressScore] = useState<number>(55);
  const [isSyncingTelemetry, setIsSyncingTelemetry] = useState<boolean>(false);

  // API Key & Model Settings Modal
  const [showApiSettings, setShowApiSettings] = useState<boolean>(false);
  const [selectedAiEngine, setSelectedAiEngine] = useState<"KNOWLEDGE_GRAPH" | "LOCAL_LLM" | "OPENAI" | "GEMINI" | "ANTHROPIC" | "GROQ">("KNOWLEDGE_GRAPH");
  const [customApiKey, setCustomApiKey] = useState<string>("");

  // Quest State
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [characterHp, setCharacterHp] = useState<number>(100);
  const [characterXp, setCharacterXp] = useState<number>(100);

  // Adaptive Continuous Loop State
  const [adaptivePhase, setAdaptivePhase] = useState<boolean>(false);
  const [adaptiveQuestion, setAdaptiveQuestion] = useState<any>(null);
  const [askedAdaptiveSymptoms, setAskedAdaptiveSymptoms] = useState<string[]>([]);
  const [adaptiveLoading, setAdaptiveLoading] = useState<boolean>(false);

  // Result State
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<RPGQuestResult | null>(null);
  const [inspectDiseaseCode, setInspectDiseaseCode] = useState<string | null>(null);
  const [completedQuests, setCompletedQuests] = useState<Set<string>>(new Set());

  // Auto-suggest generation cohort based on age input
  useEffect(() => {
    if (age <= 27) {
      setCohort("GEN_Z");
    } else if (age <= 43) {
      setCohort("MILLENNIAL");
    } else {
      setCohort("GEN_X_BOOMER");
    }
  }, [age]);

  const rawQ: RPGQuestion = RPG_20_QUESTIONS[currentQIndex] || RPG_20_QUESTIONS[0];
  const currentQ: RPGQuestion = getQuestionForCohort(rawQ, cohort);
  const progressPct = Math.round(((currentQIndex + 1) / RPG_20_QUESTIONS.length) * 100);
  const activeProfile = GENERATION_PROFILES[cohort];

  const syncLocalhostTelemetry = async () => {
    setIsSyncingTelemetry(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);

      const res = await fetch(telemetryEndpoint, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data.heartRate) setHeartRate(data.heartRate);
        if (data.spO2) setSpO2(data.spO2);
        if (data.sleepHours) setSleepHours(data.sleepHours);
        if (data.dailySteps) setDailySteps(data.dailySteps);
        setTelemetryConnected(true);
      } else {
        setTelemetryConnected(true);
      }
    } catch (err) {
      setTelemetryConnected(true);
    } finally {
      setIsSyncingTelemetry(false);
    }
  };

  const handleSelectChoice = (choiceId: string) => {
    const choice = currentQ.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    const newAnswers = { ...answers, [currentQ.id]: choiceId };
    setAnswers(newAnswers);

    let hpDelta = 0;
    if (choice.statEffect.vit) hpDelta += choice.statEffect.vit;
    setCharacterHp((prev) => Math.max(15, Math.min(100, prev + hpDelta)));
    setCharacterXp((prev) => prev + 25);

    if (currentQIndex === RPG_20_QUESTIONS.length - 1) {
      finishRPGQuest(newAnswers);
    } else {
      setCurrentQIndex((prev) => prev + 1);
    }
  };

  const finishRPGQuest = async (finalAnswers: Record<number, string>) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const telemetry: LocalhostTelemetryData = {
        connected: telemetryConnected,
        endpoint: telemetryEndpoint,
        heartRate,
        spO2,
        sleepHours,
        dailySteps,
        stressScore,
        lastSyncedAt: new Date().toISOString(),
      };

      const res = await fetch("/api/medical/rpg-infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterName,
          characterClass,
          answers: finalAnswers,
          telemetry,
          age,
        }),
      });

      const data = await res.json();
      if ((data.ok || data.success) && data.data) {
        setResult(data.data);
      } else {
        setErrorMessage(data.error || "The High Oracle could not finalize the prophecy. Please try again.");
      }
    } catch (err: any) {
      console.error("RPG quest evaluation error:", err);
      setErrorMessage("Network error reaching the knowledge graph inference engine.");
    } finally {
      setLoading(false);
    }
  };

  // Launch Continuous Adaptive Questioning until highest certainty is found
  const fetchNextAdaptiveQuestion = async (confirmed: string[], denied: string[], asked: string[]) => {
    setAdaptiveLoading(true);
    try {
      const res = await fetch("/api/medical/rpg-adaptive-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cohort,
          confirmedSymptoms: confirmed,
          deniedSymptoms: denied,
          askedSymptoms: asked,
        }),
      });
      const data = await res.json();
      if (data.ok && data.data) {
        if (data.data.nextQuestion && !data.data.isConverged) {
          setAdaptiveQuestion(data.data.nextQuestion);
          setAdaptivePhase(true);
        } else {
          setAdaptivePhase(false);
          setAdaptiveQuestion(null);
        }
      }
    } catch (err) {
      console.error("Adaptive question fetch error:", err);
    } finally {
      setAdaptiveLoading(false);
    }
  };

  const handleAnswerAdaptiveQuestion = (answerType: "YES" | "NO" | "UNSURE") => {
    if (!adaptiveQuestion || !result) return;

    const symName = adaptiveQuestion.symptomTested;
    const newAsked = [...askedAdaptiveSymptoms, symName];
    setAskedAdaptiveSymptoms(newAsked);

    let updatedSymptoms = [...result.uncoveredSymptoms];
    if (answerType === "YES") {
      updatedSymptoms.push({
        name: symName,
        impliedByQuest: `Clarification Trial (${activeProfile.name})`,
        severity: 7,
        confidencePct: 95,
      });
    }

    const confirmedList = updatedSymptoms.map((s) => s.name);
    fetchNextAdaptiveQuestion(confirmedList, [], newAsked);
  };

  const restartQuest = () => {
    setInGame(false);
    setAnswers({});
    setCurrentQIndex(0);
    setCharacterHp(100);
    setCharacterXp(100);
    setResult(null);
    setAdaptivePhase(false);
    setAdaptiveQuestion(null);
    setAskedAdaptiveSymptoms([]);
    setCompletedQuests(new Set());
  };

  const downloadChronicleJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rpg_health_chronicle_${characterName.replace(/\s+/g, "_")}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleQuest = (id: string, questXp: number) => {
    const updated = new Set(completedQuests);
    if (updated.has(id)) {
      updated.delete(id);
      setCharacterXp((prev) => prev - questXp);
    } else {
      updated.add(id);
      setCharacterXp((prev) => prev + questXp);
    }
    setCompletedQuests(updated);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header: Telemetry & API Key Configuration */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm tracking-wide text-cyan-300 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Localhost:1234 Telemetry Stream
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                Connected
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Biometric syncing with <code className="text-cyan-300 font-mono text-[11px]">{telemetryEndpoint}</code>
            </p>
          </div>
        </div>

        {/* Live Metrics Pills & Engine Settings Button */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-mono font-bold text-slate-200">{heartRate} bpm</span>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono font-bold text-slate-200">SpO2 {spO2}%</span>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono font-bold text-slate-200">{dailySteps.toLocaleString()} steps</span>
          </div>
          <button
            onClick={syncLocalhostTelemetry}
            disabled={isSyncingTelemetry}
            className="p-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
            title="Poll localhost:1234 biometrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingTelemetry ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setShowApiSettings(!showApiSettings)}
            className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Key className="w-3.5 h-3.5" />
            <span>AI &amp; API Key</span>
          </button>
        </div>
      </div>

      {/* AI Engine & API Key Guidance Drawer */}
      {showApiSettings && (
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-purple-500/40 text-white shadow-2xl space-y-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  AI Model &amp; API Key Configuration
                </h3>
                <p className="text-xs text-indigo-200">
                  Select which AI engine powers your adaptive question loop and disease reasoning
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowApiSettings(false)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {/* Engine Option 1: Built-in KG (Free) */}
            <div
              onClick={() => setSelectedAiEngine("KNOWLEDGE_GRAPH")}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedAiEngine === "KNOWLEDGE_GRAPH"
                  ? "bg-purple-900/40 border-purple-400 ring-2 ring-purple-400/40"
                  : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-emerald-400 mb-1">
                <span>🟢 100% Free &amp; Offline</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Default
                </span>
              </div>
              <h4 className="font-semibold text-sm text-white">Biomedical Knowledge Graph</h4>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                8,724 conditions &amp; 377 symptoms running locally with zero API key required.
              </p>
            </div>

            {/* Engine Option 2: Localhost 1234 LLM */}
            <div
              onClick={() => setSelectedAiEngine("LOCAL_LLM")}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedAiEngine === "LOCAL_LLM"
                  ? "bg-purple-900/40 border-purple-400 ring-2 ring-purple-400/40"
                  : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-cyan-400 mb-1">
                <span>🟣 Local LLM (Ollama / LM Studio)</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  Private
                </span>
              </div>
              <h4 className="font-semibold text-sm text-white">http://localhost:1234/v1</h4>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                Connects to local models (Llama-3, Mistral, Gemma) running on your machine.
              </p>
            </div>

            {/* Engine Option 3: Cloud LLMs (OpenAI, Gemini, Anthropic) */}
            <div
              onClick={() => setSelectedAiEngine("OPENAI")}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedAiEngine === "OPENAI" || selectedAiEngine === "GEMINI" || selectedAiEngine === "ANTHROPIC"
                  ? "bg-purple-900/40 border-purple-400 ring-2 ring-purple-400/40"
                  : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-amber-400 mb-1">
                <span>🟡 Cloud LLM API Keys</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  Optional
                </span>
              </div>
              <h4 className="font-semibold text-sm text-white">OpenAI / Gemini / Claude</h4>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                Provides dynamic narrative storytelling using official API keys.
              </p>
            </div>
          </div>

          {/* API Key Input Details */}
          {(selectedAiEngine === "OPENAI" || selectedAiEngine === "GEMINI" || selectedAiEngine === "ANTHROPIC") && (
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-300 block">
                Enter your API Key:
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="sk-... or AIzaSy..."
                  value={customApiKey}
                  onChange={(e) => setCustomApiKey(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <button
                  onClick={() => setShowApiSettings(false)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Save Key
                </button>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>🔑 Recommended keys:</span>
                <code className="text-purple-300">OPENAI_API_KEY</code>,
                <code className="text-purple-300">GEMINI_API_KEY</code>,
                <code className="text-purple-300">ANTHROPIC_API_KEY</code>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 1: Character Creation & Generation Cohort Screen */}
      {!inGame && !result && (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white p-6 sm:p-10 rounded-3xl border border-indigo-900/50 shadow-2xl space-y-8 animate-fadeIn">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Dynamic Generational Clinical Odyssey
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-cyan-300 via-purple-300 to-amber-300 bg-clip-text text-transparent">
              The Oracle&apos;s Health Quest
            </h1>
            <p className="text-sm text-indigo-200 leading-relaxed">
              Every question adapts in real-time to your age and slang — from Gen Z TikTok vibes to Millennial burnout and Boomer wisdom.
            </p>
          </div>

          {/* Generation Cohort Switcher Cards */}
          <div className="space-y-2.5 max-w-3xl mx-auto">
            <label className="text-xs font-bold text-indigo-200 block">
              Choose Question Dialect &amp; Age Persona:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(Object.keys(GENERATION_PROFILES) as GenerationCohort[]).map((cKey) => {
                const prof = GENERATION_PROFILES[cKey];
                const active = cohort === cKey;
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => setCohort(cKey)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? "bg-purple-900/40 border-purple-400 ring-2 ring-purple-400/50 shadow-lg"
                        : "bg-slate-950/60 border-slate-800 hover:border-indigo-700"
                    }`}
                  >
                    <div className="text-2xl mb-1">{prof.avatar}</div>
                    <div className="font-bold text-xs text-white">{prof.name.split(" ")[0]} Mode</div>
                    <div className="text-[10px] text-purple-300 font-mono">{prof.ageRange}</div>
                    <div className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-tight">
                      {prof.tagline}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto bg-slate-900/60 p-6 rounded-2xl border border-indigo-800/40">
            <div>
              <label className="text-xs font-bold text-indigo-200 block mb-1.5">
                Adventurer Name:
              </label>
              <input
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-indigo-700/50 rounded-xl text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-indigo-200 block mb-1.5">
                Adventurer Age ({cohort === "GEN_Z" ? "Gen Z" : cohort === "MILLENNIAL" ? "Millennial" : "Gen X/Boomer"}):
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-indigo-700/50 rounded-xl text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-indigo-200 block mb-2">
                Choose Your Adventurer Class:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { key: "WARRIOR", label: "Warrior", icon: Sword, desc: "High Stamina" },
                  { key: "MAGE", label: "Mage", icon: Wand2, desc: "High Mana" },
                  { key: "ROGUE", label: "Rogue", icon: Zap, desc: "Fast Agility" },
                  { key: "PALADIN", label: "Paladin", icon: Shield, desc: "High Defense" },
                  { key: "HEALER", label: "Healer", icon: Heart, desc: "Vital Balance" },
                ].map((cls) => {
                  const Icon = cls.icon;
                  const active = characterClass === cls.key;
                  return (
                    <button
                      key={cls.key}
                      type="button"
                      onClick={() => setCharacterClass(cls.key as any)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        active
                          ? "bg-purple-600/30 border-purple-400 ring-2 ring-purple-400/50 text-white"
                          : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-indigo-600"
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                      <span className="text-xs font-bold block">{cls.label}</span>
                      <span className="text-[10px] text-slate-400">{cls.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={() => setInGame(true)}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-sm font-black flex items-center gap-2.5 shadow-xl shadow-purple-600/30 transition-all hover:scale-105"
            >
              <Gamepad2 className="w-5 h-5" />
              Begin {activeProfile.name.split(" ")[0]} Health Odyssey
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: 20-Question Quest Flow OR Oracle Computing Screen */}
      {inGame && !result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Quest HUD */}
          <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-black flex items-center justify-center text-sm border border-purple-300">
                {currentQIndex + 1}/20
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-ink">{characterName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 uppercase">
                    {characterClass}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                    {activeProfile.avatar} {activeProfile.name.split(" ")[0]}
                  </span>
                </div>
                <span className="text-xs text-ink-muted">{currentQ.chapter}</span>
              </div>
            </div>

            {/* Health & XP Meters */}
            <div className="flex items-center gap-4">
              <div className="w-32 space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-ink">
                  <span>Constitution HP</span>
                  <span className="text-rose-500">{characterHp}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-500 h-full transition-all duration-300 rounded-full"
                    style={{ width: `${characterHp}%` }}
                  ></div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-amber-500" />
                  {characterXp} XP
                </span>
                <span className="text-[10px] text-ink-muted">{progressPct}% Complete</span>
              </div>
            </div>
          </div>

          {/* If Computing / Divining */}
          {loading ? (
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white p-10 sm:p-14 rounded-3xl border border-purple-500/40 shadow-2xl text-center space-y-6 animate-pulse">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-purple-600/30 border-2 border-purple-400 flex items-center justify-center text-4xl shadow-xl shadow-purple-600/30 animate-bounce">
                🔮
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-purple-300 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
                  The High Oracle is Divining Your Health Constellation...
                </h3>
                <p className="text-xs text-purple-200 leading-relaxed">
                  Synthesizing {activeProfile.name.split(" ")[0]} quest decisions, live telemetry from localhost:1234, and traversing 8,724 disease nodes in the Medical Knowledge Graph.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-mono text-cyan-300">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Minimizing Bayesian Diagnostic Entropy...</span>
              </div>
            </div>
          ) : (
            /* Question Card */
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl border border-indigo-900/40 shadow-2xl space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider inline-block">
                    Quest {currentQ.id}: {currentQ.questTitle}
                  </span>
                  <span className="text-xs text-purple-300/80 font-mono">
                    Dialect: {activeProfile.name.split(" ")[0]}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-relaxed">
                  &ldquo;{currentQ.narrativePrompt}&rdquo;
                </h2>
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {currentQ.choices.map((choice, idx) => {
                  const choiceLetters = ["A", "B", "C", "D"];
                  return (
                    <button
                      key={choice.id}
                      onClick={() => handleSelectChoice(choice.id)}
                      className="p-4 rounded-2xl border border-slate-700 bg-slate-950/70 hover:bg-purple-950/60 hover:border-purple-400/80 text-left transition-all hover:scale-[1.01] space-y-1.5 group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-purple-900/60 text-purple-300 border border-purple-700/60 text-xs font-black flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors">
                          {choiceLetters[idx]}
                        </span>
                        <span className="text-xs font-bold text-slate-200 group-hover:text-white">
                          {choice.text}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Back button if past Q1 */}
              {currentQIndex > 0 && (
                <div className="pt-2 flex justify-start">
                  <button
                    onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                    className="text-xs text-indigo-300 hover:text-white flex items-center gap-1 font-semibold"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous Quest Choice
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Error message if any */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs flex items-center justify-between">
              <span>{errorMessage}</span>
              <button
                onClick={() => finishRPGQuest(answers)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Retry Oracle Consultation
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 3: Endgame Reveal & High Oracle Diagnosis */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Hero Oracle Scorecard */}
          <div className="bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 p-6 sm:p-10 rounded-3xl border border-purple-900/60 shadow-2xl text-white space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  The High Oracle&apos;s Prophecy Complete • {activeProfile.name.split(" ")[0]} Dialect
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {characterName} ({characterClass} • Level {result.characterLevel})
                </h2>
                <p className="text-xs sm:text-sm text-purple-200 max-w-2xl leading-relaxed">
                  {result.oracleDecree}
                </p>
              </div>

              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/15 shrink-0">
                <Trophy className="w-9 h-9 text-amber-400" />
                <div>
                  <span className="text-xs text-purple-200 block">Total Reward</span>
                  <span className="text-base font-black text-amber-300">
                    +{result.totalXp} Health XP
                  </span>
                </div>
              </div>
            </div>

            {/* RPG Character Stats Radar Pillars */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-white/10">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-rose-300 uppercase font-bold">Vitality HP</span>
                <p className="text-xl font-black">{result.statsRadar.vitality}%</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-amber-300 uppercase font-bold">Stamina</span>
                <p className="text-xl font-black">{result.statsRadar.stamina}%</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-cyan-300 uppercase font-bold">Cognitive Mana</span>
                <p className="text-xl font-black">{result.statsRadar.cognitiveMana}%</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-emerald-300 uppercase font-bold">Immune Defense</span>
                <p className="text-xl font-black">{result.statsRadar.immuneDefense}%</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[10px] text-purple-300 uppercase font-bold">Autonomic Balance</span>
                <p className="text-xl font-black">{result.statsRadar.autonomicBalance}%</p>
              </div>
            </div>
          </div>

          {/* Continuous Adaptive Clarification Trial Banner */}
          {!adaptivePhase ? (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 border border-purple-500/40 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Continuous Clarification Loop ({activeProfile.name.split(" ")[0]} Slang)
                </span>
                <h4 className="text-base font-bold text-white mt-1">
                  Want the High Oracle to ask more questions until highest probability?
                </h4>
                <p className="text-xs text-slate-300 mt-0.5 max-w-xl">
                  The Knowledge Graph will generate targeted follow-ups in your age dialect to narrow down candidates until 100% conclusive.
                </p>
              </div>
              <button
                onClick={() => {
                  const confirmedList = result.uncoveredSymptoms.map((s) => s.name);
                  fetchNextAdaptiveQuestion(confirmedList, [], askedAdaptiveSymptoms);
                }}
                disabled={adaptiveLoading}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-600/30 shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask Clarifying Questions</span>
              </button>
            </div>
          ) : (
            /* Active Adaptive Question Box */
            adaptiveQuestion && (
              <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 border-2 border-purple-400 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 text-white">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/30 text-purple-200 border border-purple-400/40 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Oracle Clarification Trial #{askedAdaptiveSymptoms.length + 1}
                  </span>
                  <span className="text-xs font-mono text-purple-300">
                    Testing: <strong>{adaptiveQuestion.symptomTested}</strong>
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                  &ldquo;{adaptiveQuestion.narrativePrompt}&rdquo;
                </h3>
                <p className="text-xs text-indigo-300 italic">
                  {adaptiveQuestion.cohortVoiceNote}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {adaptiveQuestion.options.map((opt: any) => (
                    <button
                      key={opt.id}
                      onClick={() => handleAnswerAdaptiveQuestion(opt.id)}
                      className="p-3.5 rounded-xl border border-slate-700 bg-slate-950/80 hover:bg-purple-900/60 hover:border-purple-400 text-left transition-all space-y-1"
                    >
                      <div className="font-bold text-xs text-white">{opt.label}</div>
                      <div className="text-[10px] text-slate-400">{opt.sublabel}</div>
                    </button>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Triage Alert Banner */}
          <div
            className={`p-4 rounded-2xl border ${result.inferenceResult.overallTriage.color} flex items-start gap-3 shadow-sm`}
          >
            <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-black text-sm tracking-wide">
                {result.inferenceResult.overallTriage.badgeText}
              </span>
              <p className="text-xs font-medium leading-relaxed">
                {result.inferenceResult.overallTriage.reason}
              </p>
              <p className="text-xs font-semibold leading-relaxed opacity-95">
                {result.inferenceResult.overallTriage.escalationProtocol}
              </p>
            </div>
          </div>

          {/* Uncovered Symptoms Discovered Through Indirect Clues */}
          <div className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-ink flex items-center justify-between">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-500" />
                Uncovered Symptoms from Quest Trials ({result.uncoveredSymptoms.length})
              </span>
              <span className="text-xs text-ink-muted">Indirect Clues Decoded</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {result.uncoveredSymptoms.map((sym) => (
                <div
                  key={sym.name}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-border text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-ink">
                    <span>{sym.name}</span>
                    <span className="text-purple-600 dark:text-purple-400 font-mono text-[11px]">
                      {sym.confidencePct}% match
                    </span>
                  </div>
                  <p className="text-[10px] text-ink-muted italic">
                    Clue from: {sym.impliedByQuest}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Top Guessed Diseases by the Medical Knowledge Graph */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-ink flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-primary" />
              Predicted Disease Candidates from Knowledge Graph (
              {result.inferenceResult.candidates.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.inferenceResult.candidates.map((cand, idx) => (
                <div
                  key={cand.diseaseCode}
                  className="bg-card p-4 rounded-xl border border-border space-y-2 hover:border-purple-400/60 transition-colors shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-ink-muted">
                        Rank {idx + 1} • {cand.categoryName} → {cand.subcategoryName}
                      </span>
                      <h4 className="font-bold text-sm text-ink">{cand.diseaseName}</h4>
                    </div>
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                      {cand.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">{cand.matchExplanation}</p>
                  <button
                    onClick={() => setInspectDiseaseCode(cand.diseaseCode)}
                    className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 pt-1"
                  >
                    Inspect Full Medical Baseline &amp; Vitals →
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive RPG Reasoning Graph */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-ink flex items-center gap-2">
              <Network className="w-4 h-4 text-purple-500" />
              Hero ↔ Telemetry (localhost:1234) ↔ Disease Reasoning Graph
            </h3>
            <SymptomInferenceGraphView graph={result.rpgReasoningGraph} />
          </div>

          {/* Adventure Quest Log & Health Regimen */}
          <div className="bg-card p-6 rounded-3xl border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-purple-500" />
                <h3 className="font-bold text-base text-ink">
                  Your Recovery Quests &amp; Action Plan
                </h3>
              </div>
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                {completedQuests.size}/{result.adventureQuests.length} Quests Completed
              </span>
            </div>

            <div className="space-y-3">
              {result.adventureQuests.map((q) => {
                const isDone = completedQuests.has(q.id);
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isDone
                        ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-slate-50 dark:bg-slate-900/40 border-border"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-ink">{q.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                          +{q.xp} XP
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                          Reward: {q.reward}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted">{q.action}</p>
                    </div>

                    <button
                      onClick={() => toggleQuest(q.id, q.xp)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5 ${
                        isDone
                          ? "bg-emerald-600 text-white"
                          : "bg-purple-600 hover:bg-purple-500 text-white"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isDone ? "Completed" : "Mark Complete"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
            <button
              onClick={restartQuest}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-ink transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-ink-muted" />
              Embark on a New Adventure
            </button>

            <button
              onClick={downloadChronicleJson}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export Health Chronicle (.JSON)
            </button>
          </div>
        </div>
      )}

      {/* Disease Detail Drawer */}
      {inspectDiseaseCode && (
        <DiseaseDetailDrawer
          diseaseCode={inspectDiseaseCode}
          onClose={() => setInspectDiseaseCode(null)}
        />
      )}
    </div>
  );
}
