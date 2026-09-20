"use client";

import React, { useState } from "react";
import type { DailyHabitsInput, LifestyleAnalysisResult } from "@/lib/medical/lifestyle-analyzer";
import { SymptomInferenceGraphView } from "@/components/medical/symptom-inference-graph";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import {
  Activity,
  Award,
  BatteryCharging,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Droplets,
  Flame,
  Heart,
  Moon,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Stethoscope,
  Trophy,
  Zap,
} from "lucide-react";

export function GamifiedHealthQuiz() {
  const [step, setStep] = useState<number>(1);
  const [xp, setXp] = useState<number>(50);

  // Form State
  const [sleepHours, setSleepHours] = useState<number>(6.5);
  const [sleepQuality, setSleepQuality] = useState<DailyHabitsInput["sleepQuality"]>("FAIR");
  const [waterLiters, setWaterLiters] = useState<number>(1.5);
  const [activityLevel, setActivityLevel] = useState<DailyHabitsInput["activityLevel"]>("SEDENTARY");
  const [screenHours, setScreenHours] = useState<number>(8);
  const [stressLevel, setStressLevel] = useState<number>(7);
  const [dietType, setDietType] = useState<DailyHabitsInput["dietType"]>("IRREGULAR");
  const [caffeineCups, setCaffeineCups] = useState<number>(2);
  const [extraSymptoms, setExtraSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState<string>("");

  // Result State
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<LifestyleAnalysisResult | null>(null);
  const [inspectDiseaseCode, setInspectDiseaseCode] = useState<string | null>(null);
  const [completedQuests, setCompletedQuests] = useState<Set<string>>(new Set());

  const totalSteps = 5;

  const nextStep = () => {
    setXp((prev) => prev + 25);
    setStep((s) => Math.min(totalSteps + 1, s + 1));
  };

  const prevStep = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const toggleSymptom = (sym: string) => {
    if (extraSymptoms.includes(sym)) {
      setExtraSymptoms(extraSymptoms.filter((s) => s !== sym));
    } else {
      setExtraSymptoms([...extraSymptoms, sym]);
    }
  };

  const addCustomSymptom = () => {
    if (customSymptom.trim() && !extraSymptoms.includes(customSymptom.trim())) {
      setExtraSymptoms([...extraSymptoms, customSymptom.trim()]);
      setCustomSymptom("");
    }
  };

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const payload: DailyHabitsInput = {
        sleepHours,
        sleepQuality,
        waterIntakeLiters: waterLiters,
        activityLevel,
        screenTimeHours: screenHours,
        stressLevel,
        dietType,
        caffeineCups,
        reportedSymptoms: extraSymptoms,
      };

      const res = await fetch("/api/medical/habit-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.ok) {
        setResult(data.data);
        setStep(6); // Move to results view
      }
    } catch (err) {
      console.error("Habit quiz error:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuest = (id: string, questXp: number) => {
    const updated = new Set(completedQuests);
    if (updated.has(id)) {
      updated.delete(id);
      setXp((prev) => prev - questXp);
    } else {
      updated.add(id);
      setXp((prev) => prev + questXp);
    }
    setCompletedQuests(updated);
  };

  const resetQuiz = () => {
    setStep(1);
    setResult(null);
    setCompletedQuests(new Set());
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Gamification Bar */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-md">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm text-ink">Health Vitality Quest</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                Level {Math.max(1, Math.floor(xp / 100))}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Interactive Daily Habit &amp; Symptom Knowledge Analysis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 justify-end">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {xp} Health XP
            </span>
            <span className="text-[10px] text-ink-muted">
              {step <= 5 ? `Step ${step} of ${totalSteps}` : "Analysis Complete"}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar for Quiz Steps */}
      {step <= 5 && (
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 via-primary to-emerald-500 h-full transition-all duration-300 rounded-full"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          ></div>
        </div>
      )}

      {/* STEP 1: Sleep & Night Recovery */}
      {step === 1 && (
        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Moon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">1. Sleep &amp; Night Recovery</h2>
              <p className="text-xs text-ink-muted">
                How many hours do you usually sleep, and how refreshed do you wake up?
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                <span>Average Sleep Duration:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {sleepHours} Hours / Night
                </span>
              </div>
              <input
                type="range"
                min="3"
                max="11"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-ink-muted mt-1">
                <span>3h (Severe deficit)</span>
                <span>7.5h (Optimal)</span>
                <span>11h (Extended)</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-2">
                Wake-up Freshness &amp; Sleep Quality:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { key: "EXCELLENT", label: "🌟 Energized & Fresh", sub: "Deep restful sleep" },
                  { key: "GOOD", label: "🌿 Good / Rested", sub: "Minor morning grogginess" },
                  { key: "FAIR", label: "🥱 Groggy / Lethargic", sub: "Takes a while to wake" },
                  { key: "POOR", label: "😫 Exhausted / Insomnia", sub: "Frequent night wakeups" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSleepQuality(opt.key as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      sleepQuality === opt.key
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20"
                        : "border-border hover:bg-slate-50 dark:hover:bg-slate-900"
                    }`}
                  >
                    <span className="font-bold text-xs text-ink block">{opt.label}</span>
                    <span className="text-[10px] text-ink-muted">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all"
            >
              Next: Hydration &amp; Nutrition <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Hydration & Nutrition */}
      {step === 2 && (
        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">2. Daily Hydration &amp; Diet Style</h2>
              <p className="text-xs text-ink-muted">
                Hydration regulates vascular tone, headache triggers, and cellular energy.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                <span>Daily Water Intake:</span>
                <span className="font-bold text-sky-600 dark:text-sky-400">
                  {waterLiters} Liters (~{Math.round(waterLiters * 4)} glasses)
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="4.5"
                step="0.25"
                value={waterLiters}
                onChange={(e) => setWaterLiters(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-ink-muted mt-1">
                <span>0.5L (Dehydrated)</span>
                <span>2.5L (Recommended)</span>
                <span>4.5L (High)</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-2">
                Predominant Eating Pattern:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { key: "BALANCED", label: "🥗 Balanced Whole Food", sub: "Fiber, proteins & greens" },
                  { key: "FAST_FOOD_HEAVY", label: "🍔 Fast / Fried Heavy", sub: "Processed / heavy fats" },
                  { key: "IRREGULAR", label: "⏰ Irregular / Skipped", sub: "Irregular meal windows" },
                  { key: "HIGH_SUGAR", label: "🍩 High Sugar / Sweets", sub: "Frequent sweet snacks" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDietType(opt.key as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      dietType === opt.key
                        ? "border-sky-500 bg-sky-50/70 dark:bg-sky-950/60 ring-2 ring-sky-500/20"
                        : "border-border hover:bg-slate-50 dark:hover:bg-slate-900"
                    }`}
                  >
                    <span className="font-bold text-xs text-ink block">{opt.label}</span>
                    <span className="text-[10px] text-ink-muted">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-border">
            <button
              onClick={prevStep}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all"
            >
              Next: Movement &amp; Screen <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Movement & Screen Ergonomics */}
      {step === 3 && (
        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">3. Physical Activity &amp; Screen Load</h2>
              <p className="text-xs text-ink-muted">
                Prolonged desk sitting is linked to neck/back pain and autonomic fatigue.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-ink block mb-2">
                Daily Physical Activity Level:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { key: "SEDENTARY", label: "🪑 Desk / Sedentary", sub: "< 3,000 steps/day" },
                  { key: "LIGHT", label: "🚶 Light Walking", sub: "3,000 - 6,000 steps" },
                  { key: "MODERATE", label: "🏃 Moderate Exercise", sub: "6,000 - 10,000 steps" },
                  { key: "ACTIVE", label: "🏋️ High Activity", sub: "Gym / sports regular" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setActivityLevel(opt.key as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      activityLevel === opt.key
                        ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/60 ring-2 ring-emerald-500/20"
                        : "border-border hover:bg-slate-50 dark:hover:bg-slate-900"
                    }`}
                  >
                    <span className="font-bold text-xs text-ink block">{opt.label}</span>
                    <span className="text-[10px] text-ink-muted">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                <span>Daily Screen Time (Work + Phone):</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {screenHours} Hours
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="16"
                value={screenHours}
                onChange={(e) => setScreenHours(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-ink-muted mt-1">
                <span>1h (Minimal)</span>
                <span>6h (Average)</span>
                <span>16h (Heavy digital strain)</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-border">
            <button
              onClick={prevStep}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all"
            >
              Next: Stress &amp; Energy <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Stress & Mental Load */}
      {step === 4 && (
        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">4. Mental Load, Stress &amp; Caffeine</h2>
              <p className="text-xs text-ink-muted">
                Chronic stress elevates resting heart rate, cortisol, and muscle tension.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                <span>Perceived Stress / Workload Pressure:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {stressLevel} / 10
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-ink-muted mt-1">
                <span>1 (Zen / Calm)</span>
                <span>5 (Moderate)</span>
                <span>10 (Overwhelmed / Burnout)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-ink mb-1">
                <span>Daily Coffee / Tea / Energy Drinks:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {caffeineCups} Cups
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="8"
                value={caffeineCups}
                onChange={(e) => setCaffeineCups(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-border">
            <button
              onClick={prevStep}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all"
            >
              Next: Physical Sensations <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Physical Sensations & Specific Symptoms */}
      {step === 5 && (
        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">5. Any Specific Physical Sensations?</h2>
              <p className="text-xs text-ink-muted">
                Select any active bodily symptoms you have noticed recently (optional):
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap gap-2">
              {[
                "Fever",
                "Cough",
                "Chest Pain",
                "Shortness of Breath",
                "Headache",
                "Fatigue",
                "Nausea",
                "Abdominal Pain",
                "Back Pain",
                "Joint Pain",
                "Dizziness",
                "Sore Throat",
              ].map((sym) => {
                const active = extraSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? "bg-rose-500 text-white border-rose-500 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-900 border-border text-ink hover:border-primary/40"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {sym}
                  </button>
                );
              })}
            </div>

            {/* Custom Symptom Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Or type other specific symptom (e.g. skin rash, tremors)..."
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSymptom();
                  }
                }}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-border rounded-xl text-ink"
              />
              <button
                type="button"
                onClick={addCustomSymptom}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-primary hover:text-white rounded-xl text-xs font-bold text-ink transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-border">
            <button
              onClick={prevStep}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
            >
              Back
            </button>
            <button
              onClick={runAnalysis}
              disabled={loading}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? "Analyzing Graph & Habits..." : "Generate Holistic Health Analysis"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: Full Results & Holistic Analysis */}
      {step === 6 && result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Hero Scorecard */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl border border-indigo-900/50 shadow-2xl text-white space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Health Vitality Assessment
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Vitality Score: {result.vitalityScore} / 100
                </h2>
                <p className="text-xs text-indigo-200">
                  {result.habitCorrelationSummary}
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-center bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15">
                <Trophy className="w-8 h-8 text-amber-400" />
                <div>
                  <span className="text-xs text-indigo-200 block">Reward Earned</span>
                  <span className="text-sm font-black text-amber-300">
                    +{result.earnedXp} Health XP
                  </span>
                </div>
              </div>
            </div>

            {/* Habit Domain Pillars */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-4 border-t border-white/10">
              {result.habitInsights.map((hi) => (
                <div
                  key={hi.domain}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1"
                >
                  <span className="text-[10px] text-indigo-200 uppercase font-semibold">
                    {hi.domain}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black">{hi.score}%</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        hi.status === "OPTIMAL"
                          ? "bg-emerald-400"
                          : hi.status === "ATTENTION_NEEDED"
                          ? "bg-amber-400"
                          : "bg-red-400"
                      }`}
                    ></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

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

          {/* Habit-Augmented Knowledge Graph */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-ink flex items-center gap-2">
                <span>🕸️</span> Habit ➔ Symptom ➔ Disease Reasoning Graph
              </h3>
              <span className="text-xs text-ink-muted">
                Interactive Graph Visualizer
              </span>
            </div>
            <SymptomInferenceGraphView
              graph={result.lifestyleReasoningGraph}
              onSelectNode={(node) => {
                if (node.type === "DISEASE" && node.meta?.code) {
                  setInspectDiseaseCode(node.meta.code);
                }
              }}
            />
          </div>

          {/* Inferred Disease Candidates from Graph */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-ink flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-primary" />
              Candidate Differentials Predicted from Knowledge Graph (
              {result.inferenceResult.candidates.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.inferenceResult.candidates.map((cand, idx) => (
                <div
                  key={cand.diseaseCode}
                  className="bg-card p-4 rounded-xl border border-border space-y-2 hover:border-primary/40 transition-colors shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-ink-muted">
                        Rank {idx + 1} • {cand.categoryName}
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
                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1 pt-1"
                  >
                    View Full Medical Record &amp; Vitals →
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Gamified Action Quests */}
          {result.personalizedQuests.length > 0 && (
            <div className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-ink flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Personalized Daily Vitality Quests
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.personalizedQuests.map((quest) => {
                  const done = completedQuests.has(quest.id);
                  return (
                    <div
                      key={quest.id}
                      onClick={() => toggleQuest(quest.id, quest.xp)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                        done
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/50 line-through opacity-80"
                          : "bg-slate-50 dark:bg-slate-900 border-border hover:border-amber-500/50"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              done ? "text-emerald-500" : "text-ink-muted"
                            }`}
                          />
                          <span className="text-xs font-bold text-ink">
                            {quest.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-ink-muted pl-6">
                          {quest.actionText}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 shrink-0">
                        +{quest.xp} XP
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-center pt-2">
            <button
              onClick={resetQuiz}
              className="px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-ink flex items-center gap-2 transition-colors shadow-sm"
            >
              <RotateCcw className="w-4 h-4" /> Retake Health Habit Quest
            </button>
          </div>
        </div>
      )}

      {/* Disease Detail Slide-over Drawer */}
      <DiseaseDetailDrawer
        diseaseCode={inspectDiseaseCode}
        onClose={() => setInspectDiseaseCode(null)}
      />
    </div>
  );
}
