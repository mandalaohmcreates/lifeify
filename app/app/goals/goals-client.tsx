"use client";

import React, { useState } from "react";
import { Plus, Target, CheckCircle2, Award, Trash2 } from "lucide-react";
import { createGoalAction, logGoalProgressAction } from "@/lib/actions/goals";

interface Goal {
  id: string;
  type: string;
  target: number;
  unit: string;
  period: string;
  achieved: number;
  hit: boolean;
  percent: number;
}

const PRESET_GOALS = [
  { type: "steps", label: "Daily Steps", target: 8000, unit: "steps", period: "DAILY", icon: "🚶" },
  { type: "water", label: "Hydration Intake", target: 2500, unit: "ml", period: "DAILY", icon: "💧" },
  { type: "sleep", label: "Sleep Duration", target: 8, unit: "hours", period: "DAILY", icon: "😴" },
  { type: "weight", label: "Target Body Weight", target: 70, unit: "kg", period: "WEEKLY", icon: "⚖️" },
  { type: "adherence", label: "Medication Adherence", target: 100, unit: "%", period: "DAILY", icon: "💊" },
];

export function GoalsClient({ initialGoals }: { initialGoals: Goal[] }) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressInput, setProgressInput] = useState<{ [goalId: string]: string }>({});

  // Form
  const [type, setType] = useState<"steps" | "water" | "sleep" | "weight" | "adherence">("steps");
  const [target, setTarget] = useState("8000");
  const [unit, setUnit] = useState("steps");
  const [period, setPeriod] = useState<"DAILY" | "WEEKLY">("DAILY");

  const handleTypeChange = (newType: string) => {
    const preset = PRESET_GOALS.find((p) => p.type === newType);
    if (preset) {
      setType(preset.type as any);
      setTarget(String(preset.target));
      setUnit(preset.unit);
      setPeriod(preset.period as any);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createGoalAction({
        type,
        target: Number(target),
        unit,
        period,
      });

      if (res.ok && res.data) {
        setGoals((prev) => [
          {
            id: res.data.id,
            type: res.data.type,
            target: res.data.target,
            unit: res.data.unit,
            period: res.data.period,
            achieved: 0,
            hit: false,
            percent: 0,
          },
          ...prev,
        ]);
        setShowModal(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogProgress = async (goalId: string) => {
    const val = Number(progressInput[goalId]);
    if (isNaN(val) || val < 0) return;

    try {
      const res = await logGoalProgressAction(goalId, val);
      if (res.ok) {
        setGoals((prev) =>
          prev.map((g) => {
            if (g.id === goalId) {
              const hit = val >= g.target;
              const percent = Math.min(100, Math.round((val / g.target) * 100));
              return { ...g, achieved: val, hit, percent };
            }
            return g;
          })
        );
        setProgressInput((prev) => ({ ...prev, [goalId]: "" }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            <h1 className="text-2xl font-black tracking-tight text-ink">Health Goals</h1>
          </div>
          <p className="text-sm text-ink-muted mt-1">
            Build discipline with transparent targets for steps, hydration, sleep, and medication routines.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="lif-btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Target Goal</span>
        </button>
      </div>

      {/* Active Goals Grid */}
      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center text-ink-muted space-y-4">
          <div className="text-4xl">🏹</div>
          <div>
            <h3 className="font-bold text-ink text-sm">No Active Health Goals</h3>
            <p className="text-xs mt-1 text-ink-soft">
              Setting small, measurable daily habits is the fastest route to improving your Health Score.
            </p>
          </div>
          <button onClick={() => setShowModal(true)} className="lif-btn-primary text-xs mx-auto">
            Set Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal) => {
            const icon = PRESET_GOALS.find((p) => p.type === goal.type)?.icon || "🎯";

            return (
              <div
                key={goal.id}
                className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-4 hover:border-primary/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 rounded-xl bg-surface-subtle">{icon}</span>
                      <div>
                        <h3 className="font-bold text-sm text-ink capitalize">
                          {goal.type.replace(/_/g, " ")} Target
                        </h3>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted bg-surface-subtle px-2 py-0.5 rounded-md border border-line/60">
                          {goal.period}
                        </span>
                      </div>
                    </div>
                    {goal.hit ? (
                      <span className="flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-extrabold text-success">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Hit!
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-primary font-mono">{goal.percent}%</span>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-ink">
                        {goal.achieved} {goal.unit}
                      </span>
                      <span className="text-ink-muted">
                        Target: {goal.target} {goal.unit}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle border border-line/60">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          goal.hit ? "bg-success" : "bg-primary"
                        }`}
                        style={{ width: `${Math.min(100, goal.percent)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Log Action */}
                <div className="pt-3 border-t border-line flex items-center gap-2">
                  <input
                    type="number"
                    placeholder={`Today's value (${goal.unit})`}
                    value={progressInput[goal.id] || ""}
                    onChange={(e) => setProgressInput({ ...progressInput, [goal.id]: e.target.value })}
                    className="lif-input flex-1 text-xs py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => handleLogProgress(goal.id)}
                    className="lif-btn-primary text-xs py-1.5 px-3 whitespace-nowrap"
                  >
                    Log Progress
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl p-6 border border-line shadow-xl space-y-4 animate-slideUp">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">Set New Health Target</h2>
              <button onClick={() => setShowModal(false)} className="text-ink-muted hover:text-ink text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">Goal Metric</label>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="lif-input w-full"
                >
                  <option value="steps">Daily Steps</option>
                  <option value="water">Hydration Target (ml)</option>
                  <option value="sleep">Sleep Hours</option>
                  <option value="weight">Body Weight (kg)</option>
                  <option value="adherence">Medication Adherence (%)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-ink-muted mb-1">Target Value</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="lif-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-muted mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="lif-input w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-ink-muted mb-1">Frequency Period</label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as any)}
                  className="lif-input w-full"
                >
                  <option value="DAILY">Daily Target</option>
                  <option value="WEEKLY">Weekly Target</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="lif-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="lif-btn-primary"
                >
                  {loading ? "Creating..." : "Save Goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
