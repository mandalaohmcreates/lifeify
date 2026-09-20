"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface GeneratedExercise {
  exercise: string;
  sets: number;
  reps: number;
  restSeconds: number;
  targetIntensity: string;
  equipment: string;
  muscleGroups: string[];
}

interface WorkoutPlan {
  title: string;
  objective: string;
  durationMinutes: number;
  intensity: string;
  readinessScore: number;
  decision: string;
  reason: string;
  warmup: GeneratedExercise[];
  exercises: GeneratedExercise[];
  cooldown: GeneratedExercise[];
  recoveryGuidance: string[];
  safetyNotes: string[];
  confidence: string;
}

function ReadinessGauge({ score }: { score: number }) {
  const color = score >= 85 ? 'text-emerald-500' : score >= 70 ? 'text-blue-500' : score >= 50 ? 'text-amber-500' : 'text-red-500';
  const bg = score >= 85 ? 'bg-emerald-50 dark:bg-emerald-900/20' : score >= 70 ? 'bg-blue-50 dark:bg-blue-900/20' : score >= 50 ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-red-50 dark:bg-red-900/20';
  const label = score >= 85 ? 'Optimal' : score >= 70 ? 'Good' : score >= 50 ? 'Moderate' : 'Low';
  return (
    <div className={`${bg} rounded-2xl p-6 text-center`}>
      <p className="text-sm text-gray-500 mb-1">Today&apos;s Readiness</p>
      <p className={`text-5xl font-bold ${color}`}>{score}</p>
      <p className={`text-sm font-medium ${color} mt-1`}>{label}</p>
    </div>
  );
}

function ExerciseCard({ ex, index }: { ex: GeneratedExercise; index: number }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
      <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-sm">
        {index + 1}
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-800 dark:text-white">{ex.exercise}</p>
        <p className="text-sm text-gray-500">{ex.sets} x {ex.reps} &middot; Rest {ex.restSeconds}s &middot; {ex.targetIntensity}</p>
      </div>
      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">{ex.equipment}</span>
    </div>
  );
}

export default function FitnessDashboardPage() {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const res = await fetch('/api/fitness/generate-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            goal: 'Fat Loss',
            fitnessLevel: 'Beginner',
            availableMinutes: 30,
            equipment: ['Bodyweight only', 'Dumbbells'],
            sleepScore: 58,
            recentStrain: 72,
            subjectiveEnergy: 5,
          }),
        });
        const data = await res.json();
        setPlan(data.plan);
      } catch {
        setPlan({
          title: 'Recovery-Focused Session',
          objective: 'Fat Loss',
          durationMinutes: 25,
          intensity: 'LOW',
          readinessScore: 42,
          decision: 'RECOVER',
          reason: 'Your recent training load is elevated and recovery is below baseline.',
          warmup: [{ exercise: 'Joint Circles + Light Walk', sets: 1, reps: 1, restSeconds: 0, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Full Body'] }],
          exercises: [
            { exercise: 'Bodyweight Squat', sets: 2, reps: 8, restSeconds: 120, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Quadriceps', 'Glutes'] },
            { exercise: 'Incline Push-Up', sets: 2, reps: 8, restSeconds: 120, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Chest', 'Shoulders'] },
            { exercise: 'Dumbbell Row', sets: 2, reps: 8, restSeconds: 120, targetIntensity: 'low', equipment: 'Dumbbell', muscleGroups: ['Back', 'Biceps'] },
          ],
          cooldown: [{ exercise: 'Static Stretching', sets: 1, reps: 1, restSeconds: 0, targetIntensity: 'low', equipment: 'None', muscleGroups: ['Full Body'] }],
          recoveryGuidance: ['Prioritize sleep tonight and reassess readiness tomorrow.'],
          safetyNotes: ['This plan is an AI-generated estimate.'],
          confidence: 'MODERATE',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchPlan();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Calculating your fitness plan...</div>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">🏃 Fitness AI</h1>
            <p className="text-gray-500 text-sm">Your closed-loop adaptive training engine</p>
          </div>
          <Link href="/app/fitness/onboarding" className="text-sm px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            Update Profile
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ReadinessGauge score={plan.readinessScore} />
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Training Decision</p>
            <p className="text-2xl font-bold text-purple-600">{plan.decision}</p>
            <p className="text-sm text-gray-500 mt-1">{plan.intensity} intensity</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Session Duration</p>
            <p className="text-4xl font-bold text-blue-600">{plan.durationMinutes}</p>
            <p className="text-sm text-gray-500 mt-1">minutes</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
          <h3 className="text-lg font-bold mb-2">💡 Why This Workout?</h3>
          <p className="text-indigo-100">{plan.reason}</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">{plan.title}</h2>

          <div className="mb-4">
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Warm-up · 5 min</p>
            {plan.warmup.map((ex, i) => <ExerciseCard key={`w-${i}`} ex={ex} index={i} />)}
          </div>

          <div className="mb-4">
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Main Workout</p>
            <div className="space-y-3">
              {plan.exercises.map((ex, i) => <ExerciseCard key={`e-${i}`} ex={ex} index={i} />)}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Cooldown · 3 min</p>
            {plan.cooldown.map((ex, i) => <ExerciseCard key={`c-${i}`} ex={ex} index={i} />)}
          </div>

          <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
            <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">Recovery Guidance</h4>
            <ul className="space-y-1">
              {plan.recoveryGuidance.map((g, i) => (
                <li key={i} className="text-sm text-amber-700 dark:text-amber-300">• {g}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">📅 Weekly Plan</h3>
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <div key={day} className={`p-3 rounded-xl ${i === (new Date().getDay() + 6) % 7 ? 'bg-indigo-100 dark:bg-indigo-900 ring-2 ring-indigo-500' : 'bg-gray-50 dark:bg-gray-800'}`}>
                <p className="font-medium text-gray-700 dark:text-gray-300">{day}</p>
                <p className="text-xs text-gray-500 mt-1">{['Upper', 'Cardio', 'Lower', 'Rest', 'Full', 'Cardio', 'Rest'][i]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-gray-400 py-4">
          {plan.safetyNotes[0]}
        </div>

      </div>
    </div>
  );
}
