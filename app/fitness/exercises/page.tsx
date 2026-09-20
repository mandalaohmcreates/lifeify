"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, Dumbbell, Sparkles, ChevronRight, Activity } from "lucide-react";
import { LifeifyExercise } from "@/services/fitness/types";

export default function ExerciseSearchPage() {
  const [query, setQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [exercises, setExercises] = useState<LifeifyExercise[]>([]);
  const [loading, setLoading] = useState(true);

  const muscleOptions = [
    { id: "", label: "All Muscles" },
    { id: "pectoralis_major", label: "Chest (Pectoralis)" },
    { id: "latissimus_dorsi", label: "Back (Lats)" },
    { id: "anterior_deltoid", label: "Shoulders" },
    { id: "biceps", label: "Biceps" },
    { id: "triceps", label: "Triceps" },
    { id: "rectus_abdominis", label: "Abs / Core" },
    { id: "quadriceps", label: "Quads" },
    { id: "hamstrings", label: "Hamstrings" },
    { id: "glutes", label: "Glutes" },
    { id: "calves", label: "Calves" },
  ];

  const equipmentOptions = [
    { id: "", label: "All Equipment" },
    { id: "barbell", label: "Barbell" },
    { id: "dumbbell", label: "Dumbbell" },
    { id: "bodyweight", label: "Bodyweight" },
    { id: "cable", label: "Cable" },
    { id: "machine", label: "Machine" },
    { id: "kettlebell", label: "Kettlebell" },
  ];

  const difficultyOptions = [
    { id: "", label: "All Difficulties" },
    { id: "Beginner", label: "Beginner" },
    { id: "Intermediate", label: "Intermediate" },
    { id: "Advanced", label: "Advanced" },
  ];

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (selectedMuscle) params.set("muscle", selectedMuscle);
    if (selectedEquipment) params.set("equipment", selectedEquipment);
    if (selectedDifficulty) params.set("difficulty", selectedDifficulty);

    fetch(`/api/fitness/exercises?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.success && Array.isArray(data.exercises)) {
          setExercises(data.exercises);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, selectedMuscle, selectedEquipment, selectedDifficulty]);

  return (
    <div className="min-h-screen bg-[#020817] text-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              LIFEIFY CANONICAL EXERCISE ENGINE
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold mt-2 text-white">
              Exercise Library & Search
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Explore normalized movements, 3D animations, primary/secondary muscles & exercise families.
            </p>
          </div>
          <Link
            href="/app/plans/fitness"
            className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 hover:border-cyan-500/40 text-sm font-semibold transition-all"
          >
            <span>Workout Player</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises by name, muscle, equipment, or movement pattern..."
            className="w-full pl-11 pr-4 py-3 bg-slate-900/90 border border-white/10 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 shadow-lg transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={selectedMuscle}
            onChange={(e) => setSelectedMuscle(e.target.value)}
            className="bg-slate-900 border border-white/10 text-xs font-semibold text-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-500"
          >
            {muscleOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            className="bg-slate-900 border border-white/10 text-xs font-semibold text-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-500"
          >
            {equipmentOptions.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.label}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="bg-slate-900 border border-white/10 text-xs font-semibold text-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-500"
          >
            {difficultyOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Results */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-slate-900/60 rounded-2xl animate-pulse border border-white/5" />
            ))}
          </div>
        ) : exercises.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-white/8">
            <Dumbbell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-lg font-bold text-white">No exercises found</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting your search query or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exercises.map((ex) => (
              <Link
                key={ex.id}
                href={`/fitness/exercises/${ex.id}`}
                className="group glass-card p-4 hover:border-cyan-500/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      {ex.familyId || ex.bodyParts[0]}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {ex.difficulty || "Intermediate"}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {ex.canonicalName}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {ex.primaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-white/5"
                      >
                        🎯 {m.replace(/_/g, " ")}
                      </span>
                    ))}
                    {ex.equipment.map((eq) => (
                      <span
                        key={eq}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-amber-300 border border-amber-500/20"
                      >
                        🏋️ {eq.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 group-hover:text-cyan-400 transition-colors">
                  <span>View Demonstration & Details</span>
                  <ChevronRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}