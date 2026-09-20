"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

const GOAL_OPTIONS = [
  { id: "Fat Loss", label: "🔥 Fat Loss", desc: "Burn calories and shed body fat" },
  { id: "Muscle Gain", label: "💪 Muscle Gain", desc: "Build lean muscle mass and size" },
  { id: "Strength", label: "🏋️ Heavy Strength", desc: "Maximize 1RM performance and raw power" },
  { id: "Endurance", label: "⚡ Stamina & Cardio", desc: "Improve cardiovascular health and endurance" },
  { id: "Recomposition", label: "🎯 Body Recomp", desc: "Lose fat while simultaneously building muscle" },
];

const EXPERIENCE_LEVELS = [
  { id: "Beginner", label: "🌱 Beginner", desc: "< 6 months structured lifting experience" },
  { id: "Intermediate", label: "🌿 Intermediate", desc: "6 months to 2 years consistent training" },
  { id: "Advanced", label: "🌳 Advanced", desc: "2+ years of progressive overload training" },
];

const EQUIPMENT_CHECKLIST = [
  { id: "bodyweight", label: "Bodyweight Only" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "barbell", label: "Barbell & Plates" },
  { id: "bench", label: "Workout Bench" },
  { id: "cable", label: "Cable Machine" },
  { id: "machines", label: "Gym Machines" },
  { id: "pullup_bar", label: "Pull-up Bar" },
  { id: "smith_machine", label: "Smith Machine" },
  { id: "kettlebell", label: "Kettlebells" },
  { id: "resistance_bands", label: "Resistance Bands" },
];

export default function FitnessOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    primaryGoal: "Muscle Gain",
    secondaryGoal: "Strength",
    fitnessLevel: "Intermediate",
    availableDays: 4,
    availableMinutes: 45,
    equipment: ["dumbbells", "barbell", "bench", "cable"],
    preferredTypes: ["hypertrophy"],
    restrictions: "",
  });

  const toggleEq = (id: string) => {
    setForm((prev) => {
      const exists = prev.equipment.includes(id);
      const updated = exists
        ? prev.equipment.filter((e) => e !== id)
        : [...prev.equipment, id];
      return { ...prev, equipment: updated };
    });
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/fitness/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          limitations: form.restrictions ? [form.restrictions] : [],
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.push("/app/plans/fitness");
      }
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {/* Header & Step Indicator */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-soft text-primary-dark px-3 py-1 rounded-full text-xs font-bold mb-3">
          <span>🤖 LIFEIFY AI FITNESS COACH</span>
        </div>
        <h1 className="text-2xl font-black text-ink tracking-tight">Set Up Your Personal AI Fitness Profile</h1>
        <p className="text-xs text-ink-muted mt-1">Step {step} of 4 — Customized for your equipment and goals</p>
        
        {/* Progress Bar */}
        <div className="w-full bg-line/40 h-2 rounded-full mt-4 overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Step 1: Goal */}
      {step === 1 && (
        <div className="space-y-4 bg-surface p-6 rounded-2xl border border-line shadow-xs">
          <h2 className="text-base font-bold text-ink">What is your primary fitness goal?</h2>
          <div className="grid gap-3">
            {GOAL_OPTIONS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setForm({ ...form, primaryGoal: g.id })}
                className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                  form.primaryGoal === g.id
                    ? "border-primary bg-primary-soft/40 shadow-xs"
                    : "border-line hover:border-primary/50 bg-surface"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-ink">{g.label}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{g.desc}</p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    form.primaryGoal === g.id ? "border-primary bg-primary text-white" : "border-line"
                  }`}
                >
                  {form.primaryGoal === g.id && "✓"}
                </div>
              </button>
            ))}
          </div>
          <button
            onClick={() => setStep(2)}
            className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-dark transition-all mt-4"
          >
            Continue to Experience Level →
          </button>
        </div>
      )}

      {/* Step 2: Experience */}
      {step === 2 && (
        <div className="space-y-4 bg-surface p-6 rounded-2xl border border-line shadow-xs">
          <h2 className="text-base font-bold text-ink">Select your lifting experience level</h2>
          <div className="grid gap-3">
            {EXPERIENCE_LEVELS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => setForm({ ...form, fitnessLevel: exp.id })}
                className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                  form.fitnessLevel === exp.id
                    ? "border-primary bg-primary-soft/40 shadow-xs"
                    : "border-line hover:border-primary/50 bg-surface"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-ink">{exp.label}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{exp.desc}</p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    form.fitnessLevel === exp.id ? "border-primary bg-primary text-white" : "border-line"
                  }`}
                >
                  {form.fitnessLevel === exp.id && "✓"}
                </div>
              </button>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(1)}
              className="w-1/3 py-3 border border-line font-bold rounded-xl text-ink hover:bg-surface-subtle"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="w-2/3 py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-dark"
            >
              Continue to Equipment →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Equipment */}
      {step === 3 && (
        <div className="space-y-4 bg-surface p-6 rounded-2xl border border-line shadow-xs">
          <h2 className="text-base font-bold text-ink">Select available equipment</h2>
          <p className="text-xs text-ink-muted">The AI generator will only program exercises you have equipment for.</p>

          <div className="grid grid-cols-2 gap-2.5">
            {EQUIPMENT_CHECKLIST.map((eq) => {
              const active = form.equipment.includes(eq.id);
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => toggleEq(eq.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between ${
                    active ? "border-primary bg-primary-soft/30 text-primary-dark" : "border-line text-ink-muted hover:border-primary/40"
                  }`}
                >
                  <span>{eq.label}</span>
                  <span>{active ? "✅" : "➕"}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(2)}
              className="w-1/3 py-3 border border-line font-bold rounded-xl text-ink hover:bg-surface-subtle"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="w-2/3 py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-dark"
            >
              Continue to Schedule →
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Schedule & Finish */}
      {step === 4 && (
        <div className="space-y-5 bg-surface p-6 rounded-2xl border border-line shadow-xs">
          <h2 className="text-base font-bold text-ink">Training Schedule & Duration</h2>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-ink flex justify-between">
                <span>Days Per Week:</span>
                <span className="text-primary font-black">{form.availableDays} Days</span>
              </label>
              <input
                type="range"
                min={2}
                max={6}
                value={form.availableDays}
                onChange={(e) => setForm({ ...form, availableDays: Number(e.target.value) })}
                className="w-full mt-2 accent-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-ink flex justify-between">
                <span>Session Duration:</span>
                <span className="text-primary font-black">{form.availableMinutes} Minutes</span>
              </label>
              <input
                type="range"
                min={15}
                max={90}
                step={15}
                value={form.availableMinutes}
                onChange={(e) => setForm({ ...form, availableMinutes: Number(e.target.value) })}
                className="w-full mt-2 accent-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-ink">Physical Restrictions / Injuries (Optional)</label>
              <textarea
                placeholder="e.g. Avoid heavy lower back loading, left shoulder impingement..."
                value={form.restrictions}
                onChange={(e) => setForm({ ...form, restrictions: e.target.value })}
                className="w-full mt-1.5 p-3 rounded-xl border border-line text-xs text-ink bg-surface-subtle focus:outline-none focus:border-primary"
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(3)}
              className="w-1/3 py-3 border border-line font-bold rounded-xl text-ink hover:bg-surface-subtle"
            >
              ← Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="w-2/3 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-md hover:bg-emerald-700 flex items-center justify-center gap-2"
            >
              {saving ? "Generating Plan..." : "⚡ Generate My AI Plan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
