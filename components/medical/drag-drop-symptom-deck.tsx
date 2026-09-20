"use client";

import React, { useState } from "react";
import { 
  CURATED_IMPORTANT_SYMPTOMS, 
  CuratedImportantSymptom, 
  AgentPersona,
  AGENT_PERSONAS,
  AgentPersonaId 
} from "@/lib/medical/adaptive-types";
import { Sparkles, Plus, X, Flame, ShieldAlert, ArrowRight, CheckCircle2, Search, RefreshCw } from "lucide-react";

interface DragDropSymptomDeckProps {
  selectedSymptoms: string[];
  onAddSymptom: (symptomName: string) => void;
  onRemoveSymptom: (symptomName: string) => void;
  onClearSymptoms: () => void;
  onProceedToInquiry: () => void;
  selectedPersona: AgentPersona;
  allAvailableSymptoms?: string[];
}

export function DragDropSymptomDeck({
  selectedSymptoms,
  onAddSymptom,
  onRemoveSymptom,
  onClearSymptoms,
  onProceedToInquiry,
  selectedPersona,
  allAvailableSymptoms = [],
}: DragDropSymptomDeckProps) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const categories = ["ALL", "Cardiovascular", "Respiratory", "Neurological", "Gastrointestinal", "Constitutional", "Musculoskeletal", "Metabolic"];

  const filteredCards = CURATED_IMPORTANT_SYMPTOMS.filter((item) => {
    const matchesCat = activeCategory === "ALL" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleDragStart = (e: React.DragEvent, symptomName: string) => {
    e.dataTransfer.setData("text/plain", symptomName);
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const symptomName = e.dataTransfer.getData("text/plain");
    if (symptomName && !selectedSymptoms.includes(symptomName)) {
      onAddSymptom(symptomName);
      setLastAdded(symptomName);
      setTimeout(() => setLastAdded(null), 2000);
    }
  };

  const handleCardClick = (symptomName: string) => {
    if (selectedSymptoms.includes(symptomName)) {
      onRemoveSymptom(symptomName);
    } else {
      onAddSymptom(symptomName);
      setLastAdded(symptomName);
      setTimeout(() => setLastAdded(null), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900/90 via-indigo-950/40 to-slate-900/90 border border-slate-800/80 shadow-lg backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-2xl shadow-inner">
            {selectedPersona.avatar}
          </div>
          <div>
            <h3 className="font-semibold text-white flex items-center gap-2">
              <span>{selectedPersona.name}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {selectedPersona.title}
              </span>
            </h3>
            <p className="text-sm text-slate-300 italic mt-0.5 max-w-xl">
              &quot;{selectedPersona.voiceIntro}&quot;
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Drag cards or tap &apos;+&apos; to drop symptoms into the workup zone</span>
        </div>
      </div>

      {/* Main 2-Column Layout: Deck on Left, Cauldron on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Symptom Deck (8 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search key symptoms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Clear Filters */}
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-slate-400 hover:text-white px-2 py-1"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "bg-slate-900/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredCards.map((card) => {
              const isSelected = selectedSymptoms.includes(card.name);
              return (
                <div
                  key={card.id}
                  draggable={!isSelected}
                  onDragStart={(e) => handleDragStart(e, card.name)}
                  onClick={() => handleCardClick(card.name)}
                  className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer select-none ${
                    isSelected
                      ? "bg-emerald-950/30 border-emerald-500/50 shadow-sm shadow-emerald-500/10 opacity-75"
                      : "bg-gradient-to-br from-slate-900/90 to-slate-950/90 border-slate-800/90 hover:border-indigo-500/60 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5 active:scale-[0.98]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/50 group-hover:scale-110 transition-transform">
                        {card.icon}
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                          {card.name}
                        </h4>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {card.category}
                        </span>
                      </div>
                    </div>
                    
                    {isSelected ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Added
                      </span>
                    ) : (
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                        card.urgency === "Red Flag"
                          ? "bg-red-950/60 text-red-300 border-red-800"
                          : card.urgency === "Warning"
                          ? "bg-amber-950/60 text-amber-300 border-amber-800"
                          : "bg-blue-950/60 text-blue-300 border-blue-800"
                      }`}>
                        {card.urgency}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {card.description}
                  </p>

                  <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="text-slate-400 flex items-center gap-1">
                      <span>🤏 Drag to Drop Zone</span>
                    </span>
                    <button
                      type="button"
                      className={`px-2 py-0.5 rounded flex items-center gap-1 font-medium transition-colors ${
                        isSelected
                          ? "text-rose-400 hover:bg-rose-950/50"
                          : "text-indigo-400 hover:bg-indigo-950/50"
                      }`}
                    >
                      {isSelected ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      <span>{isSelected ? "Remove" : "Select"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Diagnostic Cauldron / Workup Drop Zone (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col h-full">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative flex-1 rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${
              isDragOver
                ? "border-indigo-400 bg-indigo-950/40 shadow-2xl shadow-indigo-500/30 scale-[1.01]"
                : selectedSymptoms.length > 0
                ? "border-indigo-500/40 bg-slate-900/90 shadow-xl"
                : "border-dashed border-slate-700 bg-slate-950/60"
            }`}
          >
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-transparent to-purple-500/5 rounded-2xl pointer-events-none" />

            <div>
              {/* Cauldron Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                    <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Diagnostic Workup Zone
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {selectedSymptoms.length} symptom{selectedSymptoms.length === 1 ? "" : "s"} placed into active analysis
                    </p>
                  </div>
                </div>

                {selectedSymptoms.length > 0 && (
                  <button
                    onClick={onClearSymptoms}
                    className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              {/* Drop Target Area / Badge List */}
              <div className="mt-4 min-h-[180px] max-h-[300px] overflow-y-auto">
                {selectedSymptoms.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                    <div className="w-14 h-14 rounded-full bg-slate-800/60 border border-slate-700 flex items-center justify-center text-2xl mb-2 animate-bounce">
                      📥
                    </div>
                    <p className="text-sm font-medium text-slate-300">
                      Drop Symptoms Here
                    </p>
                    <p className="text-xs text-slate-400 max-w-xs mt-1">
                      Drag cards from the deck on the left, or click on cards to load your active symptoms.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {selectedSymptoms.map((symp) => (
                      <div
                        key={symp}
                        className="group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 text-xs font-medium shadow-sm hover:border-rose-500/50 transition-all animate-in fade-in zoom-in-95 duration-200"
                      >
                        <Sparkles className="w-3 h-3 text-indigo-400" />
                        <span>{symp}</span>
                        <button
                          onClick={() => onRemoveSymptom(symp)}
                          className="p-0.5 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
                          title="Remove symptom"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Notification of recent addition */}
            {lastAdded && (
              <div className="my-2 p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Added <strong>{lastAdded}</strong> to diagnostic workup!</span>
              </div>
            )}

            {/* Bottom Proceed CTA */}
            <div className="pt-4 border-t border-slate-800/80">
              <button
                onClick={onProceedToInquiry}
                disabled={selectedSymptoms.length === 0}
                className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                  selectedSymptoms.length > 0
                    ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/25 active:scale-[0.98]"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50"
                }`}
              >
                <span>Begin Adaptive Diagnostic Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[11px] text-center text-slate-400 mt-2">
                The agent will ask dynamic targeted questions until highest probability is converged.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
