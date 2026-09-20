"use client";

import React, { useState, useEffect } from "react";
import { 
  AgentPersonaId, 
  AgentPersona, 
  AGENT_PERSONAS,
  AdaptiveInferenceState,
  AdaptiveQuestion 
} from "@/lib/medical/adaptive-types";
import { DragDropSymptomDeck } from "./drag-drop-symptom-deck";
import { 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Activity, 
  ShieldAlert, 
  ArrowRight, 
  RotateCcw, 
  TrendingUp, 
  Network, 
  BrainCircuit, 
  Check, 
  X,
  Stethoscope
} from "lucide-react";
import Link from "next/link";

export function AdaptiveDiagnosticGame() {
  const [selectedPersonaId, setSelectedPersonaId] = useState<AgentPersonaId>("CLINICAL_DETECTIVE");
  const [step, setStep] = useState<"DECK_SELECTION" | "QUESTIONING_LOOP" | "FINAL_REVELATION">("DECK_SELECTION");
  
  // Game State
  const [confirmedSymptoms, setConfirmedSymptoms] = useState<string[]>([]);
  const [deniedSymptoms, setDeniedSymptoms] = useState<string[]>([]);
  const [questionHistory, setQuestionHistory] = useState<Array<{ questionId: string; symptom: string; answer: "YES" | "NO" | "UNSURE" }>>([]);
  
  // Adaptive Server State
  const [currentState, setCurrentState] = useState<AdaptiveInferenceState | null>(null);
  const [isLoadingStep, setIsLoadingStep] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedPersona = AGENT_PERSONAS[selectedPersonaId];

  const handleAddSymptom = (symptomName: string) => {
    if (!confirmedSymptoms.includes(symptomName)) {
      setConfirmedSymptoms((prev) => [...prev, symptomName]);
    }
  };

  const handleRemoveSymptom = (symptomName: string) => {
    setConfirmedSymptoms((prev) => prev.filter((s) => s !== symptomName));
  };

  const handleClearSymptoms = () => {
    setConfirmedSymptoms([]);
  };

  // Fetch adaptive step from API
  const fetchAdaptiveStep = async (
    confirmed: string[], 
    denied: string[], 
    history: Array<{ questionId: string; symptom: string; answer: "YES" | "NO" | "UNSURE" }>
  ) => {
    setIsLoadingStep(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/medical/adaptive-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaId: selectedPersonaId,
          confirmedSymptoms: confirmed,
          deniedSymptoms: denied,
          questionHistory: history,
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        const state: AdaptiveInferenceState = data.data;
        setCurrentState(state);

        if (state.isConverged) {
          setStep("FINAL_REVELATION");
        } else {
          setStep("QUESTIONING_LOOP");
        }
      } else {
        setErrorMessage(data.error || "Failed to calculate differential workup.");
      }
    } catch (err) {
      setErrorMessage("Network error connecting to diagnostic inference engine.");
    } finally {
      setIsLoadingStep(false);
    }
  };

  const handleStartInquiry = () => {
    if (confirmedSymptoms.length === 0) return;
    fetchAdaptiveStep(confirmedSymptoms, deniedSymptoms, questionHistory);
  };

  const handleAnswerQuestion = (answer: "YES" | "NO" | "UNSURE") => {
    if (!currentState || !currentState.nextQuestion) return;

    const activeQuestion = currentState.nextQuestion;
    const newHistory = [
      ...questionHistory,
      {
        questionId: activeQuestion.questionId,
        symptom: activeQuestion.symptomTested,
        answer,
      },
    ];

    let newConfirmed = [...confirmedSymptoms];
    let newDenied = [...deniedSymptoms];

    if (answer === "YES") {
      if (!newConfirmed.includes(activeQuestion.symptomTested)) {
        newConfirmed.push(activeQuestion.symptomTested);
      }
    } else if (answer === "NO") {
      if (!newDenied.includes(activeQuestion.symptomTested)) {
        newDenied.push(activeQuestion.symptomTested);
      }
    }

    setQuestionHistory(newHistory);
    setConfirmedSymptoms(newConfirmed);
    setDeniedSymptoms(newDenied);

    fetchAdaptiveStep(newConfirmed, newDenied, newHistory);
  };

  const handleRestart = () => {
    setConfirmedSymptoms([]);
    setDeniedSymptoms([]);
    setQuestionHistory([]);
    setCurrentState(null);
    setStep("DECK_SELECTION");
  };

  const topCandidate = currentState?.currentCandidates?.[0] || null;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Bar: Persona Selection */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">
              Adaptive Medical Diagnostic Arena
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Knowledge-Graph Driven Bayesian Differential Engine across 8,724 Diseases
          </p>
        </div>

        {/* Persona Switcher Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/80">
          {(Object.keys(AGENT_PERSONAS) as AgentPersonaId[]).map((pId) => {
            const p = AGENT_PERSONAS[pId];
            const isSelected = selectedPersonaId === pId;
            return (
              <button
                key={pId}
                onClick={() => {
                  setSelectedPersonaId(pId);
                  if (currentState && step === "QUESTIONING_LOOP") {
                    // Re-calculate question phrasing for newly selected persona
                    fetchAdaptiveStep(confirmedSymptoms, deniedSymptoms, questionHistory);
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
                title={p.title}
              >
                <span>{p.avatar}</span>
                <span className="hidden sm:inline">{p.name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: DECK SELECTION */}
      {step === "DECK_SELECTION" && (
        <DragDropSymptomDeck
          selectedSymptoms={confirmedSymptoms}
          onAddSymptom={handleAddSymptom}
          onRemoveSymptom={handleRemoveSymptom}
          onClearSymptoms={handleClearSymptoms}
          onProceedToInquiry={handleStartInquiry}
          selectedPersona={selectedPersona}
        />
      )}

      {/* STEP 2: QUESTIONING LOOP */}
      {step === "QUESTIONING_LOOP" && currentState && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300">
          
          {/* Left / Main Column: Adaptive Question Card (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Agent Dialogue Card */}
            <div className={`p-6 rounded-2xl border bg-gradient-to-br ${selectedPersona.bgGradient} border-indigo-500/30 shadow-2xl relative overflow-hidden`}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-3xl shadow-inner shrink-0">
                  {selectedPersona.avatar}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-base">
                      {selectedPersona.name}
                    </h3>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Step {questionHistory.length + 1}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-300 font-mono">
                    {selectedPersona.title}
                  </p>
                </div>
              </div>

              {/* Persona Question Prompt */}
              {currentState.nextQuestion ? (
                <div className="mt-5 space-y-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 text-slate-100 shadow-inner">
                    <p className="text-base font-medium leading-relaxed">
                      &quot;{currentState.nextQuestion.personaPrompt}&quot;
                    </p>
                    <p className="text-xs text-indigo-300/80 mt-2 italic flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{currentState.nextQuestion.personaExplanation}</span>
                    </p>
                  </div>

                  {/* Target Symptom Pill */}
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-slate-400">Testing discriminating symptom:</span>
                    <span className="font-semibold text-amber-300 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-500/30">
                      {currentState.nextQuestion.symptomTested}
                    </span>
                  </div>

                  {/* Yes / No / Unsure Buttons */}
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <button
                      onClick={() => handleAnswerQuestion("YES")}
                      disabled={isLoadingStep}
                      className="py-3 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-sm flex flex-col items-center gap-1 transition-all shadow-lg shadow-emerald-600/20 border border-emerald-400/30"
                    >
                      <Check className="w-5 h-5" />
                      <span>Yes / Present</span>
                    </button>

                    <button
                      onClick={() => handleAnswerQuestion("NO")}
                      disabled={isLoadingStep}
                      className="py-3 px-2 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-semibold text-sm flex flex-col items-center gap-1 transition-all shadow-lg shadow-rose-600/20 border border-rose-400/30"
                    >
                      <X className="w-5 h-5" />
                      <span>No / Absent</span>
                    </button>

                    <button
                      onClick={() => handleAnswerQuestion("UNSURE")}
                      disabled={isLoadingStep}
                      className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-sm flex flex-col items-center gap-1 transition-all shadow-lg border border-slate-700"
                    >
                      <HelpCircle className="w-5 h-5 text-amber-400" />
                      <span>Unsure / Mild</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-4 text-center">
                  <p className="text-sm text-slate-300">Differential narrowed. Finalizing diagnostic conclusion...</p>
                </div>
              )}
            </div>

            {/* Question History Breadcrumbs */}
            {questionHistory.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Inquiry Trail & Symptom Verifications
                </h4>
                <div className="space-y-2">
                  {questionHistory.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-950/60 border border-slate-800"
                    >
                      <span className="font-medium text-slate-200">
                        {idx + 1}. Tested: <strong>{item.symptom}</strong>
                      </span>
                      <span className={`px-2 py-0.5 rounded-md font-semibold ${
                        item.answer === "YES"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : item.answer === "NO"
                          ? "bg-rose-950 text-rose-400 border border-rose-800"
                          : "bg-slate-800 text-slate-300"
                      }`}>
                        {item.answer}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Differential Probability Engine (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Probability Shift Card */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-semibold text-white">
                    Differential Probability Shift
                  </h4>
                </div>
                <span className="text-xs font-mono text-indigo-400">
                  {currentState.currentCandidates.length} Differential Candidates
                </span>
              </div>

              {/* Progress bars for top candidates */}
              <div className="space-y-3 pt-2">
                {currentState.currentCandidates.slice(0, 5).map((cand, idx) => (
                  <div key={cand.diseaseCode || `cand_${idx}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200 flex items-center gap-1.5 truncate max-w-[200px]">
                        <span className="text-[10px] w-4 h-4 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-mono">
                          {idx + 1}
                        </span>
                        <span>{cand.diseaseName}</span>
                      </span>
                      <span className="font-mono font-semibold text-indigo-300">
                        {cand.matchScore}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          idx === 0
                            ? "bg-gradient-to-r from-indigo-500 to-purple-500"
                            : "bg-indigo-700/60"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, cand.matchScore))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Symptom Stats */}
              <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                  <div className="font-bold text-sm">{confirmedSymptoms.length}</div>
                  <div className="text-[10px] text-slate-400">Confirmed</div>
                </div>
                <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300">
                  <div className="font-bold text-sm">{deniedSymptoms.length}</div>
                  <div className="text-[10px] text-slate-400">Ruled Out</div>
                </div>
              </div>
            </div>

            {/* Quick Abort / Back CTA */}
            <div className="flex items-center justify-between text-xs">
              <button
                onClick={handleRestart}
                className="text-slate-400 hover:text-rose-400 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Evaluation
              </button>

              <button
                onClick={() => setStep("FINAL_REVELATION")}
                className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium transition-colors"
              >
                <span>Conclude Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: FINAL REVELATION & ORACLE REPORT */}
      {step === "FINAL_REVELATION" && topCandidate && (
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-indigo-500/50 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
          
          {/* Persona Final Verdict Header */}
          <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left pb-6 border-b border-slate-800">
            <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center text-5xl shadow-xl">
              {selectedPersona.avatar}
            </div>
            <div className="flex-1 space-y-1">
              <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-mono uppercase tracking-wider">
                Differential Conclusion Achieved
              </span>
              <h2 className="text-2xl font-bold text-white">
                {selectedPersona.name}&apos;s Diagnostic Verdict
              </h2>
              <p className="text-sm text-slate-300 italic">
                &quot;{selectedPersona.revelationDialogue}&quot;
              </p>
            </div>
          </div>

          {/* Prime Identified Disease Hero Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-purple-950/60 to-slate-900 border border-indigo-500/40 shadow-inner flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  {topCandidate.categoryName}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {topCandidate.subcategoryName}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
                {topCandidate.diseaseName}
              </h1>
              <p className="text-xs text-slate-300 max-w-xl">
                Matched through iterative entropy minimization against 8,724 condition nodes in the medical knowledge graph.
              </p>
            </div>

            <div className="text-center p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 shadow-lg shrink-0">
              <div className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-400 to-purple-400 font-mono">
                {topCandidate.matchScore}%
              </div>
              <div className="text-xs text-slate-400 font-medium mt-1">
                Convergence Match
              </div>
            </div>
          </div>

          {/* Matched Symptoms Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" /> Validated Positive Symptoms ({topCandidate.matchedSymptoms.length})
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {topCandidate.matchedSymptoms.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 text-xs font-medium"
                  >
                    {typeof s === "string" ? s : s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <h4 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Activity className="w-4 h-4" /> Runner-Up Differential Matches
              </h4>
              <div className="space-y-1.5 pt-1">
                {currentState?.currentCandidates?.slice(1, 4).map((cand, idx) => (
                  <div key={cand.diseaseCode || `runner_${idx}`} className="flex items-center justify-between text-xs text-slate-300">
                    <span>{idx + 2}. {cand.diseaseName}</span>
                    <span className="font-mono text-indigo-400">{cand.matchScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Medical Disclaimer Alert */}
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-amber-300">Clinical Safety Notice:</strong> This adaptive differential calculation is an AI educational demonstration based on the Master Disease Knowledge Tree. It is not a formal medical diagnosis. Consult a licensed physician for clinical evaluations.
            </div>
          </div>

          {/* Action Links */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <button
              onClick={handleRestart}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors border border-slate-700"
            >
              <RotateCcw className="w-4 h-4" /> Test Another Scenario
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Link
                href={`/tree?focusDisease=${encodeURIComponent(topCandidate.diseaseName)}`}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
              >
                <Network className="w-4 h-4" />
                <span>Explore in Knowledge Graph Tree</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center justify-between">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
