"use client";

import React, { useState } from "react";
import { createFitnessPlanAction } from "@/lib/actions/fitness";
import { WorkoutDay } from "@/lib/rules/domains/fitness";
import { PlayfulFitnessOnboarding, FitnessProfileData } from "@/components/fitness/playful-onboarding";
import { ImmersiveWorkoutPlayer3D } from "@/components/fitness/immersive-workout-player-3d";
import { EXERCISE_LIBRARY } from "@/lib/fitness/exercise-data";
import { 
  Dumbbell, Flame, Zap, CheckCircle2, ChevronRight, Clock, Target, Calendar, 
  Trophy, User, Activity, Settings, MessageSquare, Layers, Plus, Award, Shield, Sparkles, Filter
} from "lucide-react";

export function FitnessClient({
  plan,
}: {
  plan: {
    id: string;
    goal: string;
    fitnessLevel: string;
    daysPerWeek: number;
    minutesPerSession: number;
    generatedSchedule: WorkoutDay[];
  } | null;
}) {
  const [showOnboarding, setShowOnboarding] = useState(!plan);
  const [activeTab, setActiveTab] = useState<"workout" | "challenges" | "bodyscan" | "planning" | "profile">("workout");
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [userProfile, setUserProfile] = useState<FitnessProfileData | null>(null);
  
  // Integrated Workout Player state
  const [showWorkoutPlayer, setShowWorkoutPlayer] = useState(false);
  const [activeExerciseId, setActiveExerciseId] = useState<string | undefined>(undefined);

  // Dynamic Daily Workout Schedules
  const dailySchedules = [
    {
      title: "Chest & Triceps",
      dayName: "Day 1 (Push Heavy)",
      frontTarget: true,
      backTarget: false,
      exercises: [
        EXERCISE_LIBRARY["incline-bench"] || { id: "incline-bench", name: "Incline Bench Press", category: "Chest", defaultWeightKg: 72, defaultReps: "8", defaultSets: 5 },
        EXERCISE_LIBRARY["dumbbell-bench"] || { id: "dumbbell-bench", name: "Dumbbell Bench Press", category: "Chest", defaultWeightKg: 27, defaultReps: "10", defaultSets: 4 },
        EXERCISE_LIBRARY["tricep-extension"] || { id: "tricep-extension", name: "One Arm Lying Dumbbell Tricep Extension", category: "Arms", defaultWeightKg: 9, defaultReps: "10", defaultSets: 4 },
        EXERCISE_LIBRARY["rope-extension"] || { id: "rope-extension", name: "Cable Rope Tricep Extension", category: "Arms", defaultWeightKg: 14, defaultReps: "12", defaultSets: 4 },
        EXERCISE_LIBRARY["side-bend"] || { id: "side-bend", name: "Dumbbell Side Bend", category: "Core", defaultWeightKg: 16, defaultReps: "15", defaultSets: 4 },
      ]
    },
    {
      title: "Back & Biceps",
      dayName: "Day 2 (Pull Hypertrophy)",
      frontTarget: false,
      backTarget: true,
      exercises: [
        EXERCISE_LIBRARY["barbell-row"] || { id: "barbell-row", name: "Bent-Over Barbell Row", category: "Back", defaultWeightKg: 60, defaultReps: "10", defaultSets: 4 },
        EXERCISE_LIBRARY["lat-pulldown"] || { id: "lat-pulldown", name: "Cable Lat Pulldown", category: "Back", defaultWeightKg: 55, defaultReps: "12", defaultSets: 4 },
        EXERCISE_LIBRARY["dumbbell-row"] || { id: "dumbbell-row", name: "Single-Arm Dumbbell Row", category: "Back", defaultWeightKg: 24, defaultReps: "10", defaultSets: 4 },
        EXERCISE_LIBRARY["bicep-curl"] || { id: "bicep-curl", name: "Standing Dumbbell Bicep Curl", category: "Arms", defaultWeightKg: 14, defaultReps: "12", defaultSets: 4 },
        EXERCISE_LIBRARY["hammer-curl"] || { id: "hammer-curl", name: "Rope Hammer Curl", category: "Arms", defaultWeightKg: 16, defaultReps: "12", defaultSets: 4 },
      ]
    },
    {
      title: "Legs & Glutes",
      dayName: "Day 3 (Lower Body)",
      frontTarget: true,
      backTarget: true,
      exercises: [
        EXERCISE_LIBRARY["barbell-squat"] || { id: "barbell-squat", name: "Barbell Back Squat", category: "Legs", defaultWeightKg: 85, defaultReps: "8", defaultSets: 4 },
        EXERCISE_LIBRARY["romanian-deadlift"] || { id: "romanian-deadlift", name: "Romanian Deadlift", category: "Legs", defaultWeightKg: 70, defaultReps: "10", defaultSets: 4 },
        EXERCISE_LIBRARY["leg-press"] || { id: "leg-press", name: "45° Leg Press", category: "Legs", defaultWeightKg: 140, defaultReps: "12", defaultSets: 4 },
        EXERCISE_LIBRARY["leg-curl"] || { id: "leg-curl", name: "Lying Leg Curl", category: "Legs", defaultWeightKg: 40, defaultReps: "12", defaultSets: 4 },
        EXERCISE_LIBRARY["calf-raise"] || { id: "calf-raise", name: "Standing Calf Raise", category: "Legs", defaultWeightKg: 50, defaultReps: "15", defaultSets: 4 },
      ]
    }
  ];

  const currentSchedule = dailySchedules[selectedDayIndex % dailySchedules.length];

  const handleOnboardingComplete = async (data: FitnessProfileData) => {
    setUserProfile(data);
    const goalMap: Record<string, "weight_loss" | "muscle_gain" | "cardiovascular" | "mobility"> = {
      muscle_gain: "muscle_gain",
      fat_loss: "weight_loss",
      general_health: "cardiovascular",
      mobility: "mobility",
    };
    await createFitnessPlanAction({
      goal: goalMap[data.primaryGoal] || "muscle_gain",
      fitnessLevel: data.fitnessLevel as any,
      daysPerWeek: data.availableDays || 5,
      minutesPerSession: data.availableMinutes || 45,
    });
    setShowOnboarding(false);
  };

  const handleStartWorkout = (exerciseId?: string) => {
    setActiveExerciseId(exerciseId || currentSchedule.exercises[0]?.id);
    setShowWorkoutPlayer(true);
  };

  if (showOnboarding) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl animate-fadeIn overflow-y-auto">
        <PlayfulFitnessOnboarding
          onComplete={handleOnboardingComplete}
          onClose={plan ? () => setShowOnboarding(false) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-md mx-auto pb-32 text-white bg-[#0a0d14] min-h-screen relative font-sans">
      
      {/* Integrated Workout Player Modal */}
      {showWorkoutPlayer && (
        <div className="fixed inset-0 z-50 bg-[#020817] animate-fadeIn">
          <ImmersiveWorkoutPlayer3D
            initialExerciseId={activeExerciseId}
            onClose={() => setShowWorkoutPlayer(false)}
          />
        </div>
      )}

      {/* ── Top Header ── */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#1c2230] border border-white/20 flex items-center justify-center font-bold text-sm text-[#38bdf8]">
            {userProfile?.name ? userProfile.name.charAt(0) : "O"}
          </div>
          <div>
            <span className="text-[11px] text-white/50 block font-medium">Good afternoon,</span>
            <span className="text-base font-black text-white">{userProfile?.name || "Ohm"}.</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowOnboarding(true)}
            className="p-2.5 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── 1. WORKOUT TAB ── */}
      {activeTab === "workout" && (
        <div className="space-y-5 px-4 animate-fadeIn">
          {/* Daily Schedule Selector */}
          <div className="flex items-center justify-between bg-[#13161c] p-2 rounded-2xl border border-white/10">
            {dailySchedules.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedDayIndex(idx)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedDayIndex === idx
                    ? "bg-[#38bdf8] text-slate-950 font-black shadow-md scale-105"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {s.dayName.split(" ")[0]} {s.dayName.split(" ")[1]}
              </button>
            ))}
          </div>

          {/* Anatomical Human Body Focus Silhouettes Card */}
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-5 relative overflow-hidden">
            <div className="flex justify-around items-center my-2">
              {/* Front Silhouette */}
              <div className="text-center">
                <span className="text-[10px] font-bold text-white/40 block mb-2">FRONT TARGETS</span>
                <svg width="85" height="150" viewBox="0 0 100 200" className="mx-auto drop-shadow-[0_0_10px_rgba(56,189,248,0.3)]">
                  <circle cx="50" cy="20" r="14" fill="#1e293b" />
                  <rect x="35" y="38" width="30" height="22" rx="4" fill={currentSchedule.frontTarget ? "#38bdf8" : "#1e293b"} />
                  <rect x="35" y="62" width="30" height="20" rx="4" fill={currentSchedule.frontTarget ? "#38bdf8" : "#1e293b"} />
                  <rect x="18" y="42" width="14" height="40" rx="4" fill={currentSchedule.frontTarget ? "#38bdf8" : "#1e293b"} />
                  <rect x="68" y="42" width="14" height="40" rx="4" fill={currentSchedule.frontTarget ? "#38bdf8" : "#1e293b"} />
                  <rect x="32" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                  <rect x="52" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                </svg>
              </div>

              {/* Back Silhouette */}
              <div className="text-center">
                <span className="text-[10px] font-bold text-white/40 block mb-2">BACK TARGETS</span>
                <svg width="85" height="150" viewBox="0 0 100 200" className="mx-auto drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                  <circle cx="50" cy="20" r="14" fill="#1e293b" />
                  <rect x="35" y="38" width="30" height="45" rx="6" fill={currentSchedule.backTarget ? "#a855f7" : "#1e293b"} />
                  <rect x="18" y="42" width="14" height="40" rx="4" fill={currentSchedule.backTarget ? "#a855f7" : "#1e293b"} />
                  <rect x="68" y="42" width="14" height="40" rx="4" fill={currentSchedule.backTarget ? "#a855f7" : "#1e293b"} />
                  <rect x="32" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                  <rect x="52" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                </svg>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/10">
              <button className="flex-1 bg-[#1c2230] border border-white/10 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors">
                <Filter className="w-3.5 h-3.5 text-[#38bdf8]" />
                Equipment
              </button>
              <button className="flex-1 bg-[#1c2230] border border-white/10 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors">
                <Plus className="w-3.5 h-3.5 text-[#38bdf8]" />
                Muscle Groups
              </button>
            </div>
          </div>

          {/* Today's Exercises List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-white">{currentSchedule.exercises.length} Exercises Today</h3>
              <span className="text-xs text-[#38bdf8] font-bold">{currentSchedule.title}</span>
            </div>

            {currentSchedule.exercises.map((ex) => (
              <div
                key={ex.id}
                onClick={() => handleStartWorkout(ex.id)}
                className="bg-[#13161c] border border-white/10 hover:border-[#38bdf8]/50 p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1c2230] flex items-center justify-center text-xl font-bold border border-white/5 group-hover:scale-105 transition-transform">
                    {ex.category === "Chest" ? "🏋️" : ex.category === "Arms" ? "💪" : ex.category === "Back" ? "🚣" : ex.category === "Legs" ? "🦵" : "⚙️"}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white group-hover:text-[#38bdf8] transition-colors">{ex.name}</h4>
                    <p className="text-xs text-white/50 font-medium">
                      {ex.defaultWeightKg || 25} kg × {ex.defaultReps || "10"} reps × {ex.defaultSets || 4} sets
                    </p>
                  </div>
                </div>
                <div className="text-xs font-bold text-[#38bdf8] bg-[#38bdf8]/10 px-2.5 py-1 rounded-lg border border-[#38bdf8]/20 flex items-center gap-1 group-hover:bg-[#38bdf8] group-hover:text-slate-950 transition-colors">
                  <span>3D View</span>
                  <ChevronRight size={12} />
                </div>
              </div>
            ))}
          </div>

          {/* Primary Action Button: START WORKOUT */}
          <button
            onClick={() => handleStartWorkout()}
            className="w-full bg-[#38bdf8] hover:bg-[#0284c7] text-slate-950 font-black py-4.5 rounded-2xl text-base tracking-wider shadow-[0_0_30px_rgba(56,189,248,0.4)] transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-5 h-5 fill-current" />
            START WORKOUT
          </button>
        </div>
      )}
    </div>
  );
}