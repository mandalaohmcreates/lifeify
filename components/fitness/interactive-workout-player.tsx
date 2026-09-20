"use client";

import React, { useState, useEffect } from "react";

export interface ActiveExercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  sets: number;
  targetReps: number;
  targetWeightKg?: number;
  restSec: number;
  instructions: string[];
  equipment: string;
}

export interface InteractiveWorkoutPlayerProps {
  workoutTitle: string;
  targetDurationMin: number;
  exercises: ActiveExercise[];
  onComplete: (summary: {
    durationMin: number;
    caloriesBurned: number;
    trainingStrain: number;
    rpe: number;
    rating: string;
    completedSets: number;
  }) => void;
  onClose: () => void;
}

export function InteractiveWorkoutPlayer({
  workoutTitle,
  targetDurationMin,
  exercises,
  onComplete,
  onClose,
}: InteractiveWorkoutPlayerProps) {
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [currentSetIdx, setCurrentSetIdx] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restRemaining, setRestRemaining] = useState(60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Set logs tracking actual performance
  const [completedSetsCount, setCompletedSetsCount] = useState(0);
  const [customWeight, setCustomWeight] = useState<number>(20);
  const [customReps, setCustomReps] = useState<number>(10);

  // Post-workout playful rating modal
  const [isFinished, setIsFinished] = useState(false);
  const [selectedRpe, setSelectedRpe] = useState<number>(7);
  const [selectedRating, setSelectedRating] = useState<string>("GOOD");

  const currentExercise = exercises[currentExIdx] || exercises[0];
  const totalSetsOverall = exercises.reduce((acc, ex) => acc + ex.sets, 0);

  // Stopwatch effect
  useEffect(() => {
    if (isPaused || isFinished) return;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaused, isFinished]);

  // Rest timer countdown
  useEffect(() => {
    if (!isResting || isPaused) return;
    if (restRemaining <= 0) {
      setIsResting(false);
      return;
    }
    const timer = setInterval(() => {
      setRestRemaining((r) => r - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isResting, restRemaining, isPaused]);

  useEffect(() => {
    if (currentExercise) {
      setCustomWeight(currentExercise.targetWeightKg || 0);
      setCustomReps(currentExercise.targetReps || 10);
    }
  }, [currentExIdx, currentExercise]);

  const handleCompleteSet = () => {
    setCompletedSetsCount((c) => c + 1);

    // If more sets remain for this exercise
    if (currentSetIdx + 1 < currentExercise.sets) {
      setCurrentSetIdx((s) => s + 1);
      setRestRemaining(currentExercise.restSec || 60);
      setIsResting(true);
    } else {
      // Move to next exercise
      if (currentExIdx + 1 < exercises.length) {
        setCurrentExIdx((e) => e + 1);
        setCurrentSetIdx(0);
        setRestRemaining(currentExercise.restSec || 75);
        setIsResting(true);
      } else {
        // All exercises finished!
        setIsFinished(true);
      }
    }
  };

  const handleFinalSubmit = () => {
    const durationMin = Math.max(1, Math.round(elapsedSeconds / 60));
    // Estimate calories: ~7.5 kcal/min for strength, modulated by RPE
    const caloriesBurned = Math.round(durationMin * 7.5 * (selectedRpe / 6));
    // Training strain: 0-100 based on sRPE
    const trainingStrain = Math.min(100, Math.round((durationMin * selectedRpe * 10) / 40));

    onComplete({
      durationMin,
      caloriesBurned,
      trainingStrain,
      rpe: selectedRpe,
      rating: selectedRating,
      completedSets: completedSetsCount,
    });
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const playfulRpeOptions = [
    { rpe: 2, label: "Felt like a feather 🪶", desc: "Super easy, could do 100 more", rating: "TOO_EASY" },
    { rpe: 5, label: "Smooth & Steady 🌿", desc: "Great warm feeling, good control", rating: "GOOD" },
    { rpe: 7, label: "Solid Champion Pump 💪", desc: "Challenging but clean form", rating: "GOOD" },
    { rpe: 9, label: "Dragon Slaying Effort 🐉", desc: "Near failure, intense sweat", rating: "HARD" },
    { rpe: 10, label: "Fought a Grizzly Bear 🐻", desc: "Absolute max effort / muscle exhaustion", rating: "TOO_HARD" },
  ];

  if (isFinished) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-lg rounded-3xl bg-surface border border-line p-6 shadow-2xl space-y-6 text-ink">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-3xl">
              🏆
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Workout Crushed!</h2>
            <p className="text-xs text-ink-muted">
              {formatTime(elapsedSeconds)} elapsed • {completedSetsCount} sets completed
            </p>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              How did that feel today? (Playful Effort Check)
            </label>
            <div className="grid gap-2">
              {playfulRpeOptions.map((opt) => (
                <button
                  key={opt.rpe}
                  onClick={() => {
                    setSelectedRpe(opt.rpe);
                    setSelectedRating(opt.rating);
                  }}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all ${
                    selectedRpe === opt.rpe
                      ? "border-primary bg-primary-soft/50 ring-2 ring-primary/30"
                      : "border-line bg-surface-subtle hover:border-line-hover"
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm text-ink">{opt.label}</p>
                    <p className="text-[11px] text-ink-muted">{opt.desc}</p>
                  </div>
                  <span className="text-xs font-extrabold rounded-lg bg-surface px-2 py-1 border border-line">
                    RPE {opt.rpe}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleFinalSubmit}
            className="w-full lif-btn-primary py-3.5 text-sm font-bold shadow-lg"
          >
            Save & Sync to Daily Health Loop 🚀
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-ink overflow-y-auto">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-4 sticky top-0 z-10 shadow-xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            Digital Trainer Mode
          </span>
          <h1 className="text-lg font-extrabold text-ink">{workoutTitle}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl bg-surface-subtle px-3 py-1.5 font-mono text-sm font-bold border border-line">
            ⏱️ {formatTime(elapsedSeconds)}
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-ink-muted hover:bg-surface-subtle"
            title="Exit Workout"
          >
            ✕
          </button>
        </div>
      </header>

      {/* Main Training Body */}
      <main className="mx-auto w-full max-w-2xl flex-1 p-6 space-y-6">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-ink-muted">
            <span>
              Exercise {currentExIdx + 1} of {exercises.length}
            </span>
            <span>
              Set {currentSetIdx + 1} of {currentExercise.sets}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden border border-line/40">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{
                width: `${((currentExIdx * 100 + ((currentSetIdx + 1) / currentExercise.sets) * 100) / exercises.length)}%`,
              }}
            />
          </div>
        </div>

        {/* Rest Overlay / Banner if resting */}
        {isResting ? (
          <div className="rounded-3xl border-2 border-primary/30 bg-primary-soft/40 p-8 text-center space-y-4 animate-scaleUp">
            <span className="inline-block text-4xl animate-bounce">🧘</span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary-dark">
                Catch your breath! Rest time
              </p>
              <p className="text-5xl font-black font-mono text-primary-dark mt-1">
                00:{restRemaining.toString().padStart(2, "0")}
              </p>
            </div>
            <p className="text-xs text-ink-muted">
              Next set: {currentExercise.name} (Set {currentSetIdx + 1} of {currentExercise.sets})
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setRestRemaining((r) => r + 30)}
                className="lif-btn-secondary px-3 py-1.5 text-xs font-semibold"
              >
                +30s Rest
              </button>
              <button
                onClick={() => setIsResting(false)}
                className="lif-btn-primary px-4 py-1.5 text-xs font-bold"
              >
                Skip Rest & Start Set ⚡
              </button>
            </div>
          </div>
        ) : (
          /* Active Set Card */
          <div className="lif-card space-y-6 border-primary/20 shadow-md">
            {/* Exercise visual header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
                  {currentExercise.category} • {currentExercise.muscleGroups.join(", ")}
                </span>
                <h2 className="text-2xl font-black tracking-tight text-ink mt-2">
                  {currentExercise.name}
                </h2>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-xl bg-surface-subtle border border-line text-ink-muted font-medium">
                {currentExercise.equipment}
              </span>
            </div>

            {/* Set & Target inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-surface-subtle p-4 border border-line text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                  Target Reps
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setCustomReps((r) => Math.max(1, r - 1))}
                    className="h-8 w-8 rounded-lg bg-surface border border-line font-bold text-ink"
                  >
                    -
                  </button>
                  <span className="text-2xl font-black text-ink">{customReps}</span>
                  <button
                    onClick={() => setCustomReps((r) => r + 1)}
                    className="h-8 w-8 rounded-lg bg-surface border border-line font-bold text-ink"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-subtle p-4 border border-line text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                  Weight (kg)
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setCustomWeight((w) => Math.max(0, w - 2.5))}
                    className="h-8 w-8 rounded-lg bg-surface border border-line font-bold text-ink"
                  >
                    -
                  </button>
                  <span className="text-2xl font-black text-ink">{customWeight}</span>
                  <button
                    onClick={() => setCustomWeight((w) => w + 2.5)}
                    className="h-8 w-8 rounded-lg bg-surface border border-line font-bold text-ink"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            {currentExercise.instructions && currentExercise.instructions.length > 0 && (
              <div className="rounded-2xl bg-surface-subtle/50 p-4 border border-line/60">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Form Cues & Technique
                </p>
                <ul className="space-y-1 text-xs text-ink-soft">
                  {currentExercise.instructions.map((inst, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-primary">•</span> {inst}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={handleCompleteSet}
              className="w-full lif-btn-primary py-4 text-base font-extrabold shadow-lg flex items-center justify-center gap-2"
            >
              <span>✓ Complete Set {currentSetIdx + 1}</span>
              <span className="text-xs opacity-75 font-normal">
                (Starts {currentExercise.restSec}s rest)
              </span>
            </button>
          </div>
        )}

        {/* Up Next List */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            All Exercises in Session ({exercises.length})
          </p>
          <div className="divide-y divide-line/60 rounded-2xl border border-line bg-surface overflow-hidden">
            {exercises.map((ex, idx) => (
              <div
                key={ex.id || idx}
                className={`p-3.5 flex items-center justify-between text-xs transition-colors ${
                  idx === currentExIdx ? "bg-primary-soft/30 font-bold" : "text-ink-soft"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] ${
                      idx < currentExIdx
                        ? "bg-primary text-white font-bold"
                        : idx === currentExIdx
                        ? "bg-primary-soft text-primary-dark font-extrabold border border-primary/30"
                        : "bg-surface-subtle text-ink-muted"
                    }`}
                  >
                    {idx < currentExIdx ? "✓" : idx + 1}
                  </span>
                  <span>{ex.name}</span>
                </div>
                <span className="text-ink-muted">
                  {ex.sets} sets × {ex.targetReps} reps
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

