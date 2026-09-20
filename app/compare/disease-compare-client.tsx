"use client";

import React, { useState, useEffect } from "react";
import {
  GitCompare,
  Search,
  Activity,
  Layers,
  ShieldAlert,
  Stethoscope,
  HeartPulse,
  Download,
  Share2,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from "lucide-react";
import type { DiseaseCompact, DiseaseComparisonResult } from "@/lib/medical/types";
import Link from "next/link";

export function DiseaseCompareClient({
  diseases,
  initialA = "01.01.001",
  initialB = "01.01.002",
}: {
  diseases: DiseaseCompact[];
  initialA?: string;
  initialB?: string;
}) {
  const [codeA, setCodeA] = useState(initialA || diseases[0]?.code || "");
  const [codeB, setCodeB] = useState(initialB || diseases[1]?.code || "");
  const [comparison, setComparison] = useState<DiseaseComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchA, setSearchA] = useState("");
  const [searchB, setSearchB] = useState("");

  const filteredA = diseases.filter(
    (d) =>
      !searchA ||
      d.name.toLowerCase().includes(searchA.toLowerCase()) ||
      d.code.toLowerCase().includes(searchA.toLowerCase())
  ).slice(0, 30);

  const filteredB = diseases.filter(
    (d) =>
      !searchB ||
      d.name.toLowerCase().includes(searchB.toLowerCase()) ||
      d.code.toLowerCase().includes(searchB.toLowerCase())
  ).slice(0, 30);

  useEffect(() => {
    if (!codeA || !codeB) return;
    let isMounted = true;
    setIsLoading(true);

    fetch(`/api/medical/compare?a=${encodeURIComponent(codeA)}&b=${encodeURIComponent(codeB)}`)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success) {
          setComparison(data.comparison);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [codeA, codeB]);

  const exportComparison = () => {
    if (!comparison) return;
    const exportData = {
      comparisonTitle: `${comparison.diseaseA.name} vs ${comparison.diseaseB.name}`,
      diseaseA: {
        code: comparison.diseaseA.code,
        name: comparison.diseaseA.name,
        category: comparison.diseaseA.categoryName,
        severity: comparison.diseaseA.clinicalSeverityTier,
        triage: comparison.diseaseA.triageRecommendation,
      },
      diseaseB: {
        code: comparison.diseaseB.code,
        name: comparison.diseaseB.name,
        category: comparison.diseaseB.categoryName,
        severity: comparison.diseaseB.clinicalSeverityTier,
        triage: comparison.diseaseB.triageRecommendation,
      },
      jaccardSimilarity: comparison.jaccardSimilarity,
      overlapCoefficient: comparison.overlapCoefficient,
      sharedSymptoms: comparison.sharedSymptoms,
      uniqueToA: comparison.uniqueA,
      uniqueToB: comparison.uniqueB,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Disease_Comparison_${comparison.diseaseA.code}_vs_${comparison.diseaseB.code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <GitCompare className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Disease Comparison &amp; Cohort Overlap Analysis
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Compare two diseases side-by-side: shared symptoms, unique prevalence profiles, taxonomy alignments, and empirical metrics.
          </p>
        </div>
        {comparison && (
          <button
            onClick={exportComparison}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition border border-slate-700 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Comparison (JSON)</span>
          </button>
        )}
      </div>

      {/* Disease Selectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Selector A */}
        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
            Select Disease A:
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchA}
              onChange={(e) => setSearchA(e.target.value)}
              placeholder="Search Disease A..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <select
            value={codeA}
            onChange={(e) => setCodeA(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {filteredA.map((d) => (
              <option key={d.code} value={d.code}>
                [{d.code}] {d.name} ({d.categoryName})
              </option>
            ))}
          </select>
        </div>

        {/* Selector B */}
        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-purple-400 uppercase tracking-wider block">
            Select Disease B:
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchB}
              onChange={(e) => setSearchB(e.target.value)}
              placeholder="Search Disease B..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>
          <select
            value={codeB}
            onChange={(e) => setCodeB(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          >
            {filteredB.map((d) => (
              <option key={d.code} value={d.code}>
                [{d.code}] {d.name} ({d.categoryName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 text-center text-slate-400 flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 text-cyan-400 animate-spin" />
          <span className="text-sm font-medium">Computing symptom matrix and statistical overlap...</span>
        </div>
      ) : comparison ? (
        <div className="space-y-6 animate-fadeIn">
          {/* Similarity & Overlap Metric Barometer */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Jaccard Similarity</span>
              <p className="text-2xl font-bold text-cyan-300 font-mono">
                {(comparison.jaccardSimilarity * 100).toFixed(1)}%
              </p>
              <span className="text-[9px] text-slate-500">Intersection / Union</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Overlap Coefficient</span>
              <p className="text-2xl font-bold text-indigo-300 font-mono">
                {(comparison.overlapCoefficient * 100).toFixed(1)}%
              </p>
              <span className="text-[9px] text-slate-500">Shared / Min Size</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Shared Symptoms</span>
              <p className="text-2xl font-bold text-amber-300 font-mono">
                {comparison.sharedSymptoms.length}
              </p>
              <span className="text-[9px] text-slate-500">Co-occurring in both</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Taxonomy Match</span>
              <p className="text-sm font-bold text-emerald-300 pt-1">
                {comparison.sharedSubcategory
                  ? "Same Subcategory"
                  : comparison.sharedCategory
                  ? "Same Category"
                  : "Different Domain"}
              </p>
              <span className="text-[9px] text-slate-500">Ontology Alignment</span>
            </div>
          </div>

          {/* Side-by-Side Metadata Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Disease A Card */}
            <div className="p-5 bg-gradient-to-br from-cyan-950/20 to-slate-900 rounded-2xl border border-cyan-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                  [{comparison.diseaseA.code}]
                </span>
                <span className="text-xs text-slate-400">{comparison.diseaseA.clinicalSeverityTier}</span>
              </div>
              <h2 className="text-lg font-bold text-white">{comparison.diseaseA.name}</h2>
              <div className="text-xs text-slate-300 space-y-1.5 pt-1 border-t border-slate-800">
                <p><strong>Category:</strong> {comparison.diseaseA.categoryName}</p>
                <p><strong>Subcategory:</strong> {comparison.diseaseA.subcategoryName}</p>
                <p><strong>Triage:</strong> {comparison.diseaseA.triageRecommendation}</p>
                <p><strong>Cases:</strong> {comparison.diseaseA.casesAnalyzed != null ? comparison.diseaseA.casesAnalyzed : "Not available in dataset"}</p>
                <p><strong>Pain Scale:</strong> {comparison.diseaseA.clinicalPainScale || "Not available in dataset"}</p>
              </div>
            </div>

            {/* Disease B Card */}
            <div className="p-5 bg-gradient-to-br from-purple-950/20 to-slate-900 rounded-2xl border border-purple-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                  [{comparison.diseaseB.code}]
                </span>
                <span className="text-xs text-slate-400">{comparison.diseaseB.clinicalSeverityTier}</span>
              </div>
              <h2 className="text-lg font-bold text-white">{comparison.diseaseB.name}</h2>
              <div className="text-xs text-slate-300 space-y-1.5 pt-1 border-t border-slate-800">
                <p><strong>Category:</strong> {comparison.diseaseB.categoryName}</p>
                <p><strong>Subcategory:</strong> {comparison.diseaseB.subcategoryName}</p>
                <p><strong>Triage:</strong> {comparison.diseaseB.triageRecommendation}</p>
                <p><strong>Cases:</strong> {comparison.diseaseB.casesAnalyzed != null ? comparison.diseaseB.casesAnalyzed : "Not available in dataset"}</p>
                <p><strong>Pain Scale:</strong> {comparison.diseaseB.clinicalPainScale || "Not available in dataset"}</p>
              </div>
            </div>
          </div>

          {/* Tri-Column Symptoms Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Unique to Disease A */}
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Unique to {comparison.diseaseA.name} ({comparison.uniqueA.length}):
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {comparison.uniqueA.map((s, idx) => (
                  <div key={idx} className="p-2 bg-slate-950/50 rounded-lg border border-slate-800/80 text-xs flex items-center justify-between">
                    <span className="text-slate-300 capitalize truncate pr-1">{s.name}</span>
                    {s.frequency != null && <span className="font-mono font-bold text-cyan-400 shrink-0">{s.frequency}%</span>}
                  </div>
                ))}
                {comparison.uniqueA.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center">No unique symptoms.</p>
                )}
              </div>
            </div>

            {/* Shared Symptoms */}
            <div className="p-4 bg-slate-900/80 rounded-xl border border-amber-500/30 space-y-3">
              <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Shared Symptoms ({comparison.sharedSymptoms.length}):</span>
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {comparison.sharedSymptoms.map((s, idx) => (
                  <div key={idx} className="p-2 bg-slate-950/70 rounded-lg border border-slate-800 text-xs space-y-1">
                    <span className="text-slate-200 capitalize font-medium block truncate">{s.name}</span>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>A: <strong className="text-cyan-400">{s.freqA != null ? `${s.freqA}%` : "Mapped"}</strong></span>
                      <span>B: <strong className="text-purple-400">{s.freqB != null ? `${s.freqB}%` : "Mapped"}</strong></span>
                    </div>
                  </div>
                ))}
                {comparison.sharedSymptoms.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center">No shared symptoms in dataset.</p>
                )}
              </div>
            </div>

            {/* Unique to Disease B */}
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Unique to {comparison.diseaseB.name} ({comparison.uniqueB.length}):
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {comparison.uniqueB.map((s, idx) => (
                  <div key={idx} className="p-2 bg-slate-950/50 rounded-lg border border-slate-800/80 text-xs flex items-center justify-between">
                    <span className="text-slate-300 capitalize truncate pr-1">{s.name}</span>
                    {s.frequency != null && <span className="font-mono font-bold text-purple-400 shrink-0">{s.frequency}%</span>}
                  </div>
                ))}
                {comparison.uniqueB.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center">No unique symptoms.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
