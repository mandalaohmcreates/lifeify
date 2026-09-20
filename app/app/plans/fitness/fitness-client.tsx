"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { WorkoutPlayer } from "@/components/fitness/workout-player";
import { GLTFExerciseViewer } from "@/components/fitness/3d/gltf-exercise-viewer";

export interface FitnessClientProps {
  initialProfile: any;
  initialProgram: any;
  initialExercises: any[];
  user: any;
}

type TabType = "home" | "workout" | "exercises" | "nutrition" | "progress" | "coach" | "profile";

export function FitnessClient({
  initialProfile,
  initialProgram,
  initialExercises,
  user,
}: FitnessClientProps) {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [profile, setProfile] = useState(initialProfile);
  const [program, setProgram] = useState(initialProgram);
  const [exercises, setExercises] = useState(initialExercises);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("");
  const [selectedEq, setSelectedEq] = useState("");
  const [selectedExDetail, setSelectedExDetail] = useState<any | null>(null);

  // Active Workout Player modal state
  const [activeWorkout, setActiveWorkout] = useState<any | null>(null);

  // AI Coach Chat state
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "model"; content: string }[]>([
    {
      role: "model",
      content: `Hello ${user?.name || "Athlete"}! I'm your Lifeify AI Fitness Coach. I can analyze your workouts, adapt your training plan, compute progressive overload, or explain exercise form. How can I coach you today?`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Nutrition state
  const [foodLogs, setFoodLogs] = useState<any[]>([]);
  const [waterMl, setWaterMl] = useState(1500);

  // Filter exercises
  const filteredExercises = exercises.filter((ex) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQ = !q || ex.canonicalName?.toLowerCase().includes(q) || ex.displayName?.toLowerCase().includes(q);
    const matchesM = !selectedMuscle || ex.primaryMuscles?.some((m: string) => m.toLowerCase().includes(selectedMuscle.toLowerCase()));
    const matchesEq = !selectedEq || ex.equipment?.some((e: string) => e.toLowerCase().includes(selectedEq.toLowerCase()));
    return matchesQ && matchesM && matchesEq;
  });

  const handleStartWorkout = () => {
    const currentWeekWorkouts = program?.phases?.[0]?.weeks?.[0]?.workoutsJson
      ? JSON.parse(program.phases[0].weeks[0].workoutsJson)
      : [
          {
            name: "Upper Body Hypertrophy",
            focus: "Chest, Back & Arms",
            estimatedMinutes: 45,
            exercises: [
              { exerciseId: "incline-bench", name: "Incline Bench Press", sets: 4, reps: "8-10", restSeconds: 60, postureCue: "Keep upper back pinned to bench; elbows at 45° angle." },
              { exerciseId: "barbell-row", name: "Bent-Over Barbell Row", sets: 4, reps: "10-12", restSeconds: 60, postureCue: "Neutral spine alignment; do not jerk torso upward." },
              { exerciseId: "lat-pulldown", name: "Cable Lat Pulldown", sets: 3, reps: "12-15", restSeconds: 60, postureCue: "Depress shoulder blades before initiating pull." },
              { exerciseId: "cable-rope-tricep-extension", name: "Cable Rope Tricep Extension", sets: 3, reps: "12-15", restSeconds: 45, postureCue: "Keep elbows pinned at sides; flare rope handles at bottom." },
            ],
          },
        ];

    const todayWorkout = currentWeekWorkouts[0];
    setActiveWorkout(todayWorkout);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/fitness-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: chatMessages,
        }),
      });

      if (!res.ok) throw new Error("Chat failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let modelRes = "";

      if (reader) {
        setChatMessages((prev) => [...prev, { role: "model", content: "" }]);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          modelRes += decoder.decode(value, { stream: true });
          setChatMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "model", content: modelRes };
            return updated;
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider">
              LIFEIFY AI FITNESS COACH
            </span>
            <span className="text-xs text-white/50">• {profile?.fitnessLevel || "Intermediate"} Level</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            {profile?.primaryGoal ? `${profile.primaryGoal.toUpperCase()} SYSTEM` : "PERSONALIZED FITNESS COACH"}
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            {program?.title || "12-Week Periodized AI Program Active"}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleStartWorkout}
            className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
          >
            <span>▶ START TODAY'S WORKOUT</span>
          </button>
          {!profile && (
            <Link
              href="/app/plans/fitness/onboarding"
              className="px-4 py-3 rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-500/30 font-bold text-xs"
            >
              ⚙️ Onboarding Setup
            </Link>
          )}
        </div>
      </div>

      {/* 7-Tab Sub-Navigation Hub */}
      <div className="flex items-center gap-1.5 bg-surface p-1.5 rounded-2xl border border-line overflow-x-auto">
        {[
          { id: "home", label: "Home", emoji: "🏠" },
          { id: "workout", label: "Workout", emoji: "🏋️" },
          { id: "exercises", label: "Exercises", emoji: "📚" },
          { id: "nutrition", label: "Nutrition", emoji: "🥗" },
          { id: "progress", label: "Progress", emoji: "📈" },
          { id: "coach", label: "AI Coach", emoji: "🤖" },
          { id: "profile", label: "Profile", emoji: "⚙️" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as TabType)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === t.id
                ? "bg-primary text-white shadow-md scale-102"
                : "text-ink-soft hover:bg-surface-subtle hover:text-ink"
            }`}
          >
            <span>{t.emoji}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: HOME */}
      {activeTab === "home" && (
        <div className="space-y-6">
          {/* Today's Workout Feature Card */}
          <div className="bg-surface rounded-3xl p-6 border border-line shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-primary uppercase tracking-wider">
                TODAY'S SCHEDULED WORKOUT
              </span>
              <span className="text-xs font-bold text-ink-muted">⏱️ Est. 45 Mins</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-ink">Upper Body Hypertrophy</h2>
                <p className="text-xs text-ink-muted mt-0.5">Focus: Chest, Back, Shoulders & Arms • 4 Exercises</p>
              </div>
              <button
                onClick={handleStartWorkout}
                className="px-6 py-3 bg-primary text-white font-black rounded-2xl shadow-md hover:bg-primary-dark transition-all text-xs"
              >
                START WORKOUT →
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-line/60">
              <div className="bg-surface-subtle p-3 rounded-2xl border border-line">
                <p className="text-[10px] font-bold uppercase text-ink-muted">Workout Streak</p>
                <p className="text-lg font-black text-amber-500 mt-0.5">🔥 5 Days</p>
              </div>
              <div className="bg-surface-subtle p-3 rounded-2xl border border-line">
                <p className="text-[10px] font-bold uppercase text-ink-muted">Weekly Goal</p>
                <p className="text-lg font-black text-primary mt-0.5">3 / 4 Done</p>
              </div>
              <div className="bg-surface-subtle p-3 rounded-2xl border border-line">
                <p className="text-[10px] font-bold uppercase text-ink-muted">Volume Logged</p>
                <p className="text-lg font-black text-emerald-600 mt-0.5">4,250 kg</p>
              </div>
              <div className="bg-surface-subtle p-3 rounded-2xl border border-line">
                <p className="text-[10px] font-bold uppercase text-ink-muted">PRs This Week</p>
                <p className="text-lg font-black text-purple-600 mt-0.5">🏆 2 New</p>
              </div>
            </div>
          </div>

          {/* Quick AI Advice Banner */}
          <div className="bg-gradient-to-r from-primary-soft/60 via-surface to-primary-soft/40 p-5 rounded-2xl border border-primary/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-lg">
                🤖
              </div>
              <div>
                <p className="text-xs font-bold text-primary-dark">AI Coach Daily Insight</p>
                <p className="text-xs text-ink mt-0.5">
                  "Your upper back volume increased by 8% last session. Today focus on controlled eccentric lowering."
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("coach")}
              className="px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary-dark font-bold text-xs rounded-xl shrink-0"
            >
              Ask Coach →
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: WORKOUT */}
      {activeTab === "workout" && (
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-3xl border border-line space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-primary">CURRENT ACTIVE PROGRAM</span>
                <h2 className="text-lg font-black text-ink">{program?.title || "12-Week Periodized Program"}</h2>
              </div>
              <Link
                href="/app/plans/fitness/onboarding"
                className="px-3 py-1.5 rounded-xl border border-line text-xs font-bold text-ink hover:bg-surface-subtle"
              >
                Re-generate Plan ⚙️
              </Link>
            </div>

            {/* 3 Phases Overview */}
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { phase: 1, title: "Phase 1: Foundation", focus: "Volume & Technique", weeks: "Weeks 1-4", active: true },
                { phase: 2, title: "Phase 2: Overload", focus: "Heavy Load & 1RM", weeks: "Weeks 5-8", active: false },
                { phase: 3, title: "Phase 3: Peak Density", focus: "Max Overload", weeks: "Weeks 9-12", active: false },
              ].map((p) => (
                <div
                  key={p.phase}
                  className={`p-4 rounded-2xl border ${
                    p.active ? "border-primary bg-primary-soft/30" : "border-line bg-surface-subtle opacity-70"
                  }`}
                >
                  <span className="text-[10px] font-extrabold uppercase text-primary">{p.weeks}</span>
                  <p className="text-xs font-black text-ink mt-1">{p.title}</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">{p.focus}</p>
                </div>
              ))}
            </div>

            <button
              onClick={handleStartWorkout}
              className="w-full py-4 bg-primary text-white font-black rounded-2xl text-xs shadow-md hover:bg-primary-dark transition-all flex items-center justify-center gap-2"
            >
              <span>🏋️ LAUNCH ACTIVE WORKOUT PLAYER</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: EXERCISES */}
      {activeTab === "exercises" && (
        <div className="space-y-6">
          {/* Search Controls */}
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Search exercise database..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="p-3 rounded-xl border border-line text-xs text-ink bg-surface focus:outline-none focus:border-primary"
            />
            <select
              value={selectedMuscle}
              onChange={(e) => setSelectedMuscle(e.target.value)}
              className="p-3 rounded-xl border border-line text-xs text-ink bg-surface focus:outline-none focus:border-primary"
            >
              <option value="">All Muscles</option>
              <option value="chest">Chest</option>
              <option value="back">Back</option>
              <option value="shoulders">Shoulders</option>
              <option value="biceps">Biceps</option>
              <option value="triceps">Triceps</option>
              <option value="quadriceps">Quads</option>
              <option value="hamstrings">Hamstrings</option>
              <option value="abs">Abs & Core</option>
            </select>
            <select
              value={selectedEq}
              onChange={(e) => setSelectedEq(e.target.value)}
              className="p-3 rounded-xl border border-line text-xs text-ink bg-surface focus:outline-none focus:border-primary"
            >
              <option value="">All Equipment</option>
              <option value="barbell">Barbell</option>
              <option value="dumbbell">Dumbbell</option>
              <option value="cable">Cable</option>
              <option value="machine">Machine</option>
              <option value="bodyweight">Bodyweight</option>
            </select>
          </div>

          {/* Exercise Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((ex) => (
              <div
                key={ex.id}
                onClick={() => setSelectedExDetail(ex)}
                className="bg-surface rounded-2xl p-4 border border-line hover:border-primary/50 transition-all cursor-pointer shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-primary-soft text-primary-dark">
                    {ex.source || "Lifeify Canonical"}
                  </span>
                  <span className="text-[10px] text-ink-muted">{ex.equipment?.[0] || "Barbell"}</span>
                </div>
                <h3 className="text-sm font-bold text-ink">{ex.displayName || ex.canonicalName}</h3>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ex.primaryMuscles?.map((m: string, i: number) => (
                    <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-surface-subtle text-ink-muted">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: NUTRITION */}
      {activeTab === "nutrition" && (
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-3xl border border-line space-y-4">
            <h2 className="text-base font-bold text-ink">Daily Macro Dashboard</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-surface-subtle border border-line">
                <p className="text-[10px] font-bold text-ink-muted uppercase">Calories</p>
                <p className="text-lg font-black text-ink mt-0.5">2,200 / 2,500 kcal</p>
              </div>
              <div className="p-3 rounded-2xl bg-surface-subtle border border-line">
                <p className="text-[10px] font-bold text-ink-muted uppercase">Protein</p>
                <p className="text-lg font-black text-emerald-600 mt-0.5">140 / 160 g</p>
              </div>
              <div className="p-3 rounded-2xl bg-surface-subtle border border-line">
                <p className="text-[10px] font-bold text-ink-muted uppercase">Carbs</p>
                <p className="text-lg font-black text-sky-600 mt-0.5">210 / 250 g</p>
              </div>
              <div className="p-3 rounded-2xl bg-surface-subtle border border-line">
                <p className="text-[10px] font-bold text-ink-muted uppercase">Fat</p>
                <p className="text-lg font-black text-amber-600 mt-0.5">55 / 70 g</p>
              </div>
            </div>
            <Link
              href="/app/nutrition"
              className="inline-block px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-xs"
            >
              Go to Full Nutrition Module →
            </Link>
          </div>
        </div>
      )}

      {/* TAB 5: PROGRESS */}
      {activeTab === "progress" && (
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-3xl border border-line space-y-4">
            <h2 className="text-base font-bold text-ink">Personal Record (PR) Wall</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-xs font-bold text-amber-600">🏆 Bench Press</span>
                <p className="text-xl font-black text-ink mt-1">90 kg × 8 reps</p>
                <p className="text-[10px] text-ink-muted mt-0.5">Est. 1RM: 114 kg</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-xs font-bold text-amber-600">🏆 Barbell Squat</span>
                <p className="text-xl font-black text-ink mt-1">110 kg × 6 reps</p>
                <p className="text-[10px] text-ink-muted mt-0.5">Est. 1RM: 132 kg</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-xs font-bold text-amber-600">🏆 Deadlift</span>
                <p className="text-xl font-black text-ink mt-1">140 kg × 5 reps</p>
                <p className="text-[10px] text-ink-muted mt-0.5">Est. 1RM: 163 kg</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AI COACH */}
      {activeTab === "coach" && (
        <div className="bg-slate-900 rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4 text-white">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-lg">
              🤖
            </div>
            <div>
              <h2 className="text-base font-extrabold">Lifeify AI Fitness Coach</h2>
              <p className="text-xs text-white/50">Gemini 2.0 Function Tool Calling Engine Active</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-2xl text-xs max-w-xl ${
                  msg.role === "user"
                    ? "ml-auto bg-emerald-600 text-white font-medium"
                    : "bg-slate-800 text-white/90 border border-white/10"
                }`}
              >
                {msg.content}
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <input
              type="text"
              placeholder="Ask coach: 'Why did my workout change?' or 'Can I substitute bench press?'..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
              className="flex-1 p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleSendChat}
              disabled={chatLoading}
              className="px-5 py-3 bg-emerald-500 text-slate-950 font-black rounded-xl text-xs shadow-md"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* TAB 7: PROFILE */}
      {activeTab === "profile" && (
        <div className="bg-surface p-6 rounded-3xl border border-line space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Fitness Profile Overview</h2>
            <Link
              href="/app/plans/fitness/onboarding"
              className="px-4 py-2 bg-primary text-white font-bold rounded-xl text-xs"
            >
              Edit Profile ⚙️
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-surface-subtle rounded-xl border border-line">
              <span className="text-ink-muted block font-bold">Primary Goal:</span>
              <span className="text-ink font-black text-sm">{profile?.primaryGoal || "Muscle Gain"}</span>
            </div>
            <div className="p-3 bg-surface-subtle rounded-xl border border-line">
              <span className="text-ink-muted block font-bold">Experience Level:</span>
              <span className="text-ink font-black text-sm">{profile?.fitnessLevel || "Intermediate"}</span>
            </div>
            <div className="p-3 bg-surface-subtle rounded-xl border border-line">
              <span className="text-ink-muted block font-bold">Training Days per Week:</span>
              <span className="text-ink font-black text-sm">{profile?.availableDays || 4} Days</span>
            </div>
            <div className="p-3 bg-surface-subtle rounded-xl border border-line">
              <span className="text-ink-muted block font-bold">Session Duration:</span>
              <span className="text-ink font-black text-sm">{profile?.availableMinutes || 45} Minutes</span>
            </div>
          </div>
        </div>
      )}

      {/* Exercise Detail Modal */}
      {selectedExDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-xl w-full p-6 space-y-4 text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">{selectedExDetail.displayName || selectedExDetail.canonicalName}</h3>
              <button onClick={() => setSelectedExDetail(null)} className="text-white/60 hover:text-white">
                ✕
              </button>
            </div>
            <GLTFExerciseViewer
              exercise={{
                id: selectedExDetail.id,
                name: selectedExDetail.displayName || selectedExDetail.canonicalName,
                category: selectedExDetail.category || "General",
                movementPattern: selectedExDetail.movementPattern || selectedExDetail.id,
                equipment: selectedExDetail.equipment || ["Barbell"],
                primaryMuscles: selectedExDetail.primaryMuscles || ["chest"],
                secondaryMuscles: selectedExDetail.secondaryMuscles || [],
                instructions: selectedExDetail.instructions || [],
                postureCue: selectedExDetail.tips?.[0] || "Maintain stable core control.",
              }}
              height={280}
            />
          </div>
        </div>
      )}

      {/* Active Workout Player Modal */}
      {activeWorkout && (
        <WorkoutPlayer
          workoutTitle={activeWorkout.name}
          exercises={activeWorkout.exercises || []}
          onClose={() => setActiveWorkout(null)}
          onFinishWorkout={() => setActiveWorkout(null)}
        />
      )}
    </div>
  );
}