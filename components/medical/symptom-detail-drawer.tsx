"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Activity,
  AlertTriangle,
  HeartPulse,
  Stethoscope,
  Layers,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  Search,
  Database,
  GitFork,
  Sparkles,
} from "lucide-react";
import type { SymptomRecord } from "@/lib/medical/types";

export function SymptomDetailDrawer({
  symptomId,
  symptomData,
  onClose,
  onSelectDisease,
  onSelectSymptom,
  onNavigateToTree,
}: {
  symptomId: string | null;
  symptomData?: SymptomRecord | null;
  onClose: () => void;
  onSelectDisease?: (diseaseCodeOrName: string) => void;
  onSelectSymptom?: (symptomId: string) => void;
  onNavigateToTree?: (symptomId: string) => void;
}) {
  const [symptom, setSymptom] = useState<SymptomRecord | null>(symptomData || null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterQuery, setFilterQuery] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<"diseases" | "cooccurrence" | "provenance">("diseases");

  useEffect(() => {
    if (symptomData) {
      setSymptom(symptomData);
      return;
    }
    if (!symptomId) {
      setSymptom(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    fetch(`/api/medical/symptom/${encodeURIComponent(symptomId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success) {
          setSymptom(data.symptom);
        }
      })
      .catch((err) => console.error("Error fetching symptom:", err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [symptomId, symptomData]);

  if (!symptomId && !symptomData) return null;

  const getUrgencyBadge = (urgency: string) => {
    const u = urgency?.toLowerCase() || "";
    if (u.includes("red flag") || u.includes("emergency")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse">
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          {urgency}
        </span>
      );
    }
    if (u.includes("warning") || u.includes("urgent")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          {urgency}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
        <Activity className="w-3.5 h-3.5 text-teal-400" />
        {urgency || "Routine / Standard"}
      </span>
    );
  };

  const getSpecificityBadge = (spec: string) => {
    const s = spec?.toLowerCase() || "";
    if (s.includes("pathognomonic") || s.includes("very high")) {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          Pathognomonic (Very High)
        </span>
      );
    }
    if (s.includes("high")) {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
          High Specificity
        </span>
      );
    }
    if (s.includes("moderate")) {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          Moderate Specificity
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-700/50 text-slate-300 border border-slate-600/50">
        {spec || "Broad / Generalized"}
      </span>
    );
  };

  const linkedList = symptom?.linkedDiseases || symptom?.topLinkedDiseases || [];
  const filteredDiseases = linkedList.filter((d) =>
    filterQuery ? d.name.toLowerCase().includes(filterQuery.toLowerCase()) || d.category.toLowerCase().includes(filterQuery.toLowerCase()) : true
  );

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-slate-900/95 backdrop-blur-2xl border-l border-slate-700/80 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 bg-slate-950/70 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                SYMPTOM
              </span>
              <span className="text-xs text-slate-400 font-medium truncate">
                {symptom?.organSystem || "Organ System"}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight break-words capitalize">
              {symptom?.name || "Loading Symptom..."}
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

        {/* Subtab navigation */}
        <div className="flex items-center gap-1 border-t border-slate-800/80 pt-1">
          <button
            onClick={() => setActiveSubTab("diseases")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === "diseases" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Associated Diseases ({linkedList.length})
          </button>
          <button
            onClick={() => setActiveSubTab("cooccurrence")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === "cooccurrence" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Co-Occurrences ({symptom?.coOccurringSymptoms?.length || 0})
          </button>
          <button
            onClick={() => setActiveSubTab("provenance")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === "provenance" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Provenance
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
        {isLoading && !symptom ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Activity className="w-8 h-8 text-amber-400 animate-spin" />
            <span className="text-sm font-medium">Loading clinical directory...</span>
          </div>
        ) : symptom ? (
          <>
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase">Population Prev.</span>
                <p className="text-base font-bold text-amber-300">
                  {symptom.populationPrevalencePct != null ? `${symptom.populationPrevalencePct}%` : "N/A"}
                </p>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase">Patient Cases</span>
                <p className="text-base font-bold text-cyan-300">
                  {symptom.patientOccurrences?.toLocaleString() || "N/A"}
                </p>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase">Associated</span>
                <p className="text-base font-bold text-indigo-300">
                  {symptom.associatedDiseasesCount || linkedList.length || 0}
                </p>
              </div>
            </div>

            {/* TAB: DISEASES */}
            {activeSubTab === "diseases" && (
              <div className="space-y-3 animate-fadeIn">
                {/* Top Associated Conditions */}
                {symptom.topAssociatedDiseases && symptom.topAssociatedDiseases.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                      Top Associated Disease Benchmarks:
                    </span>
                    <div className="space-y-1.5">
                      {symptom.topAssociatedDiseases.map((d, idx) => (
                        <div
                          key={idx}
                          onClick={() => onSelectDisease && onSelectDisease(d.name)}
                          className="p-2.5 bg-slate-950/40 border border-slate-800 rounded-lg flex items-center justify-between hover:border-amber-500/40 hover:bg-slate-800/40 transition cursor-pointer group"
                        >
                          <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                            {d.name}
                          </span>
                          {d.frequency != null && (
                            <span className="font-mono text-xs font-bold text-amber-400">
                              {d.frequency}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reverse Mapped Disease List */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Reverse Mapped Diseases ({linkedList.length}):
                    </span>
                  </div>

                  {linkedList.length > 5 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={filterQuery}
                        onChange={(e) => setFilterQuery(e.target.value)}
                        placeholder="Filter diseases..."
                        className="w-full pl-8 pr-3 py-1 text-xs bg-slate-950 border border-slate-800 rounded-md text-slate-300 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                    {filteredDiseases.slice(0, 35).map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => onSelectDisease && onSelectDisease(item.code || item.name)}
                        className="p-2 bg-slate-950/30 border border-slate-800/80 rounded-lg flex items-center justify-between text-xs hover:bg-slate-800/40 hover:border-cyan-500/30 cursor-pointer group"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-medium text-slate-200 group-hover:text-cyan-300 truncate block">
                            {item.name}
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {item.category} → {item.subcategory}
                          </span>
                        </div>
                        {item.frequency != null ? (
                          <span className="font-mono font-bold text-cyan-400 shrink-0">
                            {item.frequency}%
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 shrink-0">Mapped</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CO-OCCURRENCE */}
            {activeSubTab === "cooccurrence" && (
              <div className="space-y-3 animate-fadeIn">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Strongest Dataset Symptom Co-Occurrences:
                </span>
                <div className="space-y-1.5">
                  {symptom.coOccurringSymptoms && symptom.coOccurringSymptoms.length > 0 ? (
                    symptom.coOccurringSymptoms.map((co, idx) => (
                      <div
                        key={idx}
                        onClick={() => onSelectSymptom && onSelectSymptom(co.symptomName.toLowerCase().replace(/[^a-z0-9]+/g, "_"))}
                        className="p-2.5 bg-slate-950/40 rounded-lg border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition cursor-pointer flex items-center justify-between text-xs group"
                      >
                        <span className="font-medium text-slate-200 group-hover:text-amber-300 capitalize">
                          {co.symptomName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-400">
                            {co.coOccurrenceCount} diseases
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No co-occurrence data indexed.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB: PROVENANCE */}
            {activeSubTab === "provenance" && (
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3 text-xs animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Source Sheet:</span>
                  <span className="font-mono text-emerald-400 font-bold">Symptom_Directory_Analysis</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Organ Domain:</span>
                  <span className="font-semibold text-slate-200">{symptom.organSystem}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Diagnostic Specificity:</span>
                  <span>{getSpecificityBadge(symptom.diagnosticSpecificity)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Clinical Urgency:</span>
                  <span>{getUrgencyBadge(symptom.urgencyTier)}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-6 text-center text-xs text-slate-400">
            Symptom record not found.
          </div>
        )}
      </div>

      {/* Footer */}
      {symptom && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2">
          {onNavigateToTree && (
            <button
              onClick={() => onNavigateToTree(symptom.id)}
              className="flex-1 py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-amber-600/20"
            >
              <span>Explore in Symptom Tree</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
