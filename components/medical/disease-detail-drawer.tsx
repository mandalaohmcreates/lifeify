"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Activity,
  AlertCircle,
  Stethoscope,
  Clock,
  Layers,
  HeartPulse,
  Thermometer,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Info,
  Download,
  Share2,
  Copy,
  Check,
  GitBranch,
  Database,
  FileCode,
  Users,
} from "lucide-react";
import type { DiseaseRecord } from "@/lib/medical/types";
import Link from "next/link";

type TabId = "overview" | "symptoms" | "clinical" | "triage" | "relationships" | "provenance" | "raw";

export function DiseaseDetailDrawer({
  diseaseCode,
  diseaseData,
  onClose,
  onSelectSymptom,
  onSelectDisease,
  onNavigateToTree,
}: {
  diseaseCode: string | null;
  diseaseData?: DiseaseRecord | null;
  onClose: () => void;
  onSelectSymptom?: (symptomName: string) => void;
  onSelectDisease?: (diseaseCode: string) => void;
  onNavigateToTree?: (nodeId: string) => void;
}) {
  const [disease, setDisease] = useState<DiseaseRecord | null>(diseaseData || null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedRaw, setCopiedRaw] = useState(false);

  useEffect(() => {
    if (diseaseData) {
      setDisease(diseaseData);
      return;
    }
    if (!diseaseCode) {
      setDisease(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    fetch(`/api/medical/disease/${encodeURIComponent(diseaseCode)}`)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success) {
          setDisease(data.disease);
        }
      })
      .catch((err) => console.error("Error fetching disease:", err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [diseaseCode, diseaseData]);

  if (!diseaseCode && !diseaseData) return null;

  const getSeverityBadge = (tier: string) => {
    const t = tier?.toLowerCase() || "";
    if (t.includes("critical") || t.includes("severe") || t.includes("urgent")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          {tier}
        </span>
      );
    }
    if (t.includes("moderate")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          {tier}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
        <Activity className="w-3.5 h-3.5 text-emerald-400" />
        {tier || "Standard"}
      </span>
    );
  };

  const getTriageBadge = (triage: string) => {
    const t = triage?.toLowerCase() || "";
    if (t.includes("emergency")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-600/30 text-red-300 border border-red-500/40 animate-pulse">
          <HeartPulse className="w-3.5 h-3.5 text-red-400" />
          {triage}
        </span>
      );
    }
    if (t.includes("doctor")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
          <Stethoscope className="w-3.5 h-3.5 text-blue-400" />
          {triage}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
        <Clock className="w-3.5 h-3.5 text-teal-400" />
        {triage || "Routine"}
      </span>
    );
  };

  const copyRawRecord = () => {
    if (!disease) return;
    navigator.clipboard.writeText(JSON.stringify(disease.rawRecord || disease, null, 2));
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  const exportKnowledgeCard = () => {
    if (!disease) return;
    const cardData = {
      title: disease.name,
      code: disease.code,
      category: `${disease.categoryName} (${disease.subcategoryName})`,
      severity: disease.clinicalSeverityTier,
      triage: disease.triageRecommendation,
      symptoms: disease.allSymptoms.map((s) => `${s.name}${s.frequency ? ` (${s.frequency}%)` : ""}`),
      evidence: disease.provenance,
      exportTimestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(cardData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KnowledgeCard_${disease.code}_${disease.name.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: TabId; label: string; icon: any }> = [
    { id: "overview", label: "Overview", icon: Info },
    { id: "symptoms", label: "Symptoms", icon: Activity },
    { id: "clinical", label: "Clinical Data", icon: Sparkles },
    { id: "triage", label: "Triage", icon: ShieldAlert },
    { id: "relationships", label: "Neighborhood", icon: GitBranch },
    { id: "provenance", label: "Provenance", icon: Database },
    { id: "raw", label: "Raw Record", icon: FileCode },
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-slate-900/95 backdrop-blur-2xl border-l border-slate-700/80 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
      {/* Drawer Header */}
      <div className="p-5 border-b border-slate-800 bg-slate-950/70 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {disease?.code || diseaseCode}
              </span>
              <span className="text-xs text-slate-400 truncate">
                {disease?.categoryName}
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight break-words">
              {disease?.name || "Loading Disease Profile..."}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={exportKnowledgeCard}
              title="Export Knowledge Card (JSON)"
              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 7 Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1 border-t border-slate-800/80">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Drawer Body with 7 Tabs */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
        {isLoading && !disease ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Activity className="w-8 h-8 text-cyan-400 animate-spin" />
            <span className="text-sm font-medium">Fetching clinical taxonomy...</span>
          </div>
        ) : disease ? (
          <>
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-5 animate-fadeIn">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Clinical Severity
                    </span>
                    <div>{getSeverityBadge(disease.clinicalSeverityTier)}</div>
                  </div>
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Triage Recommendation
                    </span>
                    <div>{getTriageBadge(disease.triageRecommendation)}</div>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Medical Category:</span>
                    <span className="font-semibold text-slate-200">{disease.categoryName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Taxonomy Subcategory:</span>
                    <span className="font-semibold text-slate-200">{disease.subcategoryName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Symptom Mapping Model:</span>
                    <span className="font-mono text-cyan-400">{disease.symptomMappingModel || "Ontology Association"}</span>
                  </div>
                  {disease.referenceMatchedDisease && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Reference Matched:</span>
                      <span className="text-amber-300 font-medium">{disease.referenceMatchedDisease}</span>
                    </div>
                  )}
                </div>

                {/* Quick Symptoms Preview */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Primary Documented Symptoms ({disease.allSymptoms?.length || 0}):
                    </span>
                    <button
                      onClick={() => setActiveTab("symptoms")}
                      className="text-xs text-cyan-400 hover:underline font-medium"
                    >
                      View All with Frequencies
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {disease.allSymptoms.slice(0, 6).map((symp, idx) => (
                      <div
                        key={idx}
                        onClick={() => onSelectSymptom && onSelectSymptom(symp.name)}
                        className="p-2 bg-slate-950/40 rounded-lg border border-slate-800/80 hover:border-cyan-500/40 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <span className="capitalize truncate text-slate-300 pr-1">{symp.name}</span>
                        {symp.frequency != null && (
                          <span className="font-mono font-bold text-cyan-400 shrink-0">{symp.frequency}%</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SYMPTOMS */}
            {activeTab === "symptoms" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Symptoms &amp; Dataset Prevalence Frequencies</span>
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    {disease.allSymptoms?.length || 0} documented
                  </span>
                </div>

                <div className="space-y-2">
                  {disease.allSymptoms.map((symptom, idx) => {
                    const freq = symptom.frequency != null ? symptom.frequency : null;
                    return (
                      <div
                        key={idx}
                        onClick={() => onSelectSymptom && onSelectSymptom(symptom.name)}
                        className="group p-2.5 rounded-lg bg-slate-950/40 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-800/40 transition cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-300 group-hover:text-cyan-300 capitalize flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                            {symptom.name}
                          </span>
                          <span className="font-mono font-bold text-cyan-400 text-xs">
                            {freq != null ? `${freq}%` : "Documented"}
                          </span>
                        </div>
                        {freq != null && (
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 group-hover:from-cyan-400 group-hover:to-indigo-400 transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(8, freq))}%` }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: CLINICAL DATA */}
            {activeTab === "clinical" && (
              <div className="space-y-4 animate-fadeIn">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>Empirical Clinical Profiles &amp; Cohort Metrics</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase">Cases Analyzed:</span>
                    <p className="text-base font-bold text-cyan-300">
                      {disease.casesAnalyzed != null ? disease.casesAnalyzed : "Not available in dataset"}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase">Clinical Pain Scale:</span>
                    <p className="text-base font-bold text-purple-300">
                      {disease.clinicalPainScale || "Not available in dataset"}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Vitals Baseline Summary:</span>
                    <span className="font-medium text-slate-200">
                      {disease.vitalsBaselineSummary || "Standard Outpatient Baseline"}
                    </span>
                  </div>
                </div>

                {disease.prevalenceBreakdown && (
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                      Symptom Prevalence Range Breakdowns:
                    </span>
                    <div className="space-y-1.5 text-xs">
                      {Object.entries(disease.prevalenceBreakdown).map(([range, val]) => {
                        if (!val) return null;
                        return (
                          <div key={range} className="p-2 bg-slate-950/40 rounded-lg border border-slate-800">
                            <span className="font-mono text-[10px] text-amber-400 font-bold block">{range}% Range:</span>
                            <span className="text-slate-300 text-[11px]">{val}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: TRIAGE */}
            {activeTab === "triage" && (
              <div className="space-y-4 animate-fadeIn">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Triage Pathways &amp; Management Protocols</span>
                </h3>

                <div className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-300">Triage Tier:</span>
                    {getTriageBadge(disease.triageRecommendation)}
                  </div>
                  {disease.triageRule ? (
                    <>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="bg-slate-900/60 p-2 rounded">
                          <span className="text-[9px] text-slate-400 block">Avg SpO2</span>
                          <span className="font-bold text-emerald-400">{disease.triageRule.avgSpO2Pct}%</span>
                        </div>
                        <div className="bg-slate-900/60 p-2 rounded">
                          <span className="text-[9px] text-slate-400 block">Heart Rate</span>
                          <span className="font-bold text-rose-400">{disease.triageRule.avgHeartRateBpm} BPM</span>
                        </div>
                        <div className="bg-slate-900/60 p-2 rounded">
                          <span className="text-[9px] text-slate-400 block">Pain Score</span>
                          <span className="font-bold text-amber-400">{disease.triageRule.avgPainScale}/10</span>
                        </div>
                      </div>
                      <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 text-xs text-slate-300 space-y-1">
                        <span className="text-[10px] font-semibold text-rose-300 uppercase block">Management Protocol:</span>
                        <p className="leading-relaxed">{disease.triageRule.clinicalManagementProtocol}</p>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Standard protocol corresponding to <strong>{disease.triageRecommendation}</strong> level.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: RELATIONSHIPS / NEIGHBORHOOD */}
            {activeTab === "relationships" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Disease Neighborhood (Dataset Relationships)</span>
                  </h3>
                  <span className="text-[11px] font-mono text-cyan-400">
                    {disease.neighborhood?.length || 0} peer matches
                  </span>
                </div>

                <div className="space-y-2">
                  {disease.neighborhood && disease.neighborhood.length > 0 ? (
                    disease.neighborhood.map((peer, idx) => (
                      <div
                        key={idx}
                        onClick={() => onSelectDisease && onSelectDisease(peer.code)}
                        className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-800/40 transition cursor-pointer space-y-1 group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                            {peer.name}
                          </span>
                          <span className="text-[10px] font-mono text-cyan-400">
                            [{peer.code}]
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-300/90 font-medium">
                          {peer.relationshipReason}
                        </p>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {peer.category} → {peer.subcategory}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-slate-950/40 rounded-xl text-center text-xs text-slate-400">
                      No direct neighborhood peers indexed for this code.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: PROVENANCE */}
            {activeTab === "provenance" && (
              <div className="space-y-4 animate-fadeIn">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Data Provenance &amp; Dataset Evidence</span>
                </h3>

                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Source Sheet:</span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {disease.provenance?.sourceSheet || "Master_Disease_Catalog"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Mapping Model:</span>
                    <span className="text-slate-200 font-medium">
                      {disease.provenance?.mappingModel || disease.symptomMappingModel || "Direct Verified Match"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Evidence Classification:</span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      {disease.provenance?.evidenceType || "Dataset Association"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">ETL Pipeline Run:</span>
                    <span className="font-mono text-slate-400">
                      {disease.provenance?.processedAt || "2023 v2 Dataset Run"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: RAW RECORD */}
            {activeTab === "raw" && (
              <div className="space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-slate-400" />
                    <span>Normalized Dataset Record (JSON)</span>
                  </h3>
                  <button
                    onClick={copyRawRecord}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
                  >
                    {copiedRaw ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRaw ? "Copied" : "Copy JSON"}</span>
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-80 custom-scrollbar">
                  {JSON.stringify(disease.rawRecord || disease, null, 2)}
                </pre>
              </div>
            )}
          </>
        ) : (
          <div className="p-6 text-center text-xs text-slate-400">
            Disease record not found.
          </div>
        )}
      </div>

      {/* Drawer Footer Actions */}
      {disease && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2">
          {onNavigateToTree && (
            <button
              onClick={() => onNavigateToTree(disease.code)}
              className="flex-1 py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-600/20"
            >
              <span>Locate in Knowledge Tree</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
          <Link
            href={`/compare?a=${encodeURIComponent(disease.code)}`}
            className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-lg text-xs transition flex items-center justify-center gap-1 border border-slate-700"
          >
            <span>Compare Disease</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      )}
    </div>
  );
}
