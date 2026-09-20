"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { ChevronLeft, Heart, Plus, Sparkles, Check, ArrowRight, ShieldCheck, Dumbbell } from "lucide-react";
import { LifeifyExercise } from "@/services/fitness/types";
import { ExercisePlayer } from "@/components/fitness/exercise-player";

export default function ExerciseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const exerciseId = resolvedParams.id;

  const [exercise, setExercise] = useState<LifeifyExercise | null>(null);
  const [alternatives, setAlternatives] = useState<LifeifyExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [addedToWorkout, setAddedToWorkout] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(`/api/fitness/exercises/${encodeURIComponent(exerciseId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.success && data.exercise) {
          setExercise(data.exercise);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    fetch(`/api/fitness/exercises/${encodeURIComponent(exerciseId)}/alternatives`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.success && Array.isArray(data.alternatives)) {
          setAlternatives(data.alternatives);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [exerciseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020817] flex items-center justify-center p-4">
        <div className="w-10 h-10 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="min-h-screen bg-[#020817] text-slate-100 flex flex-col items-center justify-center p-4">
        <Dumbbell className="w-12 h-12 text-slate-600 mb-3" />
        <h1 className="text-xl font-bold">Exercise Not Found</h1>
        <p className="text-xs text-slate-400 mt-1 mb-4">The requested exercise could not be loaded.</p>
        <Link
          href="/fitness/exercises"
          className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
        >
          Back to Exercise Search
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020817] text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/fitness/exercises"
            className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Back to Library</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`p-2.5 rounded-xl border transition-all ${
                isFavorite
                  ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                  : "bg-slate-900 text-slate-400 border-white/10 hover:text-white"
              }`}
            >
              <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
            </button>

            <button
              onClick={() => {
                setAddedToWorkout(true);
                setTimeout(() => setAddedToWorkout(false), 2500);
              }}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all ${
                addedToWorkout
                  ? "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-400/20"
                  : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20"
              }`}
            >
              {addedToWorkout ? (
                <>
                  <Check size={16} />
                  <span>Added to Routine</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>Add to Workout</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Title Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {exercise.familyId}
            </span>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {exercise.source.toUpperCase()}
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white">{exercise.canonicalName}</h1>
        </div>

        {/* Animated Demonstration Player */}
        <div className="mb-8">
          <ExercisePlayer exercise={exercise} height={380} />
        </div>

        {/* Attribute Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="glass-card p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Muscles</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {exercise.primaryMuscles.map((m) => (
                <span
                  key={m}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                >
                  🎯 {m.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-card p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secondary Muscles</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {exercise.secondaryMuscles.length > 0 ? (
                exercise.secondaryMuscles.map((m) => (
                  <span
                    key={m}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30"
                  >
                    ⚡ {m.replace(/_/g, " ")}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None specified</span>
              )}
            </div>
          </div>

          <div className="glass-card p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Equipment Required</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {exercise.equipment.map((eq) => (
                <span
                  key={eq}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30"
                >
                  🏋️ {eq.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Step-by-Step Instructions & Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="glass-card p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <span>Execution Instructions</span>
            </h3>
            <ol className="space-y-3">
              {exercise.instructions.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <span>Coaching Tips & Form Cues</span>
            </h3>
            <ul className="space-y-3">
              {exercise.tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                  <span className="text-amber-400 text-base shrink-0">💡</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Biomechanical Alternatives / Exercise Family */}
        {alternatives.length > 0 && (
          <div className="glass-card p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Biomechanical Alternatives</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Equivalent exercises in the <strong className="text-cyan-300">{exercise.familyId}</strong> family.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {alternatives.slice(0, 3).map((alt) => (
                <Link
                  key={alt.id}
                  href={`/fitness/exercises/${alt.id}`}
                  className="p-3 rounded-xl bg-slate-900/80 border border-white/5 hover:border-cyan-500/40 transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {alt.canonicalName}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {alt.equipment.join(", ").replace(/_/g, " ")}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}