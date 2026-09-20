"use client";

import React from "react";
import {
  X,
  ShieldAlert,
  HeartPulse,
  Thermometer,
  Activity,
  Users,
  AlertTriangle,
  Stethoscope,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import type { TriageRule } from "@/lib/medical/types";

export function TriageDetailDrawer({
  rule,
  onClose,
  onSelectDisease,
}: {
  rule: TriageRule | null;
  onClose: () => void;
  onSelectDisease?: (diseaseName: string) => void;
}) {
  if (!rule) return null;

  const isEmergency = rule.triageRecommendation?.toLowerCase().includes("emergency");
  const isDoctor = rule.triageRecommendation?.toLowerCase().includes("doctor");

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-slate-900/95 backdrop-blur-xl border-l border-slate-700/80 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-start justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                isEmergency
                  ? "bg-red-500/20 text-red-300 border-red-500/30"
                  : isDoctor
                  ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                  : "bg-teal-500/20 text-teal-300 border-teal-500/30"
              }`}
            >
              {rule.triageRecommendation.toUpperCase()}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Clinical Benchmark Protocol
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight break-words">
            {rule.condition}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          aria-label="Close panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 divide-y divide-slate-800/80 custom-scrollbar">
        {/* Vital Signs Benchmark Grid */}
        <div className="space-y-3 pt-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Baseline Vital Signs &amp; Physiology</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {/* SpO2 */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-medium">Oxygen SpO2</span>
              <p className={`text-base font-bold ${rule.avgSpO2Pct && rule.avgSpO2Pct < 92 ? "text-red-400" : "text-emerald-400"}`}>
                {rule.avgSpO2Pct != null ? `${rule.avgSpO2Pct}%` : "—"}
              </p>
              <span className="text-[9px] text-slate-500">Benchmark Mean</span>
            </div>

            {/* Heart Rate */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-medium">Heart Rate</span>
              <p className="text-base font-bold text-rose-400">
                {rule.avgHeartRateBpm != null ? `${rule.avgHeartRateBpm} BPM` : "—"}
              </p>
              <span className="text-[9px] text-slate-500">Pulse Rate</span>
            </div>

            {/* Pain Scale */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-medium">Pain Score</span>
              <p className={`text-base font-bold ${rule.avgPainScale && rule.avgPainScale >= 7 ? "text-amber-400" : "text-indigo-400"}`}>
                {rule.avgPainScale != null ? `${rule.avgPainScale}/10` : "—"}
              </p>
              <span className="text-[9px] text-slate-500">Visual Analog Scale</span>
            </div>

            {/* Temperature */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase block font-medium">Body Temp</span>
              <p className="text-base font-bold text-amber-300">
                {rule.avgTempF != null ? `${rule.avgTempF}°F` : "—"}
              </p>
              <span className="text-[9px] text-slate-500">Fahrenheit</span>
            </div>

            {/* Blood Pressure */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center space-y-1 col-span-2 sm:col-span-2">
              <span className="text-[10px] text-slate-400 uppercase block font-medium">Blood Pressure</span>
              <p className="text-base font-bold text-cyan-300 font-mono">
                {rule.avgBpSystolic != null ? `${rule.avgBpSystolic} / ${rule.avgBpDiastolic} mmHg` : "—"}
              </p>
              <span className="text-[9px] text-slate-500">Systolic / Diastolic Mean</span>
            </div>
          </div>
        </div>

        {/* Demographics & Risk Factors */}
        <div className="space-y-3 pt-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-purple-400" />
            <span>Cohort Demographics &amp; Risk Profiles</span>
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Mean Cohort Age:</span>
              <p className="text-sm font-bold text-slate-200">{rule.avgAgeYears != null ? `${rule.avgAgeYears} Years` : "—"}</p>
            </div>
            <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Female Patient %:</span>
              <p className="text-sm font-bold text-slate-200">{rule.femalePct != null ? `${rule.femalePct}%` : "—"}</p>
            </div>
            <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Pregnancy Risk Rate:</span>
              <p className="text-sm font-bold text-slate-200">{rule.pregnancyRiskPct != null ? `${rule.pregnancyRiskPct}%` : "—"}</p>
            </div>
            <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Pre-Existing Conditions:</span>
              <p className="text-sm font-bold text-slate-200">{rule.preExistingConditionPct != null ? `${rule.preExistingConditionPct}%` : "—"}</p>
            </div>
          </div>
        </div>

        {/* Clinical Management Protocol */}
        <div className="space-y-3 pt-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-emerald-400" />
            <span>Clinical Management Protocol</span>
          </h3>
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
            <p>{rule.clinicalManagementProtocol || "Standard clinical management as per triage guidelines."}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2">
        {onSelectDisease && (
          <button
            onClick={() => onSelectDisease(rule.condition)}
            className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg text-xs transition flex items-center justify-center gap-1.5 border border-slate-700"
          >
            <span>Search Condition in Disease Catalog</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
