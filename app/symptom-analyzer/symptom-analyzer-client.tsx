"use client";

import React, { useState, useEffect } from "react";
import type { SymptomInferenceResult, SymptomRecord, InferenceCandidate } from "@/lib/medical/types";
import { SymptomInferenceGraphView } from "@/components/medical/symptom-inference-graph";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import { GamifiedHealthQuiz } from "@/components/medical/gamified-health-quiz";
import { RPGHealthQuestView } from "@/components/medical/rpg-health-quest";
import { AdaptiveDiagnosticGame } from "@/components/medical/adaptive-diagnostic-game";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Download,
  Flame,
  Gamepad2,
  HelpCircle,
  Layers,
  Network,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Trash2,
  Trophy,
  X,
} from "lucide-react";

interface Props {
  initialSymptoms: SymptomRecord[];
}

const PRESET_CASES = [
  {
    name: "Respiratory Infection (Flu-like)",
    symptoms: ["Fever", "Cough", "Fatigue", "Headache", "Sore Throat"],
    severity: 6,
    duration: 3,
  },
  {
    name: "Acute Cardiac Warning",
    symptoms: ["Chest Pain", "Shortness of Breath", "Sweating", "Dizziness"],
    severity: 9,
    duration: 1,
  },
  {
    name: "Gastrointestinal Distress",
    symptoms: ["Abdominal Pain", "Nausea", "Vomiting", "Diarrhea", "Fever"],
    severity: 7,
    duration: 2,
  },
  {
    name: "Metabolic / Endocrine Query",
    symptoms: ["Polyuria", "Polydipsia", "Weight Loss", "Fatigue"],
    severity: 4,
    duration: 14,
  },
];

