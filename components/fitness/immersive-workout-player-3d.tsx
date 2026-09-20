"use client";

import React, { useState, useEffect } from "react";
import { X, Play, Pause, ChevronRight, Check, Utensils, Settings, Info, Dumbbell, History, FileText, RefreshCw, Zap, ShieldAlert, Sliders, Sparkles } from "lucide-react";
import { GLTFExerciseViewer } from "@/components/fitness/3d/gltf-exercise-viewer";
import { EXERCISE_LIBRARY } from "@/lib/fitness/exercise-data";
import { EXERCISE_GRAPH, ExerciseGraphNode } from "@/lib/fitness/exercise-graph";
import { AdaptiveExerciseEngine, AdaptationTrigger, SubstitutionResult } from "@/lib/fitness/adaptive-exercise-engine";
import { useRouter } from "next/navigation";

export function ImmersiveWorkoutPlayer3D({
  initialExerciseId,
  onClose,
}: {
  initialExerciseId?: string;
  onClose: () => void;
}) {
  const router = useRouter();

  // Active workout exercises state
  const [workoutRoutine, setWorkoutRoutine] = useState<ExerciseGraphNode[]>([
    EXERCISE_GRAPH["incline-bench"] || EXERCISE_GRAPH["barbell-bench"],
    EXERCISE_GRAPH["dumbbell-bench"],
    EXERCISE_GRAPH["tricep-extension"],
    EXERCISE_GRAPH["rope-extension"],
    EXERCISE_GRAPH["side-bend"],
    EXERCISE_GRAPH["barbell-row"],
    EXERCISE_GRAPH["lat-pulldown"],
    EXERCISE_GRAPH["bicep-curl"],
  ].filter(Boolean));

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!initialExerciseId) return 0;
    const idx = workoutRoutine.findIndex(ex => ex.id === initialExerciseId || ex.id.includes(initialExerciseId));
    return idx >= 0 ? idx : 0;
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [isResting, setIsResting] = useState(false);
  const [restTimer, setRestTimer] = useState(60);
  const [isWorkoutComplete, setIsWorkoutComplete] = useState(false);
  
  // Set progress state
  const [currentSet, setCurrentSet] = useState(1);
  const [loggedReps, setLoggedReps] = useState<number>(10);
  const [loggedWeight, setLoggedWeight] = useState<number>(27);
  const [activeTab, setActiveTab] = useState<"history" | "notes" | "alternatives">("history");
  
  // Adaptive Engine Banners & Modals state
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const [showAdaptationModal, setShowAdaptationModal] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<Record<string, any>[]>([]);

  const currentExercise = workoutRoutine[currentIndex] || workoutRoutine[0];
  const totalSets = currentExercise.defaultSetRange ? currentExercise.defaultSetRange[0] : 4;

  useEffect(() => {
    if (currentExercise.defaultWeightKg !== undefined) {
      setLoggedWeight(currentExercise.defaultWeightKg);
    }
  }, [currentIndex, currentExercise]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((prev) => prev - 1);
      }, 1000);
    } else if (isResting && restTimer === 0) {
      setIsResting(false);
      setRestTimer(60);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  const handleLogSet = () => {
    if (currentSet < totalSets) {
      setCurrentSet((prev) => prev + 1);
      setIsResting(true);
      setRestTimer(60);
    } else {
      if (currentIndex < workoutRoutine.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setCurrentSet(1);
        setIsResting(true);
        setRestTimer(90);
      } else {
        setIsWorkoutComplete(true);
      }
    }
  };

  const handleSkipRest = () => {
    setIsResting(false);
    setRestTimer(60);
  };

  // ── Trigger Adaptive Exercise Intelligence Engine ──
  const triggerAdaptation = (trigger: AdaptationTrigger, painArea?: string) => {
    const result = AdaptiveExerciseEngine.selectSubstitution({
      trigger,
      currentExerciseId: currentExercise.id,
      userEquipment: ["Dumbbells", "Bodyweight", "Bench"],
      userGoal: "Hypertrophy",
      fitnessLevel: "Intermediate",
      userRecoveryScore: trigger === "RECOVERY_LOW" ? 35 : 85,
      reportedPainAreas: painArea ? [painArea] : undefined,
    });

    if (!result) return;

    // 1. Seamlessly update the workout routine array at current index
    const updatedRoutine = [...workoutRoutine];
    updatedRoutine[currentIndex] = result.replacementExercise;
    setWorkoutRoutine(updatedRoutine);

    // 2. Transfer parameter weights & sets
    setLoggedWeight(result.calculatedWeightKg);
    setCurrentSet(1);

    // 3. Log internal audit data
    setAuditLogs((prev) => [...prev, result.internalAuditLog]);

    // 4. Show user notifications appropriately
    if (result.isSafetyOverride) {
      setShowSafetyModal(result.userNotificationMessage);
    } else {
      setActiveNotification(result.userNotificationMessage);
      setTimeout(() => setActiveNotification(null), 4000);
    }

    setShowAdaptationModal(false);
  };

  if (isWorkoutComplete) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#0a0d14] text-white flex flex-col items-center justify-center p-6 animate-fadeIn overflow-y-auto">
        <div className="max-w-md w-full space-y-6 text-center py-8">
          <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.3)]">
            <Check className="w-10 h-10 text-emerald-400" />
          </div>

          <div>
            <h1 className="text-3xl font-black tracking-tight">Workout Complete! 🎉</h1>
            <p className="text-white/60 text-sm mt-1">
              You crushed your 11-exercise Adaptive Session.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-[#13161c] border border-white/10 p-4 rounded-2xl">
            <div>
              <p className="text-xs text-white/50 font-bold uppercase">Duration</p>
              <p className="text-lg font-black text-white mt-0.5">52m</p>
            </div>
            <div>
              <p className="text-xs text-white/50 font-bold uppercase">Volume</p>
              <p className="text-lg font-black text-emerald-400 mt-0.5">4,320 kg</p>
            </div>
            <div>
              <p className="text-xs text-white/50 font-bold uppercase">Adaptations</p>
              <p className="text-lg font-black text-[#38bdf8] mt-0.5">{auditLogs.length}</p>
            </div>
          </div>

          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-5 text-left space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2 text-emerald-400">
              <Utensils className="w-4 h-4 text-orange-400" />
              Post-Workout Recovery Target
            </h3>
            <p className="text-xs text-white/70 leading-relaxed">
              To maximize hypertrophy and muscle repair, consume at least <strong className="text-white">45g Protein</strong> and <strong className="text-white">65g Carbs</strong> within the next hour.
            </p>

            <button
              onClick={() => router.push("/app/nutrition")}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-black py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg"
            >
              Consult AI Fridge Chef
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-bold text-white/50 hover:text-white transition-colors"
          >
            Return to Fitness Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#0a0d14] text-white flex flex-col overflow-hidden animate-fadeIn">
      {/* 1. Header Bar */}
      <div className="flex items-center justify-between px-5 py-4 z-20 bg-gradient-to-b from-black/90 to-transparent">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 rounded-full text-emerald-400 font-bold text-[11px] tracking-wider uppercase">
            Exercise {currentIndex + 1} of {workoutRoutine.length}
          </div>
          <span className="text-xs text-white/50 font-medium">04:05 PM</span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowAdaptationModal(true)}
            className="px-3 py-1.5 rounded-full bg-[#38bdf8]/20 border border-[#38bdf8]/40 text-[#38bdf8] hover:bg-[#38bdf8]/30 transition-colors text-xs font-bold flex items-center gap-1.5"
            title="Adapt Exercise"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            Adapt Exercise
          </button>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optimization Banner (Matching Prompt UX Requirement) */}
      {activeNotification && (
        <div className="absolute top-16 left-4 right-4 z-30 animate-fadeIn">
          <div className="bg-[#182436]/90 backdrop-blur-md border border-[#38bdf8]/40 rounded-xl px-4 py-3 flex items-center justify-between shadow-xl">
            <div className="flex items-center gap-2.5 text-xs text-[#38bdf8] font-bold">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{activeNotification}</span>
            </div>
            <button onClick={() => setActiveNotification(null)} className="text-white/40 hover:text-white text-xs">✕</button>
          </div>
        </div>
      )}

      {/* 2. Top 3D Viewport */}
      <div className="relative w-full h-[36vh] sm:h-[42vh] bg-black">
        <GLTFExerciseViewer exercise={currentExercise} height="100%" autoPlay={isPlaying} />
        
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="absolute bottom-3 right-3 z-20 p-2.5 rounded-full bg-black/60 border border-white/20 text-white backdrop-blur-md hover:bg-black/80 transition-colors"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      </div>

      {/* 3. Horizontal Exercise Selector Carousel Bar */}
      <div className="bg-[#11141c] border-y border-white/10 py-3 px-4 z-20">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-none">
          {workoutRoutine.map((ex, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={ex.id}
                onClick={() => {
                  setCurrentIndex(idx);
                  setCurrentSet(1);
                }}
                className={`flex-shrink-0 flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all ${
                  isSelected
                    ? "bg-[#1d2332] border-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.4)] scale-105"
                    : "bg-[#151923] border-white/5 opacity-60 hover:opacity-100 hover:border-white/20"
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-black/40 flex items-center justify-center text-lg mb-1">
                  {ex.category === "Chest" ? "🏋️" : ex.category === "Back" ? "💪" : ex.category === "Legs" ? "🦵" : ex.category === "Abs" ? "🧘" : "⚙️"}
                </div>
                <span className="text-[10px] font-bold text-white max-w-[70px] truncate text-center">
                  {ex.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Active Exercise Info & Set Logger */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-[#0a0d14]">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#38bdf8] font-bold uppercase tracking-wider">
                {currentExercise.familyId ? currentExercise.familyId.replace(/_/g, " ") : "Learning Mode"}
              </span>
              <span className="text-[10px] bg-white/10 text-white/70 px-2 py-0.5 rounded-md font-semibold">
                {currentExercise.equipment[0] || "Equipment"}
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-1">{currentExercise.name}</h2>
            <p className="text-xs text-white/60 font-medium mt-0.5">
              {totalSets} Sets × {currentExercise.defaultRepRange ? `${currentExercise.defaultRepRange[0]}-${currentExercise.defaultRepRange[1]}` : "10"} reps at {loggedWeight} kg
            </p>
          </div>
        </div>

        {/* Set Progress Indicators */}
        <div className="flex items-center gap-2">
          {Array.from({ length: totalSets }).map((_, idx) => {
            const isDone = idx + 1 < currentSet;
            const isCurrent = idx + 1 === currentSet;

            return (
              <div
                key={idx}
                className={`flex-1 h-9 rounded-xl border flex items-center justify-center font-bold text-xs transition-all ${
                  isDone
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                    : isCurrent
                    ? "bg-[#38bdf8]/20 border-[#38bdf8] text-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.3)]"
                    : "bg-[#151923] border-white/10 text-white/30"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : `Set ${idx + 1}`}
              </div>
            );
          })}
        </div>

        {/* Rep & Weight Controls */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#13161c] border border-white/10 p-3 rounded-2xl flex items-center justify-between">
            <button
              onClick={() => setLoggedReps(Math.max(1, loggedReps - 1))}
              className="w-8 h-8 rounded-lg bg-white/10 font-black text-lg flex items-center justify-center hover:bg-white/20 text-white"
            >
              -
            </button>
            <div className="text-center">
              <span className="text-lg font-black text-white">{loggedReps}</span>
              <span className="text-[10px] text-white/50 block font-bold uppercase">Reps</span>
            </div>
            <button
              onClick={() => setLoggedReps(loggedReps + 1)}
              className="w-8 h-8 rounded-lg bg-white/10 font-black text-lg flex items-center justify-center hover:bg-white/20 text-white"
            >
              +
            </button>
          </div>

          <div className="bg-[#13161c] border border-white/10 p-3 rounded-2xl flex items-center justify-between">
            <button
              onClick={() => setLoggedWeight(Math.max(0, loggedWeight - 2.5))}
              className="w-8 h-8 rounded-lg bg-white/10 font-black text-lg flex items-center justify-center hover:bg-white/20 text-white"
            >
              -
            </button>
            <div className="text-center">
              <span className="text-lg font-black text-white">{loggedWeight}</span>
              <span className="text-[10px] text-white/50 block font-bold uppercase">kg</span>
            </div>
            <button
              onClick={() => setLoggedWeight(loggedWeight + 2.5)}
              className="w-8 h-8 rounded-lg bg-white/10 font-black text-lg flex items-center justify-center hover:bg-white/20 text-white"
            >
              +
            </button>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={handleLogSet}
          className="w-full bg-[#38bdf8] hover:bg-[#0284c7] text-slate-950 font-black py-4 rounded-2xl text-base tracking-wider shadow-[0_0_25px_rgba(56,189,248,0.4)] transition-all flex items-center justify-center gap-2 active:scale-98"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          LOG SET {currentSet} OF {totalSets}
        </button>

        {/* Tabs: History / Form Notes / Alternatives */}
        <div className="border-t border-white/10 pt-3">
          <div className="flex items-center gap-4 border-b border-white/10 pb-2">
            <button
              onClick={() => setActiveTab("history")}
              className={`text-xs font-bold transition-colors ${
                activeTab === "history" ? "text-[#38bdf8] border-b-2 border-[#38bdf8] pb-1" : "text-white/50 hover:text-white"
              }`}
            >
              History
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className={`text-xs font-bold transition-colors ${
                activeTab === "notes" ? "text-[#38bdf8] border-b-2 border-[#38bdf8] pb-1" : "text-white/50 hover:text-white"
              }`}
            >
              Form Notes
            </button>
            <button
              onClick={() => setActiveTab("alternatives")}
              className={`text-xs font-bold transition-colors ${
                activeTab === "alternatives" ? "text-[#38bdf8] border-b-2 border-[#38bdf8] pb-1" : "text-white/50 hover:text-white"
              }`}
            >
              Alternatives
            </button>
          </div>

          <div className="py-3 text-xs text-white/70">
            {activeTab === "history" && (
              <div className="space-y-1.5">
                <p className="text-white/40 text-[11px]">Last session performance:</p>
                <div className="bg-[#13161c] p-2.5 rounded-xl flex items-center justify-between border border-white/5">
                  <span>{totalSets} sets × 10 reps @ {loggedWeight} kg</span>
                  <span className="text-emerald-400 font-bold">+2.5 kg PR</span>
                </div>
              </div>
            )}
            {activeTab === "notes" && (
              <ul className="list-disc pl-4 space-y-1 text-white/80">
                {currentExercise.instructions.map((inst, i) => (
                  <li key={i}>{inst}</li>
                ))}
              </ul>
            )}
            {activeTab === "alternatives" && (
              <div className="space-y-2">
                <p className="text-white/50 text-[11px]">Graph-ranked equivalent family substitutes:</p>
                <div className="flex gap-2 overflow-x-auto">
                  {Object.values(EXERCISE_GRAPH)
                    .filter((e) => e.familyId === currentExercise.familyId && e.id !== currentExercise.id)
                    .map((alt) => (
                      <button
                        key={alt.id}
                        onClick={() => {
                          const updated = [...workoutRoutine];
                          updated[currentIndex] = alt;
                          setWorkoutRoutine(updated);
                          setActiveNotification(`Swapped to ${alt.name}`);
                          setTimeout(() => setActiveNotification(null), 3000);
                        }}
                        className="bg-[#191f2c] border border-white/10 px-3 py-1.5 rounded-lg text-xs font-bold text-[#38bdf8] hover:bg-white/10 shrink-0"
                      >
                        {alt.name}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rest Timer Modal Overlay */}
      {isResting && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fadeIn">
          <p className="text-xs font-bold uppercase tracking-widest text-[#38bdf8]">Rest & Recover</p>
          <div className="text-7xl font-black font-mono text-white my-6 tracking-tight">
            {restTimer}s
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setRestTimer((prev) => prev + 30)}
              className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white hover:bg-white/20 transition-colors"
            >
              +30 Seconds
            </button>
            <button
              onClick={handleSkipRest}
              className="px-6 py-2.5 rounded-xl bg-[#38bdf8] text-slate-950 text-xs font-black hover:bg-[#0284c7] transition-colors"
            >
              Skip Rest
            </button>
          </div>
        </div>
      )}

      {/* Interactive Adaptation Modal */}
      {showAdaptationModal && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-[#38bdf8]">
                <Zap className="w-5 h-5 fill-current" />
                <h3 className="font-black text-base text-white">Adaptive Exercise Engine</h3>
              </div>
              <button onClick={() => setShowAdaptationModal(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            <p className="text-xs text-white/60 leading-relaxed">
              Select an adaptation trigger to let Lifeify AI recalculate the optimal exercise substitution using the exercise relationship graph:
            </p>

            <div className="space-y-2">
              <button
                onClick={() => triggerAdaptation("EQUIPMENT_UNAVAILABLE")}
                className="w-full p-3 rounded-xl bg-[#191f2c] border border-white/10 text-left hover:border-[#38bdf8] transition-colors"
              >
                <div className="font-bold text-xs text-white">⚡ Equipment Adaptation</div>
                <div className="text-[10px] text-white/50">Adapt exercise to available dumbbells/bodyweight</div>
              </button>

              <button
                onClick={() => triggerAdaptation("PERFORMANCE_STAGNATION")}
                className="w-full p-3 rounded-xl bg-[#191f2c] border border-white/10 text-left hover:border-[#38bdf8] transition-colors"
              >
                <div className="font-bold text-xs text-white">📈 Performance Plateau Adaptation</div>
                <div className="text-[10px] text-white/50">Swap movement family member to break stagnation</div>
              </button>

              <button
                onClick={() => triggerAdaptation("RECOVERY_LOW")}
                className="w-full p-3 rounded-xl bg-[#191f2c] border border-white/10 text-left hover:border-[#38bdf8] transition-colors"
              >
                <div className="font-bold text-xs text-white">🧘 Recovery-Aware Adaptation</div>
                <div className="text-[10px] text-white/50">Swap heavy compound to lower-load variation</div>
              </button>

              <button
                onClick={() => triggerAdaptation("SAFETY_PAIN_REPORT", "shoulders")}
                className="w-full p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-left hover:bg-rose-500/20 transition-colors"
              >
                <div className="font-bold text-xs text-rose-400">🚨 Safety / Pain Report Override</div>
                <div className="text-[10px] text-rose-300/70">Trigger safety override flow with medical advice</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safety Override Notice Modal */}
      {showSafetyModal && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#181216] border border-rose-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <div className="w-14 h-14 bg-rose-500/20 border border-rose-500/50 rounded-full flex items-center justify-center mx-auto text-rose-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h3 className="font-black text-lg text-white">Safety & Comfort Override</h3>
            <p className="text-xs text-rose-200/80 leading-relaxed">
              {showSafetyModal}
            </p>
            <button
              onClick={() => setShowSafetyModal(null)}
              className="w-full bg-rose-500 text-white py-3 rounded-xl font-bold text-sm hover:bg-rose-600 transition-colors"
            >
              Understand & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
