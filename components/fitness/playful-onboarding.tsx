"use client";

import React, { useState } from "react";
import { Check, ChevronRight, Zap, Sparkles } from "lucide-react";

export interface FitnessProfileData {
  name: string;
  ageGroup: string;
  age: number;
  gender: string;
  bodyType: string;
  heightCm: number;
  heightUnit: "cm" | "ft";
  weightKg: number;
  targetWeightKg: number;
  weightUnit: "kg" | "lbs";
  primaryGoal: string;
  motivation: string[];
  fitnessLevel: string;
  activityLevel: string;
  targetedMuscles: string[];
  injuries: string[];
  equipment: string[];
  availableDays: number;
  selectedDays: string[];
  availableMinutes: number;
}

export function PlayfulFitnessOnboarding({
  initialProfile,
  onComplete,
  onClose,
}: {
  initialProfile?: Partial<FitnessProfileData>;
  onComplete: (data: FitnessProfileData) => void;
  onClose?: () => void;
}) {
  const [step, setStep] = useState(1);
  const totalSteps = 12;

  // Onboarding Form State matching reference videos
  const [name, setName] = useState(initialProfile?.name || "Ohm");
  const [primaryGoal, setPrimaryGoal] = useState("fat_loss");
  const [goals, setGoals] = useState<string[]>(["Burn fat", "Weight loss"]);
  const [motivations, setMotivations] = useState<string[]>(["Health and wellness", "Achievement and progress"]);
  const [level, setLevel] = useState("intermediate");
  const [activity, setActivity] = useState("moderate");
  const [heightCm, setHeightCm] = useState(175);
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [age, setAge] = useState(25);
  const [weightKg, setWeightKg] = useState(78);
  const [targetWeightKg, setTargetWeightKg] = useState(70);
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [gender, setGender] = useState("Male");
  const [bodyType, setBodyType] = useState("Mesomorph");
  const [targetedMuscles, setTargetedMuscles] = useState<string[]>(["Chest", "Back", "Abs"]);
  const [injuries, setInjuries] = useState<string[]>(["None of the above"]);
  const [equipment, setEquipment] = useState<string[]>(["Full gym", "Dumbbells", "Barbells"]);
  const [days, setDays] = useState(5);
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon", "Tue", "Thu", "Fri", "Sat"]);

  // Plan generation progress screen steps
  const [genStep, setGenStep] = useState(0);

  const toggleGoalPill = (g: string) => {
    setGoals((prev) => (prev.includes(g) ? prev.filter((i) => i !== g) : [...prev, g]));
  };

  const toggleMotivation = (m: string) => {
    setMotivations((prev) => (prev.includes(m) ? prev.filter((i) => i !== m) : [...prev, m]));
  };

  const toggleMuscle = (m: string) => {
    setTargetedMuscles((prev) => (prev.includes(m) ? prev.filter((i) => i !== m) : [...prev, m]));
  };

  const toggleInjury = (inj: string) => {
    setInjuries((prev) => (prev.includes(inj) ? prev.filter((i) => i !== inj) : [...prev, inj]));
  };

  const toggleEquipment = (eq: string) => {
    setEquipment((prev) => (prev.includes(eq) ? prev.filter((i) => i !== eq) : [...prev, eq]));
  };

  const toggleDay = (d: string) => {
    setSelectedDays((prev) => (prev.includes(d) ? prev.filter((i) => i !== d) : [...prev, d]));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      startPlanGeneration();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const startPlanGeneration = () => {
    setStep(13); // Generation screen
    const interval = setInterval(() => {
      setGenStep((prev) => {
        if (prev >= 4) {
          clearInterval(interval);
          setTimeout(finishOnboarding, 800);
          return 4;
        }
        return prev + 1;
      });
    }, 600);
  };

  const finishOnboarding = () => {
    onComplete({
      name,
      ageGroup: "24-29",
      age,
      gender,
      bodyType,
      heightCm,
      heightUnit,
      weightKg,
      targetWeightKg,
      weightUnit,
      primaryGoal,
      motivation: motivations,
      fitnessLevel: level,
      activityLevel: activity,
      targetedMuscles,
      injuries,
      equipment,
      availableDays: days,
      selectedDays,
      availableMinutes: 45,
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-[#13161c] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl text-white relative animate-fadeIn overflow-hidden">
      {/* Brand Header & Top Nav */}
      <div className="flex items-center justify-between mb-4">
        {step > 1 && step <= totalSteps ? (
          <button
            onClick={handleBack}
            className="text-xs font-bold text-white/60 hover:text-white flex items-center gap-1 transition-colors"
          >
            ← Back
          </button>
        ) : (
          <span className="text-[11px] font-black tracking-widest uppercase text-[#38bdf8]">
            FITNESS AI
          </span>
        )}

        <div className="text-center font-black tracking-wider text-xs uppercase text-white/40">
          LIFEIFY
        </div>

        {onClose ? (
          <button
            onClick={onClose}
            className="text-xs text-white/40 hover:text-white rounded-lg p-1 transition-colors"
          >
            ✕
          </button>
        ) : (
          <div className="w-6" />
        )}
      </div>

      {/* Segmented Top Progress Bar */}
      {step <= totalSteps && (
        <div className="grid grid-cols-12 gap-1 mb-6">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx + 1 === step
                  ? "bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]"
                  : idx + 1 < step
                  ? "bg-white/40"
                  : "bg-white/10"
              }`}
            />
          ))}
        </div>
      )}

      {/* AI Coach Bubble Header */}
      {step <= totalSteps && (
        <div className="bg-[#191d27] border border-white/10 p-3.5 rounded-2xl flex items-start gap-3 mb-6">
          <div className="w-8 h-8 rounded-full bg-[#38bdf8]/20 border border-[#38bdf8]/40 flex items-center justify-center text-[#38bdf8] text-xs font-bold shrink-0 mt-0.5">
            <Zap className="w-4 h-4" />
          </div>
          <p className="text-xs text-white/80 leading-relaxed font-medium">
            Hi! I'm your Fitness AI coach. I'll ask you a few quick questions to build your perfect workout plan.
          </p>
        </div>
      )}

      {/* STEP 1: GOALS */}
      {step === 1 && (
        <div className="space-y-5 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">What are you hoping to achieve?</h2>
            <p className="text-xs text-white/50 mt-1">Select all that apply.</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {[
              "Improve fitness", "Build muscle", "Burn fat", "Increase endurance",
              "Boost mental strength", "Weight loss", "Balance", "Flexibility",
              "Relieve stress", "Optimize workouts", "Agility", "Reduce back pain"
            ].map((pill) => {
              const active = goals.includes(pill);
              return (
                <button
                  key={pill}
                  onClick={() => toggleGoalPill(pill)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                    active
                      ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)]"
                      : "bg-[#191d27] border-white/10 text-white/80 hover:border-white/30"
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide mt-4"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 2: MOTIVATION */}
      {step === 2 && (
        <div className="space-y-5 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">What keeps you motivated to exercise?</h2>
            <p className="text-xs text-white/50 mt-1">We'll use this to tailor your daily reminders.</p>
          </div>

          <div className="space-y-2.5">
            {[
              { label: "Health and wellness", emoji: "🥦" },
              { label: "Weight management", emoji: "🍏" },
              { label: "Achievement and progress", emoji: "🏅" },
              { label: "Become sexually attractive", emoji: "🔥" },
              { label: "Stress relief", emoji: "🧘" },
              { label: "Social support", emoji: "🤝" }
            ].map((item) => {
              const active = motivations.includes(item.label);
              return (
                <button
                  key={item.label}
                  onClick={() => toggleMotivation(item.label)}
                  className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                    active
                      ? "bg-[#1d2432] border-[#38bdf8] text-white shadow-md ring-1 ring-[#38bdf8]"
                      : "bg-[#191d27] border-white/5 text-white/80 hover:border-white/20"
                  }`}
                >
                  <span className="text-xl">{item.emoji}</span>
                  <span className="text-xs font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 3: EXPERIENCE & ACTIVITY */}
      {step === 3 && (
        <div className="space-y-5 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">Fitness & Activity Level</h2>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Experience Level</p>
            <div className="grid grid-cols-3 gap-2">
              {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl.toLowerCase())}
                  className={`py-3 rounded-xl border text-xs font-bold transition-all ${
                    level === lvl.toLowerCase()
                      ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950"
                      : "bg-[#191d27] border-white/10 text-white/80"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Daily Activity</p>
            <div className="space-y-2">
              {[
                { id: "sedentary", label: "Sedentary (Desk job, minimal motion)" },
                { id: "moderate", label: "Moderate (Active 3-4 days/week)" },
                { id: "extra", label: "Very Active (Physical job or daily training)" }
              ].map((act) => (
                <button
                  key={act.id}
                  onClick={() => setActivity(act.id)}
                  className={`w-full p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                    activity === act.id
                      ? "bg-[#1d2432] border-[#38bdf8] text-white"
                      : "bg-[#191d27] border-white/5 text-white/70"
                  }`}
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 4: HEIGHT SLIDER */}
      {step === 4 && (
        <div className="space-y-6 text-center animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">How tall are you?</h2>
            <p className="text-xs text-white/50 mt-1">Used for BMI and caloric expenditure formula.</p>
          </div>

          {/* cm / ft toggle */}
          <div className="inline-flex bg-[#191d27] border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setHeightUnit("cm")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                heightUnit === "cm" ? "bg-[#38bdf8] text-slate-950" : "text-white/60"
              }`}
            >
              cm
            </button>
            <button
              onClick={() => setHeightUnit("ft")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                heightUnit === "ft" ? "bg-[#38bdf8] text-slate-950" : "text-white/60"
              }`}
            >
              ft
            </button>
          </div>

          {/* Number Display */}
          <div className="text-5xl font-black text-white tracking-tight font-mono">
            {heightUnit === "cm" ? `${heightCm} cm` : `5'9"`}
          </div>

          {/* Ruler Slider */}
          <input
            type="range"
            min={140}
            max={210}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="w-full accent-[#38bdf8] cursor-pointer"
          />

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide mt-4"
          >
            Confirm Height →
          </button>
        </div>
      )}

      {/* STEP 5: AGE SELECTOR */}
      {step === 5 && (
        <div className="space-y-6 text-center animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">How old are you?</h2>
          </div>

          <div className="text-6xl font-black text-white font-mono">{age}</div>

          <input
            type="range"
            min={16}
            max={80}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full accent-[#38bdf8] cursor-pointer"
          />

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Confirm Age →
          </button>
        </div>
      )}

      {/* STEP 6: WEIGHT & TARGET WEIGHT */}
      {step === 6 && (
        <div className="space-y-6 text-center animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">Current & Target Weight</h2>
          </div>

          {/* kg / lbs toggle */}
          <div className="inline-flex bg-[#191d27] border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setWeightUnit("kg")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                weightUnit === "kg" ? "bg-[#38bdf8] text-slate-950" : "text-white/60"
              }`}
            >
              kg
            </button>
            <button
              onClick={() => setWeightUnit("lbs")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                weightUnit === "lbs" ? "bg-[#38bdf8] text-slate-950" : "text-white/60"
              }`}
            >
              lb
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#191d27] border border-white/10 p-4 rounded-2xl">
              <span className="text-[10px] text-white/50 font-bold uppercase">Current Weight</span>
              <p className="text-3xl font-black text-white mt-1">{weightKg} {weightUnit}</p>
              <input
                type="range"
                min={40}
                max={150}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-[#38bdf8] mt-2"
              />
            </div>

            <div className="bg-[#191d27] border border-white/10 p-4 rounded-2xl">
              <span className="text-[10px] text-white/50 font-bold uppercase">Target Weight</span>
              <p className="text-3xl font-black text-[#38bdf8] mt-1">{targetWeightKg} {weightUnit}</p>
              <input
                type="range"
                min={40}
                max={150}
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                className="w-full accent-[#38bdf8] mt-2"
              />
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Confirm Weights →
          </button>
        </div>
      )}

      {/* STEP 7: GENDER & BODY TYPE */}
      {step === 7 && (
        <div className="space-y-5 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">Gender & Somatotype Body Type</h2>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {["Female", "Male", "Other"].map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                className={`py-3 rounded-xl border text-xs font-bold ${
                  gender === g ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950" : "bg-[#191d27] border-white/10 text-white/70"
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-xs text-white/60 font-bold uppercase">Somatotype</p>
            {[
              { name: "Ectomorph", desc: "Naturally lean, fast metabolism, hard gainer" },
              { name: "Mesomorph", desc: "Athletic structure, gains muscle easily" },
              { name: "Endomorph", desc: "Broader frame, stores fat easily, strong" }
            ].map((bt) => (
              <button
                key={bt.name}
                onClick={() => setBodyType(bt.name)}
                className={`w-full p-3 rounded-xl border text-left transition-all ${
                  bodyType === bt.name ? "bg-[#1d2432] border-[#38bdf8] text-white" : "bg-[#191d27] border-white/5 text-white/70"
                }`}
              >
                <p className="text-xs font-bold text-white">{bt.name}</p>
                <p className="text-[10px] text-white/50">{bt.desc}</p>
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 8: INTERACTIVE BODY FOCUS & SILHOUETTE */}
      {step === 8 && (
        <div className="space-y-4 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">Which areas do you want to focus on?</h2>
            <p className="text-xs text-white/50 mt-0.5">Select target muscle groups on the anatomical model.</p>
          </div>

          {/* Interactive Human Body Silhouette SVG Preview */}
          <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-4 flex justify-center items-center gap-6">
            <div className="text-center">
              <span className="text-[10px] font-bold text-white/40 block mb-1">FRONT</span>
              <svg width="70" height="140" viewBox="0 0 100 200" className="mx-auto">
                <circle cx="50" cy="20" r="14" fill="#334155" />
                <rect x="35" y="38" width="30" height="45" rx="6" fill={targetedMuscles.includes("Chest") || targetedMuscles.includes("Abs") ? "#38bdf8" : "#334155"} />
                <rect x="18" y="42" width="14" height="40" rx="4" fill={targetedMuscles.includes("Arms") || targetedMuscles.includes("Shoulders") ? "#38bdf8" : "#334155"} />
                <rect x="68" y="42" width="14" height="40" rx="4" fill={targetedMuscles.includes("Arms") || targetedMuscles.includes("Shoulders") ? "#38bdf8" : "#334155"} />
                <rect x="32" y="88" width="16" height="70" rx="6" fill={targetedMuscles.includes("Legs") ? "#38bdf8" : "#334155"} />
                <rect x="52" y="88" width="16" height="70" rx="6" fill={targetedMuscles.includes("Legs") ? "#38bdf8" : "#334155"} />
              </svg>
            </div>

            <div className="text-center">
              <span className="text-[10px] font-bold text-white/40 block mb-1">BACK</span>
              <svg width="70" height="140" viewBox="0 0 100 200" className="mx-auto">
                <circle cx="50" cy="20" r="14" fill="#334155" />
                <rect x="35" y="38" width="30" height="45" rx="6" fill={targetedMuscles.includes("Back") ? "#38bdf8" : "#334155"} />
                <rect x="18" y="42" width="14" height="40" rx="4" fill={targetedMuscles.includes("Arms") ? "#38bdf8" : "#334155"} />
                <rect x="68" y="42" width="14" height="40" rx="4" fill={targetedMuscles.includes("Arms") ? "#38bdf8" : "#334155"} />
                <rect x="32" y="88" width="16" height="70" rx="6" fill={targetedMuscles.includes("Glutes") || targetedMuscles.includes("Legs") ? "#38bdf8" : "#334155"} />
                <rect x="52" y="88" width="16" height="70" rx="6" fill={targetedMuscles.includes("Glutes") || targetedMuscles.includes("Legs") ? "#38bdf8" : "#334155"} />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {["Back", "Arms", "Shoulders", "Abs", "Chest", "Legs", "Glutes", "Full body"].map((m) => {
              const active = targetedMuscles.includes(m);
              return (
                <button
                  key={m}
                  onClick={() => toggleMuscle(m)}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                    active ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950 shadow-md" : "bg-[#191d27] border-white/10 text-white/70"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 9: INJURIES */}
      {step === 9 && (
        <div className="space-y-4 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">Any injuries or health issues?</h2>
            <p className="text-xs text-white/50">Our AI coach will eliminate exercises that aggravate these areas.</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              "Post-COVID recovery", "Can't do the jumps",
              "Back or hernia", "Arms and shoulders",
              "Hip joints", "Knee", "None of the above"
            ].map((inj) => {
              const active = injuries.includes(inj);
              return (
                <button
                  key={inj}
                  onClick={() => toggleInjury(inj)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                    active ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950" : "bg-[#191d27] border-white/10 text-white/70"
                  }`}
                >
                  {inj}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide mt-2"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 10: EQUIPMENT */}
      {step === 10 && (
        <div className="space-y-4 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">What equipment do you have access to?</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Full gym", emoji: "🏋️" },
              { name: "Barbells", emoji: "🏋️‍♂️" },
              { name: "Dumbbells", emoji: "💪" },
              { name: "Kettlebells", emoji: "🔔" },
              { name: "Machines", emoji: "⚙️" },
              { name: "None of the above", emoji: "🤸" }
            ].map((eq) => {
              const active = equipment.includes(eq.name);
              return (
                <button
                  key={eq.name}
                  onClick={() => toggleEquipment(eq.name)}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2 text-xs font-bold transition-all ${
                    active ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950" : "bg-[#191d27] border-white/10 text-white/70"
                  }`}
                >
                  <span className="text-lg">{eq.emoji}</span>
                  <span>{eq.name}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 11: FREQUENCY & DAYS */}
      {step === 11 && (
        <div className="space-y-5 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">How often would you like to work out?</h2>
          </div>

          <div className="bg-[#191d27] border border-white/10 p-4 rounded-2xl text-center">
            <span className="text-4xl font-black text-[#38bdf8] font-mono">{days}</span>
            <span className="text-xs text-white/60 block font-bold mt-1">days per week</span>
            <input
              type="range"
              min={1}
              max={7}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-[#38bdf8] mt-3"
            />
          </div>

          <div>
            <p className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Which days work best for you?</p>
            <div className="flex justify-between gap-1.5">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => {
                const active = selectedDays.includes(d);
                return (
                  <button
                    key={d}
                    onClick={() => toggleDay(d)}
                    className={`flex-1 py-3 rounded-xl border text-xs font-bold transition-all ${
                      active ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950" : "bg-[#191d27] border-white/10 text-white/60"
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-wide"
          >
            Continue →
          </button>
        </div>
      )}

      {/* STEP 12: NAME PROMPT */}
      {step === 12 && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">What should I call you?</h2>
            <p className="text-xs text-white/50 mt-1">Your AI Personal Fitness Coach is ready.</p>
          </div>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type your answer..."
            className="w-full bg-[#191d27] border border-white/20 rounded-2xl p-4 text-white font-bold placeholder-white/30 focus:border-[#38bdf8] outline-none"
          />

          <button
            onClick={handleNext}
            className="w-full bg-[#38bdf8] text-slate-950 py-4 rounded-xl font-black text-sm tracking-wide shadow-lg"
          >
            Start my plan →
          </button>
        </div>
      )}

      {/* STEP 13: GENERATION LOADING SCREEN (Matching Reference Video) */}
      {step === 13 && (
        <div className="space-y-6 py-6 text-left animate-fadeIn">
          <div>
            <h2 className="text-xl font-black text-white">We're Creating Your Plan For {primaryGoal.toUpperCase()}</h2>
            <p className="text-xs text-white/50 mt-1">Custom periodization matrix generated by FitnessAI.</p>
          </div>

          <div className="space-y-3">
            {[
              "Analyzing Your Goals",
              "Calculating Dietary Needs",
              "Creating a Schedule",
              "Selecting Exercises",
              "Finalizing Plan"
            ].map((label, idx) => {
              const isDone = idx < genStep;
              const isCurrent = idx === genStep;

              return (
                <div
                  key={label}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                    isDone
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                      : isCurrent
                      ? "bg-[#38bdf8]/10 border-[#38bdf8] text-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.2)]"
                      : "bg-[#191d27] border-white/5 text-white/30"
                  }`}
                >
                  <span className="text-xs font-bold">{label}</span>
                  {isDone ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <div className="w-4 h-4 rounded-full border-2 border-[#38bdf8] border-t-transparent animate-spin" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