export function SymptomAnalyzerClient({ initialSymptoms }: Props) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    "Fever",
    "Cough",
    "Fatigue",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SymptomRecord[]>([]);
  const [severity, setSeverity] = useState<number>(6);
  const [durationDays, setDurationDays] = useState<number>(3);
  const [age, setAge] = useState<number>(35);

  // Vitals state
  const [showVitals, setShowVitals] = useState(false);
  const [heartRate, setHeartRate] = useState<number | "">("");
  const [systolicBp, setSystolicBp] = useState<number | "">("");
  const [spO2, setSpO2] = useState<number | "">("");
  const [tempF, setTempF] = useState<number | "">("");

  // Analysis result state
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SymptomInferenceResult | null>(null);
  const [activeTab, setActiveTab] = useState<"graph" | "candidates" | "reasoning">("graph");
  const [inspectDiseaseCode, setInspectDiseaseCode] = useState<string | null>(null);

  // Filter symptoms search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const filtered = initialSymptoms
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.organSystem.toLowerCase().includes(q)
      )
      .slice(0, 8);
    setSearchResults(filtered);
  }, [searchQuery, initialSymptoms]);

  // Run initial inference
  useEffect(() => {
    runInference();
  }, []);

  const runInference = async (overrideSymptoms?: string[]) => {
    const syms = overrideSymptoms || selectedSymptoms;
    if (syms.length === 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/medical/infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: syms,
          severity,
          durationDays,
          age,
          vitals: showVitals
            ? {
                heartRate: heartRate !== "" ? Number(heartRate) : undefined,
                systolicBp: systolicBp !== "" ? Number(systolicBp) : undefined,
                spO2: spO2 !== "" ? Number(spO2) : undefined,
                tempF: tempF !== "" ? Number(tempF) : undefined,
              }
            : undefined,
          limit: 10,
        }),
      });

      const data = await res.json();
      if (data.ok) {
        setResult(data.data);
      }
    } catch (err) {
      console.error("Inference fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const addSymptom = (name: string) => {
    if (!selectedSymptoms.includes(name)) {
      const updated = [...selectedSymptoms, name];
      setSelectedSymptoms(updated);
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  const removeSymptom = (name: string) => {
    const updated = selectedSymptoms.filter((s) => s !== name);
    setSelectedSymptoms(updated);
  };

  const applyPreset = (preset: (typeof PRESET_CASES)[0]) => {
    setSelectedSymptoms(preset.symptoms);
    setSeverity(preset.severity);
    setDurationDays(preset.duration);
    runInference(preset.symptoms);
  };

  const downloadInferenceJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `symptom_inference_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Mode toggle
  const [analysisMode, setAnalysisMode] = useState<"direct" | "quiz" | "rpg" | "arena">("direct");

  return (
    <div className="space-y-6">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-border w-fit">
        <button
          onClick={() => setAnalysisMode("direct")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            analysisMode === "direct"
              ? "bg-white dark:bg-slate-800 text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Stethoscope className="w-4 h-4 text-primary" />
          Direct Symptom Selector
        </button>
        <button
          onClick={() => setAnalysisMode("arena")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            analysisMode === "arena"
              ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Sparkles className="w-4 h-4 text-indigo-500" />
          Diagnostic Arena (Drag &amp; Drop Deck + Adaptive Qs)
        </button>
        <button
          onClick={() => setAnalysisMode("rpg")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            analysisMode === "rpg"
              ? "bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Gamepad2 className="w-4 h-4 text-purple-500" />
          20-Question RPG Odyssey (localhost:1234)
        </button>
        <button
          onClick={() => setAnalysisMode("quiz")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            analysisMode === "quiz"
              ? "bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          Daily Habit &amp; Vitality Quiz
        </button>
      </div>

      {analysisMode === "arena" ? (
        <AdaptiveDiagnosticGame />
      ) : analysisMode === "rpg" ? (
        <RPGHealthQuestView />
      ) : analysisMode === "quiz" ? (
        <GamifiedHealthQuiz />
      ) : (
        <>
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-card p-6 rounded-2xl border border-border shadow-sm">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Backend Graph Differential Engine
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight flex items-center gap-2.5">
                <Stethoscope className="w-8 h-8 text-primary" />
                Symptom Differential &amp; Inference Graph
              </h1>
              <p className="text-sm text-ink-muted mt-1 max-w-2xl">
                Input patient symptoms to traverse the 8,724 disease nodes, compute
                differential diagnostic candidates, and generate an interactive
                reasoning graph.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {result && (
                <button
                  onClick={downloadInferenceJson}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-ink transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4 text-ink-muted" />
                  Export Inference JSON
                </button>
              )}
              <button
                onClick={() => runInference()}
                disabled={loading || selectedSymptoms.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                {loading ? "Analyzing..." : "Analyze & Build Graph"}
              </button>
            </div>
          </div>

      {/* Preset Case Quick-Select */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-2">
          ⚡ Quick Test Presets:
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_CASES.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="px-3 py-1.5 rounded-lg border border-border bg-slate-50 dark:bg-slate-900 hover:bg-primary/10 hover:border-primary/40 text-xs font-medium text-ink transition-colors"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form & Symptom Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Symptom Input & Parameters */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-card p-5 rounded-xl border border-border shadow-sm space-y-4">
            <h2 className="font-bold text-ink text-sm flex items-center justify-between">
              <span>Selected Symptoms ({selectedSymptoms.length})</span>
              {selectedSymptoms.length > 0 && (
                <button
                  onClick={() => setSelectedSymptoms([])}
                  className="text-xs text-red-500 hover:underline flex items-center gap-1 font-normal"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              )}
            </h2>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    addSymptom(searchQuery.trim());
                  }
                }}
                placeholder="Search or type symptom..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-ink"
              />

              {/* Autocomplete Dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-slate-900 border border-border rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto">
                  {searchResults.map((sym) => (
                    <button
                      key={sym.id}
                      onClick={() => addSymptom(sym.name)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between border-b border-border/50 last:border-0"
                    >
                      <span className="font-medium text-ink">{sym.name}</span>
                      <span className="text-[10px] text-ink-muted px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {sym.organSystem}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Symptoms Pills */}
            <div className="flex flex-wrap gap-1.5 min-h-[60px] p-2 bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-border/60">
              {selectedSymptoms.map((sym) => (
                <span
                  key={sym}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800"
                >
                  {sym}
                  <button
                    onClick={() => removeSymptom(sym)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {selectedSymptoms.length === 0 && (
                <span className="text-xs text-ink-muted italic self-center mx-auto">
                  No symptoms added yet. Type above or pick a preset.
                </span>
              )}
            </div>

            {/* Clinical Parameters */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div>
                <div className="flex justify-between text-xs font-medium text-ink mb-1">
                  <span>Severity Scale:</span>
                  <span className="font-bold text-amber-600">{severity} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={severity}
                  onChange={(e) => setSeverity(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-ink-muted block mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-border rounded-lg text-ink"
                  />
                </div>
                <div>
                  <label className="text-xs text-ink-muted block mb-1">Patient Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-border rounded-lg text-ink"
                  />
                </div>
              </div>

              {/* Optional Vitals Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowVitals(!showVitals)}
                  className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
                >
                  <Activity className="w-3.5 h-3.5" />
                  {showVitals ? "Hide Clinical Vitals" : "+ Add Clinical Vitals (SpO2, HR, BP, Temp)"}
                </button>

                {showVitals && (
                  <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900/80 rounded-lg border border-border space-y-2 text-xs animate-fadeIn">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-ink-muted block">SpO2 (%)</label>
                        <input
                          type="number"
                          placeholder="e.g. 98"
                          value={spO2}
                          onChange={(e) => setSpO2(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full px-2 py-1 bg-card border border-border rounded text-ink text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-ink-muted block">Heart Rate (bpm)</label>
                        <input
                          type="number"
                          placeholder="e.g. 78"
                          value={heartRate}
                          onChange={(e) => setHeartRate(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full px-2 py-1 bg-card border border-border rounded text-ink text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-ink-muted block">Systolic BP</label>
                        <input
                          type="number"
                          placeholder="e.g. 120"
                          value={systolicBp}
                          onChange={(e) => setSystolicBp(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full px-2 py-1 bg-card border border-border rounded text-ink text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-ink-muted block">Temp (°F)</label>
                        <input
                          type="number"
                          placeholder="e.g. 98.6"
                          value={tempF}
                          onChange={(e) => setTempF(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full px-2 py-1 bg-card border border-border rounded text-ink text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Triage Alert & Graph Visualizer & Ranking */}
        <div className="lg:col-span-2 space-y-6">
          {/* Triage Banner */}
          {result && (
            <div
              className={`p-4 rounded-xl border ${result.overallTriage.color} flex items-start gap-3 shadow-sm`}
            >
              <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm tracking-wide">
                    {result.overallTriage.badgeText}
                  </span>
                </div>
                <p className="text-xs leading-relaxed font-medium">
                  {result.overallTriage.reason}
                </p>
                <p className="text-xs leading-relaxed font-semibold opacity-90">
                  {result.overallTriage.escalationProtocol}
                </p>
                {result.overallTriage.criticalRedFlags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {result.overallTriage.criticalRedFlags.map((flag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-300"
                      >
                        ⚠️ {flag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("graph")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === "graph"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-ink-muted hover:text-ink"
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                Reasoning Graph
              </button>
              <button
                onClick={() => setActiveTab("candidates")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === "candidates"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-ink-muted hover:text-ink"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Candidate Differentials ({result?.candidates.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("reasoning")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === "reasoning"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-ink-muted hover:text-ink"
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Clinical Rationale & Questions
              </button>
            </div>
          </div>

          {/* Tab 1: Interactive Reasoning Graph */}
          {activeTab === "graph" && (
            <div className="space-y-4">
              {result && result.inferenceGraph.nodes.length > 0 ? (
                <SymptomInferenceGraphView
                  graph={result.inferenceGraph}
                  onSelectNode={(node) => {
                    if (node.type === "DISEASE" && node.meta?.code) {
                      setInspectDiseaseCode(node.meta.code);
                    }
                  }}
                />
              ) : (
                <div className="h-64 flex items-center justify-center bg-card rounded-xl border border-border text-ink-muted text-xs">
                  Run inference to build and view the diagnostic reasoning graph.
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Ranked Candidate Differentials */}
          {activeTab === "candidates" && (
            <div className="space-y-3">
              {result?.candidates.map((cand, idx) => (
                <div
                  key={cand.diseaseCode}
                  className="bg-card p-4 rounded-xl border border-border hover:border-primary/40 transition-all shadow-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black text-ink">
                        {idx + 1}
                      </span>
                      <div>
                        <h3 className="font-bold text-sm text-ink flex items-center gap-2">
                          <span>{cand.diseaseName}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              cand.confidenceTier === "HIGH"
                                ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                                : cand.confidenceTier === "MODERATE"
                                ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600"
                            }`}
                          >
                            {cand.confidenceTier} CONFIDENCE
                          </span>
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {cand.categoryName} → {cand.subcategoryName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                          {cand.matchScore}%
                        </span>
                        <span className="text-[10px] text-ink-muted block">Match Score</span>
                      </div>
                      <button
                        onClick={() => setInspectDiseaseCode(cand.diseaseCode)}
                        className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-primary hover:text-white rounded-lg text-xs font-semibold text-ink transition-colors"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>

                  {/* Matched Symptoms Prevalence Bars */}
                  <div>
                    <span className="text-[11px] font-semibold text-ink block mb-1.5">
                      Matched Symptoms ({cand.matchedSymptoms.length}):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {cand.matchedSymptoms.map((sym) => (
                        <div
                          key={sym.name}
                          className="p-2 rounded bg-slate-50 dark:bg-slate-900/60 border border-border/60 text-xs"
                        >
                          <div className="flex justify-between font-medium text-ink mb-1">
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              {sym.name}
                            </span>
                            <span className="text-ink-muted text-[10px]">
                              {typeof sym.frequency === "number" ? `${sym.frequency}%` : "Dataset Match"}
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full"
                              style={{ width: `${sym.frequency || 65}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Symptoms */}
                  {cand.missingCoreSymptoms.length > 0 && (
                    <div className="text-xs text-ink-muted flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="font-semibold text-ink">Expected but unmentioned:</span>
                      {cand.missingCoreSymptoms.map((m) => (
                        <span
                          key={m.name}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]"
                        >
                          {m.name} {m.frequency ? `(${m.frequency}%)` : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Clinical Reasoning & Questions */}
          {activeTab === "reasoning" && result && (
            <div className="space-y-4 bg-card p-5 rounded-xl border border-border shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-ink mb-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Diagnostic Rationale
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {result.clinicalReasoning}
                </p>
              </div>

              <div className="pt-3 border-t border-border">
                <h3 className="text-sm font-bold text-ink mb-2 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-500" />
                  Differential Discriminating Questions
                </h3>
                <ul className="space-y-2 text-xs text-ink">
                  {result.discriminatingQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-border/60 flex items-start gap-2"
                    >
                      <span className="font-bold text-primary shrink-0">{idx + 1}.</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
      </>
      )}

      {/* Disease Detail Slide-over Drawer */}
      <DiseaseDetailDrawer
        diseaseCode={inspectDiseaseCode}
        onClose={() => setInspectDiseaseCode(null)}
      />
    </div>
  );
}
