"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  Stethoscope,
  Activity,
  HeartPulse,
  Thermometer,
  AlertTriangle,
  Layers,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import type { TriageRule } from "@/lib/medical/types";
import { TriageDetailDrawer } from "@/components/medical/triage-detail-drawer";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import Link from "next/link";

export function TriageClient({
  triageRules,
  triageDistribution,
}: {
  triageRules: TriageRule[];
  triageDistribution: Array<{ name: string; value: number }>;
}) {
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [activeRule, setActiveRule] = useState<TriageRule | null>(null);
  const [activeDiseaseCode, setActiveDiseaseCode] = useState<string | null>(null);

  const filteredRules = triageRules.filter((r) => {
    if (selectedTier === "all") return true;
    return r.triageRecommendation.toLowerCase().includes(selectedTier.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Clinical Triage &amp; Escalation Protocols
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Emergency, Doctor Consultation, and Routine clinical pathways with vital sign benchmarks from clinical research cohorts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/tree?mode=triage"
            className="px-3.5 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold rounded-xl text-xs transition shadow-lg shadow-rose-600/20 flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open in Triage Tree</span>
          </Link>
        </div>
      </div>

      {/* Triage Overview Barometer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {triageDistribution.map((t) => {
          const isEmergency = t.name.toLowerCase().includes("emergency");
          const isDoctor = t.name.toLowerCase().includes("doctor");

          return (
            <div
              key={t.name}
              onClick={() => setSelectedTier(isEmergency ? "emergency" : isDoctor ? "doctor" : "routine")}
              className={`p-5 rounded-2xl border transition cursor-pointer space-y-2 ${
                isEmergency
                  ? "bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-900 border-red-500/30 hover:border-red-500/60"
                  : isDoctor
                  ? "bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border-blue-500/30 hover:border-blue-500/60"
                  : "bg-gradient-to-br from-teal-950/40 via-slate-900 to-slate-900 border-teal-500/30 hover:border-teal-500/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                    isEmergency
                      ? "bg-red-500/20 text-red-300 border-red-500/40"
                      : isDoctor
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                      : "bg-teal-500/20 text-teal-300 border-teal-500/40"
                  }`}
                >
                  {t.name.toUpperCase()}
                </span>
                <span className="text-xl font-bold text-white font-mono">{t.value.toLocaleString()}</span>
              </div>
              <p className="text-xs text-slate-400">
                {isEmergency
                  ? "Immediate emergency resuscitation & inpatient transfer."
                  : isDoctor
                  ? "Physician clinical evaluation within 24-48 hours."
                  : "Routine outpatient monitoring and follow-up."}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tier Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {["all", "emergency", "doctor", "routine"].map((tier) => (
          <button
            key={tier}
            onClick={() => setSelectedTier(tier)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              selectedTier === tier
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200 bg-slate-900/60"
            }`}
          >
            {tier === "all" ? "All Protocols (20)" : `${tier} Tier`}
          </button>
        ))}
      </div>

      {/* Benchmark Rules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredRules.map((rule) => {
          const isEmergency = rule.triageRecommendation.toLowerCase().includes("emergency");
          const isDoctor = rule.triageRecommendation.toLowerCase().includes("doctor");

          return (
            <div
              key={rule.condition}
              onClick={() => setActiveRule(rule)}
              className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition cursor-pointer space-y-3 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                      isEmergency
                        ? "bg-red-500/20 text-red-300 border-red-500/30"
                        : isDoctor
                        ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                        : "bg-teal-500/20 text-teal-300 border-teal-500/30"
                    }`}
                  >
                    {rule.triageRecommendation}
                  </span>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
                    {rule.condition}
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {rule.benchmarkCases} Cases
                </span>
              </div>

              {/* Vitals preview */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs py-1">
                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800">
                  <span className="text-[9px] text-slate-500 uppercase block">SpO2</span>
                  <span className="font-bold text-emerald-400">{rule.avgSpO2Pct}%</span>
                </div>
                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800">
                  <span className="text-[9px] text-slate-500 uppercase block">Heart Rate</span>
                  <span className="font-bold text-rose-400">{rule.avgHeartRateBpm}</span>
                </div>
                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800">
                  <span className="text-[9px] text-slate-500 uppercase block">Pain Scale</span>
                  <span className="font-bold text-amber-400">{rule.avgPainScale}/10</span>
                </div>
                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800">
                  <span className="text-[9px] text-slate-500 uppercase block">BP Systolic</span>
                  <span className="font-bold text-cyan-300">{rule.avgBpSystolic}</span>
                </div>
              </div>

              {/* Protocol summary */}
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {rule.clinicalManagementProtocol}
              </p>
            </div>
          );
        })}
      </div>

      {/* Drawers */}
      <TriageDetailDrawer
        rule={activeRule}
        onClose={() => setActiveRule(null)}
        onSelectDisease={(name) => setActiveDiseaseCode(name)}
      />
      <DiseaseDetailDrawer
        diseaseCode={activeDiseaseCode}
        onClose={() => setActiveDiseaseCode(null)}
      />
    </div>
  );
}
