"use client";

import React, { useState } from "react";
import { createFitnessPlanAction } from "@/lib/actions/fitness";
import { WorkoutDay } from "@/lib/rules/domains/fitness";
import { PlayfulFitnessOnboarding, FitnessProfileData } from "@/components/fitness/playful-onboarding";
import { EXERCISE_LIBRARY } from "@/lib/fitness/exercise-data";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [showOnboarding, setShowOnboarding] = useState(!plan);

  // Active Tab state: Workout | Challenges | BodyScan | Planning | Profile
  const [activeTab, setActiveTab] = useState<"workout" | "challenges" | "bodyscan" | "planning" | "profile">("workout");

  // Modals & Chat Drawer state
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showAIChatDrawer, setShowAIChatDrawer] = useState(false);
  const [userProfile, setUserProfile] = useState<FitnessProfileData | null>(null);

  // Today's active routine exercises
  const todayExercises = [
    EXERCISE_LIBRARY["incline-bench"],
    EXERCISE_LIBRARY["dumbbell-bench"],
    EXERCISE_LIBRARY["tricep-extension"],
    EXERCISE_LIBRARY["rope-extension"],
    EXERCISE_LIBRARY["side-bend"],
  ].filter(Boolean);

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
            onClick={() => setShowAIChatDrawer(true)}
            className="p-2.5 rounded-full bg-[#38bdf8]/10 border border-[#38bdf8]/30 text-[#38bdf8] hover:bg-[#38bdf8]/20 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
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
          {/* Anatomical Human Body Focus Silhouettes Card (Matching Reference Video) */}
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-5 relative overflow-hidden">
            <div className="flex justify-around items-center my-2">
              {/* Front Silhouette */}
              <div className="text-center">
                <span className="text-[10px] font-bold text-white/40 block mb-2">FRONT TARGETS</span>
                <svg width="85" height="150" viewBox="0 0 100 200" className="mx-auto drop-shadow-[0_0_10px_rgba(56,189,248,0.3)]">
                  <circle cx="50" cy="20" r="14" fill="#1e293b" />
                  <rect x="35" y="38" width="30" height="22" rx="4" fill="#38bdf8" />
                  <rect x="35" y="62" width="30" height="20" rx="4" fill="#38bdf8" />
                  <rect x="18" y="42" width="14" height="40" rx="4" fill="#38bdf8" />
                  <rect x="68" y="42" width="14" height="40" rx="4" fill="#38bdf8" />
                  <rect x="32" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                  <rect x="52" y="88" width="16" height="70" rx="6" fill="#1e293b" />
                </svg>
              </div>

              {/* Back Silhouette */}
              <div className="text-center">
                <span className="text-[10px] font-bold text-white/40 block mb-2">BACK TARGETS</span>
                <svg width="85" height="150" viewBox="0 0 100 200" className="mx-auto drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                  <circle cx="50" cy="20" r="14" fill="#1e293b" />
                  <rect x="35" y="38" width="30" height="45" rx="6" fill="#a855f7" />
                  <rect x="18" y="42" width="14" height="40" rx="4" fill="#a855f7" />
                  <rect x="68" y="42" width="14" height="40" rx="4" fill="#a855f7" />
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
              <h3 className="font-black text-lg text-white">5 Exercises Today</h3>
              <span className="text-xs text-white/50 font-medium">Chest & Triceps</span>
            </div>

            {todayExercises.map((ex, idx) => (
              <div key={ex.id} className="bg-[#13161c] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1c2230] flex items-center justify-center text-xl font-bold border border-white/5">
                    {ex.category === "Chest" ? "🏋️" : ex.category === "Arms" ? "💪" : "⚙️"}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{ex.name}</h4>
                    <p className="text-xs text-white/50 font-medium">
                      {ex.defaultWeightKg || 25} kg × {ex.defaultReps || 10} reps × {ex.defaultSets || 4} sets
                    </p>
                  </div>
                </div>
                <div className="text-white/40 hover:text-white cursor-pointer px-2">•••</div>
              </div>
            ))}
          </div>

          {/* Primary Action Button: START WORKOUT */}
          <button
            onClick={() => router.push("/fitness-player")}
            className="w-full bg-[#38bdf8] hover:bg-[#0284c7] text-slate-950 font-black py-4.5 rounded-2xl text-base tracking-wider shadow-[0_0_30px_rgba(56,189,248,0.4)] transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-5 h-5 fill-current" />
            START WORKOUT
          </button>
        </div>
      )}

      {/* ── 2. CHALLENGES TAB (Matching Video 1) ── */}
      {activeTab === "challenges" && (
        <div className="space-y-5 px-4 animate-fadeIn">
          <div>
            <h2 className="text-2xl font-black text-white">Challenges</h2>
            <p className="text-xs text-white/50">Push your limits with global community challenges.</p>
          </div>

          {/* Back to Sweat Challenge Card */}
          <div className="bg-[#13161c] border border-white/10 rounded-3xl overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-blue-600/30 via-purple-600/20 to-transparent relative">
              <div className="inline-flex bg-amber-500/20 border border-amber-500/40 px-3 py-1 rounded-full text-amber-400 font-extrabold text-xs mb-3">
                💰 $450 Prize Pool
              </div>
              <h3 className="text-2xl font-black text-white">Back to Sweat Challenge</h3>
              <p className="text-xs text-white/70 mt-1">Sep 8 • 30 days • 470 participants</p>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-white/70 leading-relaxed">
                Ready for a reset? Build your routine back one workout at a time with our 30-day challenge.
              </p>

              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 font-bold">30-day challenge</span>
                <span className="text-[10px] bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 font-bold">full body</span>
                <span className="text-[10px] bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 font-bold">consistency</span>
              </div>

              <button
                onClick={() => setShowChallengeModal(true)}
                className="w-full bg-[#38bdf8] text-slate-950 font-black py-3.5 rounded-xl text-sm"
              >
                Join Challenge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 3. BODYSCAN TAB (Matching Video 1) ── */}
      {activeTab === "bodyscan" && (
        <div className="space-y-5 px-4 animate-fadeIn">
          <div>
            <h2 className="text-2xl font-black text-white">Track Progress with BodyScan</h2>
            <p className="text-xs text-white/50">Clinical body composition & measurement logger.</p>
          </div>

          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-[#38bdf8]/20 border border-[#38bdf8]/40 rounded-full flex items-center justify-center mx-auto text-[#38bdf8]">
              <Activity className="w-8 h-8" />
            </div>

            <div className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold px-3 py-1 rounded-full">
              Validation paper published in European Journal of Clinical Medicine
            </div>

            <div className="grid grid-cols-2 gap-3 text-left pt-2">
              <div className="bg-[#191d27] p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-white/40 font-bold block">BODY FAT</span>
                <span className="text-lg font-black text-[#38bdf8]">15.4%</span>
              </div>
              <div className="bg-[#191d27] p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-white/40 font-bold block">LEAN MASS</span>
                <span className="text-lg font-black text-emerald-400">77.5%</span>
              </div>
            </div>

            <button className="w-full bg-[#38bdf8] text-slate-950 font-black py-3.5 rounded-xl text-sm">
              Start BodyScan Assessment
            </button>
          </div>
        </div>
      )}

      {/* ── 4. PLANNING TAB (Matching Video 1 & 2) ── */}
      {activeTab === "planning" && (
        <div className="space-y-5 px-4 animate-fadeIn">
          <div>
            <h2 className="text-2xl font-black text-white">Routine Planning</h2>
            <p className="text-xs text-white/50">Manage split, parameters, and AI randomness.</p>
          </div>

          {/* Routine Days Split */}
          <div className="space-y-2">
            <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Routine Split</p>
            {[
              { day: "Day 1", tags: ["Chest", "Triceps", "Abs"] },
              { day: "Day 2", tags: ["Back", "Biceps", "Abs"] },
              { day: "Day 3", tags: ["Legs", "Shoulders"] }
            ].map((d) => (
              <div key={d.day} className="bg-[#13161c] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-white">{d.day}</span>
                  <div className="flex gap-1.5 mt-1">
                    {d.tags.map((t) => (
                      <span key={t} className="text-[10px] bg-[#38bdf8]/10 text-[#38bdf8] font-bold px-2 py-0.5 rounded-md">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-white/40">≡</span>
              </div>
            ))}
          </div>

          {/* Training Parameters Table */}
          <div className="bg-[#13161c] border border-white/10 rounded-2xl p-4 space-y-3">
            <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Parameters</p>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/60">Duration</span>
                <span className="font-bold text-white">40 min</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/60">Objective</span>
                <span className="font-bold text-emerald-400">Calorie Burning</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/60">Rep Ranges</span>
                <span className="font-bold text-[#38bdf8]">High Rep</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/60">Weekly Goal</span>
                <span className="font-bold text-white">5x a week</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-white/60">Rest Timer</span>
                <span className="font-bold text-white">30ss - 1min</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 5. PROFILE TAB (Matching Video 2) ── */}
      {activeTab === "profile" && (
        <div className="space-y-5 px-4 animate-fadeIn">
          <div>
            <h2 className="text-2xl font-black text-white">User Profile</h2>
          </div>

          <div className="bg-[#13161c] border border-white/10 p-5 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#38bdf8]/20 border border-[#38bdf8] flex items-center justify-center font-black text-xl text-[#38bdf8]">
                {userProfile?.name ? userProfile.name.charAt(0) : "O"}
              </div>
              <div>
                <h3 className="font-black text-lg text-white">{userProfile?.name || "Ohm"}</h3>
                <p className="text-xs text-white/50">Target: {userProfile?.targetWeightKg || 70} kg</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-[#191d27] p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-white/50 font-bold block">STREAK</span>
                <span className="text-xl font-black text-amber-400">12 Days</span>
              </div>
              <div className="bg-[#191d27] p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-white/50 font-bold block">TOTAL VOLUME</span>
                <span className="text-xl font-black text-emerald-400">16,891 kg</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 5-Item Bottom Navigation Bar (Matching Reference Videos) ── */}
      <div className="fixed bottom-0 inset-x-0 max-w-md mx-auto z-40 bg-[#0d1017]/95 backdrop-blur-xl border-t border-white/10 px-3 py-2 flex items-center justify-between">
        {[
          { id: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
          { id: "challenges", label: "Challenges", icon: <Trophy className="w-4 h-4" /> },
          { id: "workout", label: "Workout", icon: <Dumbbell className="w-4 h-4" /> },
          { id: "bodyscan", label: "BodyScan", icon: <Activity className="w-4 h-4" /> },
          { id: "planning", label: "Planning", icon: <Calendar className="w-4 h-4" /> },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all ${
                active ? "text-[#38bdf8] font-black scale-105" : "text-white/40 hover:text-white"
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* AI Coach Chat Drawer ("Kai") */}
      {showAIChatDrawer && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col justify-end">
          <div className="bg-[#13161c] border-t border-white/10 rounded-t-3xl p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#38bdf8]" />
                <h3 className="font-black text-base text-white">Meet Kai, Your AI Trainer</h3>
              </div>
              <button onClick={() => setShowAIChatDrawer(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            <div className="space-y-2">
              {["Answer your questions", "Change your workout plan", "Log foods for you", "Check your recovery"].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => alert(`AI Assistant: "${prompt}" feature activated.`)}
                  className="w-full bg-[#191d27] border border-white/10 p-3 rounded-xl text-left text-xs font-bold text-white hover:border-[#38bdf8] transition-colors flex items-center justify-between"
                >
                  <span>{prompt}</span>
                  <ChevronRight className="w-4 h-4 text-white/40" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Back to Sweat Challenge Modal */}
      {showChallengeModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-white">Back to Sweat Challenge</h3>
              <button onClick={() => setShowChallengeModal(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            <div className="space-y-2 text-xs text-white/70">
              <p>🏆 <strong>1st Place:</strong> $250 Gift Card + Lifetime FitnessAI Sub</p>
              <p>🥈 <strong>2nd Place:</strong> 1-Year FitnessAI Sub + Silver Badge</p>
              <p>🥉 <strong>3rd Place:</strong> Official T-Shirt + Bronze Badge</p>
            </div>

            <button
              onClick={() => {
                alert("You have joined the Back to Sweat Challenge!");
                setShowChallengeModal(false);
              }}
              className="w-full bg-[#38bdf8] text-slate-950 py-3.5 rounded-xl font-black text-sm"
            >
              Confirm & Join Challenge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
