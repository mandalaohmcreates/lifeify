"use client";

import React, { useState } from "react";
import { Check, ChevronRight, Sparkles, ArrowLeft } from "lucide-react";

export interface NutritionProfileData {
  goalWeightFeel: string;
  secondaryObjectives: string[];
  gender: string;
  birthYear: number;
  birthMonth: string;
  birthDay: number;
  heightCm: number;
  heightUnit: "cm" | "ft";
  weightKg: number;
  targetWeightKg: number;
  weightUnit: "kg" | "lbs";
  beyondScaleObjectives: string[];
  eatingChallenges: string[];
  typicalDayActivity: string;
  speedOfChangeKgPerWeek: number;
}

export function NutritionOnboardingModal({
  onComplete,
  onClose,
}: {
  onComplete: (data: NutritionProfileData) => void;
  onClose?: () => void;
}) {
  const [step, setStep] = useState(0); // 0 = Welcome Landing Page
  const totalSteps = 11;

  // Form State matching Video 1
  const [weightFeel, setWeightFeel] = useState("I want to lose weight");
  const [secondaryObj, setSecondaryObj] = useState<string[]>(["More daily energy", "Better fitting clothes"]);
  const [gender, setGender] = useState("Male");
  const [birthDay, setBirthDay] = useState(19);
  const [birthMonth, setBirthMonth] = useState("Sep");
  const [birthYear, setBirthYear] = useState(2000);
  const [heightCm, setHeightCm] = useState(177);
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [weightKg, setWeightKg] = useState(112);
  const [targetWeightKg, setTargetWeightKg] = useState(90);
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [beyondScale, setBeyondScale] = useState<string[]>(["Healthy, confident aging", "Increase energy levels"]);
  const [eatingChallenges, setEatingChallenges] = useState<string[]>(["Planning what to eat", "Finding recipe ideas"]);
  const [typicalDay, setTypicalDay] = useState("My days are mostly sitting");
  const [speedOfChange, setSpeedOfChange] = useState(0.5);

  // Calculation percentage counter
  const [calcProgress, setCalcProgress] = useState(10);

  const toggleSecondaryObj = (obj: string) => {
    setSecondaryObj((prev) => (prev.includes(obj) ? prev.filter((i) => i !== obj) : [...prev, obj]));
  };

  const toggleBeyondScale = (b: string) => {
    setBeyondScale((prev) => (prev.includes(b) ? prev.filter((i) => i !== b) : [...prev, b]));
  };

  const toggleChallenge = (c: string) => {
    setEatingChallenges((prev) => (prev.includes(c) ? prev.filter((i) => i !== c) : [...prev, c]));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      startCalculation();
    }
  };

  const startCalculation = () => {
    setStep(12); // Calculation screen
    let prog = 10;
    const interval = setInterval(() => {
      prog += 25;
      if (prog >= 100) {
        setCalcProgress(100);
        clearInterval(interval);
        setTimeout(() => setStep(13), 600); // Timeline screen
      } else {
        setCalcProgress(prog);
      }
    }, 500);
  };

  const handleFinish = () => {
    onComplete({
      goalWeightFeel: weightFeel,
      secondaryObjectives: secondaryObj,
      gender,
      birthYear,
      birthMonth,
      birthDay,
      heightCm,
      heightUnit,
      weightKg,
      targetWeightKg,
      weightUnit,
      beyondScaleObjectives: beyondScale,
      eatingChallenges,
      typicalDayActivity: typicalDay,
      speedOfChangeKgPerWeek: speedOfChange,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0d14] text-white flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="w-full max-w-md mx-auto relative min-h-[85vh] flex flex-col justify-between py-6">
        
        {/* ── STEP 0: WELCOME SCREEN (Matching Video 1) ── */}
        {step === 0 && (
          <div className="flex-1 flex flex-col justify-between text-center animate-fadeIn relative">
            <div className="relative rounded-3xl overflow-hidden h-[55vh] border border-white/10 shadow-2xl mb-6">
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1200&auto=format&fit=crop')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 text-left space-y-2">
                <span className="text-emerald-400 font-black tracking-widest text-xs uppercase">LIFEIFY NUTRITION</span>
                <h1 className="text-3xl font-black text-white leading-tight">
                  This is the start of life improving
                </h1>
                <p className="text-xs text-white/70">
                  You have already taken a big step — deciding to change.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setStep(1)}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-4 rounded-2xl font-black text-sm tracking-wider shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all"
              >
                CREATE ACCOUNT
              </button>
              <button
                onClick={() => setStep(1)}
                className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 py-3.5 rounded-2xl font-bold text-xs transition-colors"
              >
                LOG IN
              </button>
            </div>
          </div>
        )}

        {/* ── ONBOARDING STEPS (1 to 11) ── */}
        {step >= 1 && step <= totalSteps && (
          <div className="flex-1 flex flex-col justify-between">
            {/* Top Navigation & Progress */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setStep(step - 1)}
                  className="text-xs font-bold text-white/50 hover:text-white flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <span className="text-[10px] font-black tracking-widest text-emerald-400 uppercase">
                  STEP {step} OF {totalSteps}
                </span>
                {onClose ? (
                  <button onClick={onClose} className="text-xs text-white/40 hover:text-white">✕</button>
                ) : (
                  <div className="w-4" />
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-6">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-300 shadow-[0_0_10px_#10b981]"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* Step Body */}
            <div className="flex-1 space-y-5 my-auto">

              {/* Q1: WEIGHT FEEL */}
              {step === 1 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">How do you feel about your weight?</h2>
                  <div className="space-y-2.5">
                    {["I want to lose weight", "Fine, but want to eat healthy", "I want more muscle mass"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setWeightFeel(opt); handleNext(); }}
                        className={`w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                          weightFeel === opt ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-md" : "bg-[#13161c] border-white/10 text-white/80"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Q2: SECONDARY OBJECTIVES */}
              {step === 2 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">Choose what else is important to you</h2>
                  <div className="space-y-2">
                    {[
                      "More daily energy", "Stabilize my mood", "Better fitting clothes",
                      "Grace a better posture", "Learn to cook great food", "Feel mentally sharp"
                    ].map((opt) => {
                      const active = secondaryObj.includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleSecondaryObj(opt)}
                          className={`w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                            active ? "bg-emerald-500 border-emerald-500 text-slate-950" : "bg-[#13161c] border-white/10 text-white/80"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Q3: GENDER */}
              {step === 3 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What gender were you born with?</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {["Female", "Male"].map((g) => (
                      <button
                        key={g}
                        onClick={() => { setGender(g); handleNext(); }}
                        className={`p-5 rounded-2xl border text-center text-sm font-black transition-all ${
                          gender === g ? "bg-emerald-500 border-emerald-500 text-slate-950 shadow-lg" : "bg-[#13161c] border-white/10 text-white/80"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Q4: BIRTH DATE (WHEEL SELECTOR MATCHING VIDEO 1) */}
              {step === 4 && (
                <div className="space-y-6 text-center animate-fadeIn">
                  <h2 className="text-xl font-black text-white">When were you born?</h2>
                  
                  {/* Wheel Selector simulation */}
                  <div className="bg-[#13161c] border border-white/10 p-6 rounded-3xl flex items-center justify-around font-mono text-xl font-black">
                    <select 
                      value={birthDay} 
                      onChange={(e) => setBirthDay(Number(e.target.value))}
                      className="bg-transparent text-white border-b border-emerald-500 outline-none pb-1"
                    >
                      {Array.from({ length: 31 }).map((_, i) => (
                        <option key={i + 1} value={i + 1} className="bg-[#13161c]">{i + 1}</option>
                      ))}
                    </select>

                    <select 
                      value={birthMonth} 
                      onChange={(e) => setBirthMonth(e.target.value)}
                      className="bg-transparent text-white border-b border-emerald-500 outline-none pb-1"
                    >
                      {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
                        <option key={m} value={m} className="bg-[#13161c]">{m}</option>
                      ))}
                    </select>

                    <select 
                      value={birthYear} 
                      onChange={(e) => setBirthYear(Number(e.target.value))}
                      className="bg-transparent text-white border-b border-emerald-500 outline-none pb-1"
                    >
                      {Array.from({ length: 50 }).map((_, i) => (
                        <option key={1970 + i} value={1970 + i} className="bg-[#13161c]">{1970 + i}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Q5: HEIGHT (WHEEL SELECTOR & UNIT TOGGLE) */}
              {step === 5 && (
                <div className="space-y-6 text-center animate-fadeIn">
                  <h2 className="text-xl font-black text-white">How tall are you?</h2>
                  
                  <div className="inline-flex bg-[#13161c] border border-white/10 p-1 rounded-xl">
                    <button
                      onClick={() => setHeightUnit("cm")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold ${heightUnit === "cm" ? "bg-emerald-500 text-slate-950" : "text-white/60"}`}
                    >
                      cm
                    </button>
                    <button
                      onClick={() => setHeightUnit("ft")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold ${heightUnit === "ft" ? "bg-emerald-500 text-slate-950" : "text-white/60"}`}
                    >
                      ft/in
                    </button>
                  </div>

                  <div className="text-5xl font-black text-emerald-400 font-mono">
                    {heightUnit === "cm" ? `${heightCm} cm` : `5'10"`}
                  </div>

                  <input
                    type="range"
                    min={140}
                    max={210}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>
              )}

              {/* Q6: CURRENT WEIGHT */}
              {step === 6 && (
                <div className="space-y-6 text-center animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What do you weigh now?</h2>

                  <div className="inline-flex bg-[#13161c] border border-white/10 p-1 rounded-xl">
                    <button
                      onClick={() => setWeightUnit("kg")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold ${weightUnit === "kg" ? "bg-emerald-500 text-slate-950" : "text-white/60"}`}
                    >
                      kg
                    </button>
                    <button
                      onClick={() => setWeightUnit("lbs")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold ${weightUnit === "lbs" ? "bg-emerald-500 text-slate-950" : "text-white/60"}`}
                    >
                      lbs
                    </button>
                  </div>

                  <div className="text-5xl font-black text-white font-mono">{weightKg} {weightUnit}</div>

                  <input
                    type="range"
                    min={40}
                    max={160}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>
              )}

              {/* Q7: TARGET WEIGHT */}
              {step === 7 && (
                <div className="space-y-6 text-center animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What is your goal weight?</h2>
                  
                  <div className="text-5xl font-black text-emerald-400 font-mono">{targetWeightKg} {weightUnit}</div>

                  <input
                    type="range"
                    min={40}
                    max={150}
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>
              )}

              {/* Q8: BEYOND THE SCALE */}
              {step === 8 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What do you want beyond the scale?</h2>
                  <div className="space-y-2">
                    {[
                      "Healthy, confident aging", "Increase energy levels", "Eat smart without dieting",
                      "Supporting exercise routine", "Find new balance in life", "Reduce anxiety around food"
                    ].map((opt) => {
                      const active = beyondScale.includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleBeyondScale(opt)}
                          className={`w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                            active ? "bg-emerald-500 text-slate-950" : "bg-[#13161c] border-white/10 text-white/80"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Q9: EATING CHALLENGES */}
              {step === 9 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What feels challenging in your eating habits?</h2>
                  <div className="space-y-2">
                    {[
                      "Keeping a routine", "Planning what to eat", "Managing cravings",
                      "Eating the right amount", "Finding recipe ideas", "Making good food choices"
                    ].map((opt) => {
                      const active = eatingChallenges.includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleChallenge(opt)}
                          className={`w-full p-3.5 rounded-2xl border text-left text-xs font-bold transition-all ${
                            active ? "bg-emerald-500 text-slate-950" : "bg-[#13161c] border-white/10 text-white/80"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Q10: TYPICAL DAY */}
              {step === 10 && (
                <div className="space-y-4 animate-fadeIn">
                  <h2 className="text-xl font-black text-white">What is your typical day like?</h2>
                  <div className="space-y-2.5">
                    {[
                      "My days are mostly sitting", "Light movement throughout day",
                      "I'm active on most days", "Heavy or exercise daily"
                    ].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setTypicalDay(opt); handleNext(); }}
                        className={`w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all ${
                          typicalDay === opt ? "bg-emerald-500 text-slate-950" : "bg-[#13161c] border-white/10 text-white/80"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Q11: SPEED OF CHANGE SLIDER */}
              {step === 11 && (
                <div className="space-y-6 text-center animate-fadeIn">
                  <h2 className="text-xl font-black text-white">Desired speed of change?</h2>
                  <div className="bg-[#13161c] border border-white/10 p-6 rounded-3xl">
                    <span className="text-4xl font-black text-emerald-400 font-mono">{speedOfChange.toFixed(2)} kg/week</span>
                    <span className="text-xs text-white/60 block font-bold mt-1">
                      {speedOfChange <= 0.5 ? "Steady Momentum" : "Focused Commitment"}
                    </span>
                    <input
                      type="range"
                      min={0.2}
                      max={1.0}
                      step={0.05}
                      value={speedOfChange}
                      onChange={(e) => setSpeedOfChange(Number(e.target.value))}
                      className="w-full accent-emerald-500 mt-4 cursor-pointer"
                    />
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Primary CTA */}
            <button
              onClick={handleNext}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-4 rounded-2xl font-black text-sm tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all mt-6"
            >
              {step === totalSteps ? "BUILD MY PLAN →" : "NEXT →"}
            </button>
          </div>
        )}

        {/* ── STEP 12: PERCENTAGE COUNTER LOADING SCREEN (Matching Video 1) ── */}
        {step === 12 && (
          <div className="flex-1 flex flex-col justify-between py-12 animate-fadeIn bg-gradient-to-b from-[#180e29] to-[#0a0d14] p-6 rounded-3xl text-center">
            <div className="text-8xl font-black text-purple-400 font-mono tracking-tighter my-auto">
              {calcProgress}%
            </div>
            <div>
              <p className="text-sm font-bold text-white/80">
                {calcProgress <= 40 ? "Understanding your goals..." : calcProgress <= 70 ? "Calculating your nutritional needs..." : "Finalizing your personalized plan..."}
              </p>
            </div>
          </div>
        )}

        {/* ── STEP 13: GOAL TIMELINE PROJECTION (Matching Video 1) ── */}
        {step === 13 && (
          <div className="flex-1 flex flex-col justify-between py-6 animate-fadeIn space-y-6">
            <div className="space-y-4">
              <span className="text-emerald-400 font-black text-xs uppercase tracking-widest">YOUR PERSONALIZED TIMELINE</span>
              <h2 className="text-3xl font-black text-white leading-tight">
                Ohm, you will reach your goal of <span className="text-emerald-400">{targetWeightKg} kg</span> by 27 April 2027
              </h2>
            </div>

            {/* Downward Trend Timeline Graph simulation */}
            <div className="bg-[#13161c] border border-white/10 p-5 rounded-3xl space-y-3">
              <div className="flex justify-between text-xs text-white/50 font-bold">
                <span>Current: {weightKg} kg</span>
                <span className="text-emerald-400">Target: {targetWeightKg} kg</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full w-3/4 rounded-full" />
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-4.5 rounded-2xl font-black text-sm tracking-wider shadow-lg"
            >
              CONTINUE TO NUTRITION →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
