"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Filter,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Activity,
  HeartPulse,
  Stethoscope,
  ShieldAlert,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Layers,
} from "lucide-react";
import type { MedicalCategory, MedicalSubcategory, DiseaseCompact } from "@/lib/medical/types";
import { DiseaseDetailDrawer } from "@/components/medical/disease-detail-drawer";
import { SymptomDetailDrawer } from "@/components/medical/symptom-detail-drawer";
import Link from "next/link";

export function DiseaseCatalogClient({
  categories,
  subcategories,
  initialDiseases,
  initialCategory = "",
  initialSubcategory = "",
  initialSearch = "",
  initialSelect = "",
}: {
  categories: MedicalCategory[];
  subcategories: MedicalSubcategory[];
  initialDiseases: DiseaseCompact[];
  initialCategory?: string;
  initialSubcategory?: string;
  initialSearch?: string;
  initialSelect?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSubcategory);
  const [selectedTriage, setSelectedTriage] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 48;

  // Selected disease drawer
  const [activeDiseaseCode, setActiveDiseaseCode] = useState<string | null>(initialSelect || null);
  const [activeSymptomId, setActiveSymptomId] = useState<string | null>(null);

  // Filter subcategories based on selected category
  const availableSubcategories = useMemo(() => {
    if (!selectedCategory) return subcategories;
    return subcategories.filter((s) => s.categoryId === selectedCategory);
  }, [subcategories, selectedCategory]);

  // Reset page when filter changes
  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory, selectedSubcategory, selectedTriage, selectedSeverity]);

  // Filtered diseases
  const filteredDiseases = useMemo(() => {
    return initialDiseases.filter((d) => {
      if (selectedCategory && d.categoryId !== selectedCategory) return false;
      if (selectedSubcategory && d.subcategoryId !== selectedSubcategory) return false;
      if (selectedTriage && d.triage !== selectedTriage) return false;
      if (selectedSeverity && d.severity !== selectedSeverity) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.primarySymptoms.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [initialDiseases, selectedCategory, selectedSubcategory, selectedTriage, selectedSeverity, search]);

  const totalPages = Math.ceil(filteredDiseases.length / pageSize) || 1;
  const paginatedDiseases = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredDiseases.slice(start, start + pageSize);
  }, [filteredDiseases, page, pageSize]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <BookOpen className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Master Disease Catalog
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Comprehensive ontology of 8,724 classified disease conditions, symptom prevalence rankings, and clinical severity levels.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/tree"
            className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-xs transition shadow-lg shadow-cyan-600/20 flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open in Tree View</span>
          </Link>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-slate-900/80 rounded-xl border border-slate-800">
        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, code, symptoms..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Category */}
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubcategory("");
          }}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          <option value="">All Categories (25)</option>
          {categories.map((c) => (
            <option key={c.code} value={c.code}>
              [{c.code}] {c.name}
            </option>
          ))}
        </select>

        {/* Subcategory */}
        <select
          value={selectedSubcategory}
          onChange={(e) => setSelectedSubcategory(e.target.value)}
          disabled={!selectedCategory && availableSubcategories.length > 50}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 disabled:opacity-50"
        >
          <option value="">All Subcategories</option>
          {availableSubcategories.map((s) => (
            <option key={s.code} value={s.code}>
              [{s.code}] {s.name}
            </option>
          ))}
        </select>

        {/* Triage */}
        <select
          value={selectedTriage}
          onChange={(e) => setSelectedTriage(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          <option value="">All Triage Levels</option>
          <option value="Emergency">Emergency</option>
          <option value="Doctor Consultation">Doctor Consultation</option>
          <option value="Routine / Standard">Routine / Standard</option>
        </select>

        {/* Severity */}
        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          <option value="">All Severity Tiers</option>
          <option value="Mild">Mild</option>
          <option value="Moderate">Moderate</option>
          <option value="Severe">Severe</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Result Count & Pagination Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <strong>{filteredDiseases.length.toLocaleString()}</strong> diseases (Page {page} of {totalPages})
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-slate-300 px-2 font-bold">{page} / {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Diseases Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {paginatedDiseases.map((d) => {
          const isEmergency = d.triage?.toLowerCase().includes("emergency");
          return (
            <div
              key={d.code}
              onClick={() => setActiveDiseaseCode(d.code)}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/50 transition cursor-pointer group flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30">
                    {d.code}
                  </span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border ${
                      isEmergency
                        ? "bg-red-500/20 text-red-300 border-red-500/30 animate-pulse"
                        : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    }`}
                  >
                    {d.triage}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-200 group-hover:text-cyan-300 transition line-clamp-2">
                  {d.name}
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  {d.categoryName} → {d.subcategoryName}
                </p>
              </div>

              {/* Primary Symptoms */}
              {d.primarySymptoms && d.primarySymptoms.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Primary Symptoms:</span>
                  <div className="flex flex-wrap gap-1">
                    {d.primarySymptoms.slice(0, 3).map((symp, sIdx) => (
                      <span
                        key={sIdx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSymptomId(symp.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
                        }}
                        className="text-[10px] bg-slate-950 px-2 py-0.5 rounded text-slate-300 hover:text-amber-300 border border-slate-800 truncate max-w-[130px]"
                      >
                        {symp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage(1)}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            First
          </button>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs font-mono font-bold text-slate-200 px-3">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            Next
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            Last
          </button>
        </div>
      )}

      {/* Detail Drawers */}
      <DiseaseDetailDrawer
        diseaseCode={activeDiseaseCode}
        onClose={() => setActiveDiseaseCode(null)}
        onSelectSymptom={(name) => setActiveSymptomId(name.toLowerCase().replace(/[^a-z0-9]+/g, "_"))}
      />
      <SymptomDetailDrawer
        symptomId={activeSymptomId}
        onClose={() => setActiveSymptomId(null)}
        onSelectDisease={(code) => setActiveDiseaseCode(code)}
      />
    </div>
  );
}
