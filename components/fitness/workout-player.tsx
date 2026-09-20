"use client";

import React, { useState, useEffect } from "react";
import { GLTFExerciseViewer } from "@/components/fitness/3d/gltf-exercise-viewer";

export interface WorkoutPlayerExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  targetRpe?: number;
  restSeconds?: number;
  postureCue?: string;
  equipment?: string;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
}

export interface WorkoutPlayerProps {
  workoutTitle: string;
  exercises: WorkoutPlayerExercise[];
  onClose: () => void;
  onFinishWorkout?: (summary: any) => void;
}

export function WorkoutPlayer({
  workoutTitle,
  exercises,
  onClose,
  onFinishWorkout,
}: WorkoutPlayerProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedSets, setCompletedSets] = useState<Record<string, number>>({});
  const [weightKg, setWeightKg] = useState<number>(20);
  const [reps, setReps] = useState<number>(10);
  const [rpe, setRpe] = useState<number>(8);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Set comparison feedback & PR notification state
  const [setFeedback, setSetFeedback] = useState<{ badge?: string; prMessage?: string } | null>(null);

  // Smart Rest Timer state
  const [restRemaining, setRestRemaining] = useState<number | null>(null);
  const [restPaused, setRestPaused] = useState(false);

  // Exercise Adaptation Modal state
  const [showAdaptModal, setShowAdaptModal] = useState(false);
  const [adaptCandidates, setAdaptCandidates] = useState<any[]>([]);
  const [adapting, setAdapting] = useState(false);

  const currentEx = exercises[currentIdx] || exercises[0];
  const targetSets = currentEx?.sets || 3;
  const loggedSetCount = completedSets[currentEx?.exerciseId || ""] || 0;

  // Countdown timer effect
  useEffect(() => {
    if (restRemaining === null || restRemaining <= 0 || restPaused) return;
    const timer = setInterval(() => {
      setRestRemaining((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [restRemaining, restPaused]);

  // Complete set handler with instant autosave & comparison feedback
  const handleCompleteSet = async () => {
    try {
      const res = await fetch("/api/fitness/sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSessionId,
          exerciseId: currentEx.exerciseId,
          exerciseName: currentEx.name,
          setNumber: loggedSetCount + 1,
          weightKg,
          reps,
          rpe,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.sessionId) setActiveSessionId(data.sessionId);
        
        // Update feedback badge and PR message
        setSetFeedback({
          badge: data.comparison?.badge,
          prMessage: data.prResult?.isNewPr ? data.prResult.prMessage : undefined,
        });

        // Increment completed set count
        setCompletedSets((prev) => ({
          ...prev,
          [currentEx.exerciseId]: (prev[currentEx.exerciseId] || 0) + 1,
        }));

        // Trigger Smart Rest Timer (default 60s or ex restSeconds)
        const rest = currentEx.restSeconds || 60;
        setRestRemaining(rest);
        setRestPaused(false);
      }
    } catch (err) {
      console.error("Failed to log set:", err);
    }
  };

  // Fetch adaptive exercise substitution candidates
  const handleOpenAdaptation = async () => {
    setAdapting(true);
    setShowAdaptModal(true);
    try {
      const res = await fetch(`/api/fitness/exercises/alternatives?id=${encodeURIComponent(currentEx.exerciseId)}`);
      const data = await res.json();
      if (data.success) {
        setAdaptCandidates(data.alternatives || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAdapting(false);
    }
  };

  // Substitute exercise in active workout
  const handleSubstituteExercise = (alt: any) => {
    exercises[currentIdx] = {
      ...currentEx,
      exerciseId: alt.id,
      name: alt.displayName || alt.canonicalName,
      postureCue: alt.tips?.[0] || "Maintain stable posture throughout set.",
    };
    setShowAdaptModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col overflow-y-auto">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 backdrop-blur border-b border-white/10">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
            ACTIVE WORKOUT SESSION
          </span>
          <h2 className="text-base font-extrabold text-white">{workoutTitle}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenAdaptation}
            className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold hover:bg-sky-500/30 transition-all flex items-center gap-1"
          >
            ⚡ Adapt Exercise
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 text-white/70 hover:text-white flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Execution View */}
      <div className="flex-1 max-w-4xl mx-auto w-full p-4 space-y-4">
        {/* Exercise Progress Stepper */}
        <div className="flex items-center justify-between text-xs text-white/60">
          <span>
            Exercise <strong className="text-white">{currentIdx + 1}</strong> of {exercises.length}
          </span>
          <div className="flex items-center gap-1">
            {exercises.map((ex, i) => (
              <button
                key={i}
                onClick={() => setCurrentIdx(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === currentIdx ? "bg-emerald-400 scale-125" : (completedSets[ex.exerciseId] || 0) > 0 ? "bg-emerald-600/60" : "bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Media Viewer Component */}
        <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900 shadow-2xl">
          <GLTFExerciseViewer
            exercise={{
              id: currentEx.exerciseId,
              name: currentEx.name,
              category: "General",
              movementPattern: currentEx.name,
              equipment: [currentEx.equipment || "Barbell"],
              primaryMuscles: currentEx.primaryMuscles || ["chest"],
              secondaryMuscles: currentEx.secondaryMuscles || [],
              instructions: [],
              postureCue: currentEx.postureCue,
            }}
            height={320}
          />
        </div>

        {/* Exercise Info & Dynamic Feedback */}
        <div className="bg-slate-900/80 rounded-2xl p-4 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-white">{currentEx.name}</h3>
              <p className="text-xs text-white/60">
                Target: {targetSets} Sets × {currentEx.reps} Reps • Rest {currentEx.restSeconds || 60}s
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                Set {loggedSetCount + 1} of {targetSets}
              </span>
            </div>
          </div>

          {/* Feedback & PR Badges */}
          {setFeedback?.badge && (
            <div className="flex items-center gap-2 bg-emerald-950/50 border border-emerald-500/40 px-3 py-2 rounded-xl text-xs font-bold text-emerald-300">
              <span>📊 Performance:</span>
              <span>{setFeedback.badge}</span>
            </div>
          )}

          {setFeedback?.prMessage && (
            <div className="bg-amber-950/60 border border-amber-500/40 px-3 py-2 rounded-xl text-xs font-bold text-amber-300 animate-pulse">
              {setFeedback.prMessage}
            </div>
          )}
        </div>

        {/* Interactive Set Logger Controls */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-white/10 space-y-4 shadow-xl">
          <div className="grid grid-cols-3 gap-3">
            {/* Weight Input */}
            <div className="bg-slate-950 p-3 rounded-xl border border-white/10">
              <label className="text-[10px] font-extrabold uppercase text-white/50 block">Weight (kg)</label>
              <div className="flex items-center justify-between mt-1">
                <button
                  onClick={() => setWeightKg((w) => Math.max(0, w - 2.5))}
                  className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-sm"
                >
                  -
                </button>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-16 text-center bg-transparent font-black text-xl text-emerald-400 focus:outline-none"
                />
                <button
                  onClick={() => setWeightKg((w) => w + 2.5)}
                  className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* Reps Input */}
            <div className="bg-slate-950 p-3 rounded-xl border border-white/10">
              <label className="text-[10px] font-extrabold uppercase text-white/50 block">Reps</label>
              <div className="flex items-center justify-between mt-1">
                <button
                  onClick={() => setReps((r) => Math.max(1, r - 1))}
                  className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-sm"
                >
                  -
                </button>
                <input
                  type="number"
                  value={reps}
                  onChange={(e) => setReps(Number(e.target.value))}
                  className="w-16 text-center bg-transparent font-black text-xl text-sky-400 focus:outline-none"
                />
                <button
                  onClick={() => setReps((r) => r + 1)}
                  className="w-7 h-7 rounded-lg bg-slate-800 text-white font-bold text-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* RPE Input */}
            <div className="bg-slate-950 p-3 rounded-xl border border-white/10">
              <label className="text-[10px] font-extrabold uppercase text-white/50 block">RPE (1-10)</label>
              <select
                value={rpe}
                onChange={(e) => setRpe(Number(e.target.value))}
                className="w-full mt-2 bg-transparent text-center font-bold text-sm text-purple-400 focus:outline-none"
              >
                {[6, 7, 8, 9, 10].map((num) => (
                  <option key={num} value={num} className="bg-slate-900 text-white">
                    {num} {num === 7 ? "(Moderate)" : num === 8 ? "(Hard)" : num === 9 ? "(Very Hard)" : num === 10 ? "(Max)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Complete Set Button */}
          <button
            onClick={handleCompleteSet}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-base shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>✓ LOG SET {loggedSetCount + 1}</span>
          </button>
        </div>

        {/* Smart Rest Timer Modal Overlay */}
        {restRemaining !== null && restRemaining > 0 && (
          <div className="fixed inset-x-4 bottom-6 z-50 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 p-4 rounded-2xl shadow-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-black text-emerald-400 text-lg">
                ⏱️
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Smart Rest Timer</p>
                <p className="text-2xl font-black text-white">
                  00:{String(restRemaining).padStart(2, "0")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setRestRemaining((r) => (r || 0) + 15)}
                className="px-3 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs border border-white/10"
              >
                +15s
              </button>
              <button
                onClick={() => setRestPaused((p) => !p)}
                className="px-3 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs border border-white/10"
              >
                {restPaused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={() => setRestRemaining(0)}
                className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs"
              >
                Skip Rest
              </button>
            </div>
          </div>
        )}

        {/* Navigation & Workout Finish */}
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="px-4 py-2.5 rounded-xl border border-white/10 bg-slate-900 text-xs font-bold text-white/70 hover:text-white disabled:opacity-30"
          >
            ← Previous Exercise
          </button>

          {currentIdx < exercises.length - 1 ? (
            <button
              onClick={() => setCurrentIdx((i) => Math.min(exercises.length - 1, i + 1))}
              className="px-5 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-extrabold text-xs shadow-md"
            >
              Next Exercise →
            </button>
          ) : (
            <button
              onClick={() => onFinishWorkout?.({ sessionId: activeSessionId, completedSets })}
              className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-400/20"
            >
              🏆 FINISH WORKOUT
            </button>
          )}
        </div>
      </div>

      {/* Adaptive Substitution Modal */}
      {showAdaptModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">⚡ Adaptive Exercise Substitution</h3>
              <button onClick={() => setShowAdaptModal(false)} className="text-white/60 hover:text-white">
                ✕
              </button>
            </div>
            <p className="text-xs text-white/60">
              Deterministic 7-factor engine candidate alternatives for <strong>{currentEx.name}</strong>:
            </p>

            {adapting ? (
              <p className="text-xs text-sky-400 animate-pulse py-4 text-center">Calculating substitutions...</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {adaptCandidates.map((alt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSubstituteExercise(alt.exercise || alt)}
                    className="w-full p-3 rounded-xl border border-white/10 bg-slate-950 text-left hover:border-sky-500/50 transition-all flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{alt.exercise?.displayName || alt.displayName || alt.name}</p>
                      <p className="text-[10px] text-white/50">
                        Score: {Math.round((alt.score || 0.9) * 100)}% • Equipment: {alt.exercise?.equipment?.[0] || "Barbell"}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-sky-400">Select →</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
