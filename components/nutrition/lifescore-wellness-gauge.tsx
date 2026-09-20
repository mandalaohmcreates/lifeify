"use client";

import React from "react";
import { Sparkles, Activity, Droplets, Apple, Flame, Moon, Award } from "lucide-react";

export function LifeScoreWellnessGauge({
  score = 78,
  waterL = 1.8,
  veggieServings = 3,
  fruitServings = 2,
}: {
  score?: number;
  waterL?: number;
  veggieServings?: number;
  fruitServings?: number;
}) {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── Large Circular LifeScore Gauge (Matching Video 1) ── */}
      <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 text-center relative overflow-hidden">
        <div className="flex items-center justify-between text-xs text-white/50 mb-2 font-bold uppercase tracking-wider">
          <span>LIFEIFY WELLNESS SCORE</span>
          <span className="text-emerald-400 font-extrabold">GOOD</span>
        </div>

        {/* Circular Gauge */}
        <div className="relative w-48 h-48 mx-auto my-4 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="#1f293d"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="url(#scoreGradient)"
              strokeWidth="10"
              strokeDasharray={251.2}
              strokeDashoffset={251.2 - (251.2 * score) / 100}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black text-white font-mono tracking-tight">{score}</span>
            <span className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-0.5">out of 100</span>
          </div>
        </div>

        <p className="text-xs text-white/70 max-w-xs mx-auto leading-relaxed">
          Ohm, get your Life Score higher by logging your meals, reaching hydration targets, and maintaining consistency!
        </p>

        <button className="mt-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 px-6 rounded-xl text-xs tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all">
          TAKE FULL LIFE SCORE TEST
        </button>
      </div>

      {/* ── Component Breakdown Card ── */}
      <div className="bg-[#13161c] border border-white/10 rounded-3xl p-5 space-y-4">
        <h3 className="font-black text-sm text-white">Wellness Components</h3>

        <div className="space-y-3">
          {[
            { name: "Nutrition", score: 85, weight: "25%", color: "bg-emerald-500" },
            { name: "Activity & Workouts", score: 92, weight: "20%", color: "bg-[#38bdf8]" },
            { name: "Sleep & Recovery", score: 70, weight: "20%", color: "bg-purple-500" },
            { name: "Hydration", score: 80, weight: "15%", color: "bg-blue-400" },
            { name: "Consistency Streak", score: 75, weight: "10%", color: "bg-amber-400" },
          ].map((c) => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-white/80">{c.name}</span>
                <span className="font-bold text-white">{c.score} / 100 ({c.weight})</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className={`${c.color} h-full rounded-full`} style={{ width: `${c.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Daily Vitals Trackers (Matching Video 1) ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl text-center space-y-1">
          <Droplets className="w-5 h-5 text-blue-400 mx-auto" />
          <span className="text-base font-black text-white block">{waterL} L</span>
          <span className="text-[10px] text-white/50 font-bold uppercase">Water</span>
        </div>

        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl text-center space-y-1">
          <span className="text-xl block">🥦</span>
          <span className="text-base font-black text-emerald-400 block">{veggieServings} Servings</span>
          <span className="text-[10px] text-white/50 font-bold uppercase">Vegetables</span>
        </div>

        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl text-center space-y-1">
          <Apple className="w-5 h-5 text-rose-400 mx-auto" />
          <span className="text-base font-black text-rose-400 block">{fruitServings} Servings</span>
          <span className="text-[10px] text-white/50 font-bold uppercase">Fruits</span>
        </div>
      </div>
    </div>
  );
}
