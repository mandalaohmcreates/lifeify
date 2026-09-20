"use client";

import React, { useState, useMemo } from "react";
import {
  Activity,
  Search,
  HeartPulse,
  ShieldAlert,
  AlertTriangle,
  Layers,
  ChevronRight,
  Filter,
} from "lucide-react";
import type { SymptomRecord, OrganSystemRecord } from "@/lib/medical/types";
import { SymptomDetailDrawer } from "@/components/medical/symptom-detail-drawer";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import Link from "next/link";

export function SymptomDirectoryClient({
  initialSymptoms,
  organSystems,
  initialOrgan = "",
  initialUrgency = "",
  initialSearch = "",
  initialSelect = "",
}: {
  initialSymptoms: SymptomRecord[];
  organSystems: OrganSystemRecord[];
  initialOrgan?: string;
  initialUrgency?: string;
  initialSearch?: string;
  initialSelect?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedOrgan, setSelectedOrgan] = useState(initialOrgan);
  const [selectedUrgency, setSelectedUrgency] = useState(initialUrgency);
  const [selectedSpecificity, setSelectedSpecificity] = useState("");

  const [activeSymptomId, setActiveSymptomId] = useState<string | null>(initialSelect || null);
  const [activeDiseaseCode, setActiveDiseaseCode] = useState<string | null>(null);

  const filteredSymptoms = useMemo(() => {
    return initialSymptoms.filter((s) => {
      if (selectedOrgan && s.organSystem !== selectedOrgan) return false;
      if (selectedUrgency && !s.urgencyTier.toLowerCase().includes(selectedUrgency.toLowerCase())) return false;
      if (selectedSpecificity && !s.diagnosticSpecificity.toLowerCase().includes(selectedSpecificity.toLowerCase())) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.organSystem.toLowerCase().includes(q) ||
          s.diagnosticSpecificity.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [initialSymptoms, selectedOrgan, selectedUrgency, selectedSpecificity, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Activity className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Clinical Symptom Directory &amp; Reverse Taxonomy
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            377 validated symptoms across 9 organ systems with population prevalence, urgency tiers, and reverse-mapped diseases.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/tree?mode=symptom"
            className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold rounded-xl text-xs transition shadow-lg shadow-amber-600/20 flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open in Symptom Tree</span>
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-slate-900/80 rounded-xl border border-slate-800">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search symptoms, organs..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={selectedOrgan}
          onChange={(e) => setSelectedOrgan(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="">All Organ Systems (9)</option>
          {organSystems.map((org) => (
            <option key={org.name} value={org.name}>
              {org.name} ({org.symptomsCount})
            </option>
          ))}
        </select>

        <select
          value={selectedUrgency}
          onChange={(e) => setSelectedUrgency(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="">All Urgency Tiers</option>
          <option value="Red Flag">Red Flag (Immediate Emergency)</option>
          <option value="Warning">Warning (Urgent Evaluation)</option>
          <option value="Routine">Routine / Standard</option>
        </select>

        <select
          value={selectedSpecificity}
          onChange={(e) => setSelectedSpecificity(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="">All Specificity Ratings</option>
          <option value="Pathognomonic">Pathognomonic (Very High)</option>
          <option value="High">High Specificity</option>
          <option value="Moderate">Moderate Specificity</option>
          <option value="Broad">Broad / Generalized</option>
        </select>
      </div>

      {/* Symptom Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredSymptoms.map((s) => {
          const isEmergency = s.urgencyTier.toLowerCase().includes("red flag") || s.urgencyTier.toLowerCase().includes("emergency");
          const isWarning = s.urgencyTier.toLowerCase().includes("warning");

          return (
            <div
              key={s.id}
              onClick={() => setActiveSymptomId(s.id)}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/50 transition cursor-pointer group flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {s.organSystem}
                  </span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border ${
                      isEmergency
                        ? "bg-red-500/20 text-red-300 border-red-500/40 animate-pulse"
                        : isWarning
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                        : "bg-teal-500/20 text-teal-300 border-teal-500/30"
                    }`}
                  >
                    {s.urgencyTier}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-200 group-hover:text-amber-300 transition capitalize">
                  {s.name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>Occurrences: <strong className="text-slate-200">{s.patientOccurrences?.toLocaleString()}</strong></span>
                  <span>•</span>
                  <span>Prev: <strong className="text-amber-400">{s.populationPrevalencePct}%</strong></span>
                </div>
              </div>

              {/* Top Associated Conditions */}
              {s.topAssociatedDiseases && s.topAssociatedDiseases.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Top Associated Diseases:</span>
                  <div className="space-y-1">
                    {s.topAssociatedDiseases.slice(0, 2).map((d, dIdx) => (
                      <div
                        key={dIdx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDiseaseCode(d.name);
                        }}
                        className="flex items-center justify-between text-[11px] text-slate-300 hover:text-cyan-300 bg-slate-950/60 p-1 px-2 rounded"
                      >
                        <span className="truncate pr-1">{d.name}</span>
                        {d.frequency != null && (
                          <span className="font-mono font-bold text-amber-400">{d.frequency}%</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Drawers */}
      <SymptomDetailDrawer
        symptomId={activeSymptomId}
        onClose={() => setActiveSymptomId(null)}
        onSelectDisease={(name) => setActiveDiseaseCode(name)}
      />
      <DiseaseDetailDrawer
        diseaseCode={activeDiseaseCode}
        onClose={() => setActiveDiseaseCode(null)}
      />
    </div>
  );
}
