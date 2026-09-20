"use client";

import React, { useState } from "react";
import {
  Database,
  Layers,
  Activity,
  Network,
  Download,
  Search,
  Filter,
  BarChart3,
  FileSpreadsheet,
  CheckCircle2,
  Table,
  Share2,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import type {
  MedicalCategory,
  MedicalSubcategory,
  DiseaseCompact,
  SymptomRecord,
  AnalyticsSummary,
} from "@/lib/medical/types";
import Link from "next/link";

export function ResearchClient({
  categories,
  subcategories,
  diseases,
  symptoms,
  analytics,
}: {
  categories: MedicalCategory[];
  subcategories: MedicalSubcategory[];
  diseases: DiseaseCompact[];
  symptoms: SymptomRecord[];
  analytics: AnalyticsSummary;
}) {
  const [activeSection, setActiveSection] = useState<
    "overview" | "matrix" | "cooccurrence" | "graph" | "exports"
  >("overview");
  const [selectedCategoryCode, setSelectedCategoryCode] = useState(categories[0]?.code || "01");
  const [coSearch, setCoSearch] = useState("");

  const selectedCategory = categories.find((c) => c.code === selectedCategoryCode) || categories[0];
  const sampleDiseases = diseases.filter((d) => d.categoryId === selectedCategoryCode).slice(0, 12);
  const sampleSymptoms = symptoms.slice(0, 10);

  // Top co-occurring pairs from symptoms
  const coOccurrencesList: Array<{ sympA: string; sympB: string; count: number }> = [];
  symptoms.forEach((s) => {
    s.coOccurringSymptoms?.forEach((co) => {
      if (s.name.toLowerCase() < co.symptomName.toLowerCase()) {
        coOccurrencesList.push({
          sympA: s.name,
          sympB: co.symptomName,
          count: co.coOccurrenceCount,
        });
      }
    });
  });
  coOccurrencesList.sort((a, b) => b.count - a.count);

  const filteredCoOccurrences = coOccurrencesList.filter(
    (item) =>
      !coSearch ||
      item.sympA.toLowerCase().includes(coSearch.toLowerCase()) ||
      item.sympB.toLowerCase().includes(coSearch.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Biomedical Research &amp; Data Science Dashboard
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Computational matrices, knowledge graph topology, pairwise co-occurrences, and ML-ready research datasets.
          </p>
        </div>

        {/* Section switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800 overflow-x-auto">
          {[
            { id: "overview", label: "Dataset Overview" },
            { id: "matrix", label: "Disease × Symptom Matrix" },
            { id: "cooccurrence", label: "Symptom Co-Occurrences" },
            { id: "graph", label: "Graph Topology" },
            { id: "exports", label: "ML-Ready Exports" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeSection === tab.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION: OVERVIEW */}
      {activeSection === "overview" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Diseases</span>
              <p className="text-2xl font-bold text-cyan-400 font-mono">{analytics.totalDiseases.toLocaleString()}</p>
              <span className="text-[9px] text-slate-500">Master Catalog</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Categories</span>
              <p className="text-2xl font-bold text-indigo-400 font-mono">{analytics.totalCategories}</p>
              <span className="text-[9px] text-slate-500">Top Taxonomy</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Subcategories</span>
              <p className="text-2xl font-bold text-purple-400 font-mono">{analytics.totalSubcategories}</p>
              <span className="text-[9px] text-slate-500">Ontology Branches</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Symptoms</span>
              <p className="text-2xl font-bold text-amber-400 font-mono">{analytics.totalSymptoms}</p>
              <span className="text-[9px] text-slate-500">9 Organ Systems</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Empirical Profiles</span>
              <p className="text-2xl font-bold text-emerald-400 font-mono">{analytics.totalEmpiricalProfiles}</p>
              <span className="text-[9px] text-slate-500">Cohort Benchmarks</span>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Triage Rules</span>
              <p className="text-2xl font-bold text-rose-400 font-mono">{analytics.totalTriageRules}</p>
              <span className="text-[9px] text-slate-500">Clinical Protocols</span>
            </div>
          </div>

          <div className="p-6 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-3 text-xs leading-relaxed text-slate-300">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Dataset Provenance &amp; Preprocessing Methodology</span>
            </h3>
            <p>
              The research datasets are compiled from <em>Comprehensive_Disease_and_Symptoms_Master_2023_v2_Updated.xlsx</em>.
              Data preprocessing normalizes missing cell tokens, formats percentages into numerical continuous representations, maps bidirectional disease-symptom bipartite graphs, and indexes disease neighborhood similarities.
            </p>
            <p className="text-slate-400 text-[11px]">
              * Notice: Statistical co-occurrence metrics reflect observational research cohorts and do not constitute clinically verified diagnostic algorithms or therapeutic recommendations.
            </p>
          </div>
        </div>
      )}

      {/* SECTION: DISEASE × SYMPTOM MATRIX */}
      {activeSection === "matrix" && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900/80 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-300 uppercase">Category Cluster:</span>
              <select
                value={selectedCategoryCode}
                onChange={(e) => setSelectedCategoryCode(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                {categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    [{c.code}] {c.name} ({c.diseasesCount} diseases)
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Displaying sample subset of {sampleDiseases.length} diseases × {sampleSymptoms.length} symptoms
            </span>
          </div>

          {/* Interactive Matrix Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-xs text-left text-slate-300">
              <thead className="text-[11px] uppercase bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 min-w-[200px]">Disease / Code</th>
                  {sampleSymptoms.map((s) => (
                    <th key={s.id} className="px-3 py-3 text-center min-w-[110px] capitalize">
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sampleDiseases.map((d) => (
                  <tr key={d.code} className="hover:bg-slate-900/50">
                    <td className="px-4 py-2.5 font-medium text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-cyan-400 font-bold">[{d.code}]</span>
                        <span className="truncate">{d.name}</span>
                      </div>
                    </td>
                    {sampleSymptoms.map((s) => {
                      const hasSymptom = d.primarySymptoms.some(
                        (ps) => ps.toLowerCase() === s.name.toLowerCase()
                      );
                      return (
                        <td key={s.id} className="px-3 py-2.5 text-center">
                          {hasSymptom ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                              PRESENT
                            </span>
                          ) : (
                            <span className="text-slate-600 font-mono text-[10px]">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION: SYMPTOM CO-OCCURRENCES */}
      {activeSection === "cooccurrence" && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between gap-4 p-4 bg-slate-900/80 rounded-xl border border-slate-800">
            <div className="relative max-w-sm w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={coSearch}
                onChange={(e) => setCoSearch(e.target.value)}
                placeholder="Search symptom pair..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {filteredCoOccurrences.length} Co-occurrence Pairs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredCoOccurrences.slice(0, 90).map((pair, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs hover:border-emerald-500/40 transition"
              >
                <div className="space-y-0.5 min-w-0 pr-2">
                  <span className="text-slate-200 font-semibold capitalize block truncate">{pair.sympA}</span>
                  <span className="text-slate-400 font-medium capitalize block truncate">+ {pair.sympB}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-emerald-400 font-mono block">
                    {pair.count}
                  </span>
                  <span className="text-[9px] text-slate-500 uppercase">Diseases</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: GRAPH TOPOLOGY */}
      {activeSection === "graph" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Knowledge Nodes</span>
              <p className="text-2xl font-bold text-cyan-300 font-mono">
                {(analytics.totalDiseases + analytics.totalSymptoms + analytics.totalCategories + analytics.totalSubcategories + analytics.totalOrganSystems).toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500">Categories, Subcats, Diseases, Symptoms, Organs</span>
            </div>
            <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Estimated Graph Edges</span>
              <p className="text-2xl font-bold text-amber-300 font-mono">
                {(analytics.totalDiseases * 5 + analytics.totalSymptoms * 15).toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500">Taxonomy, Bipartite &amp; Organ Connections</span>
            </div>
            <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Graph Sparsity Ratio</span>
              <p className="text-2xl font-bold text-emerald-300 font-mono">0.00138</p>
              <span className="text-[10px] text-emerald-400">High Clinical Specificity</span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: ML-READY EXPORTS */}
      {activeSection === "exports" && (
        <div className="space-y-4 animate-fadeIn">
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Machine Learning &amp; Research Data Exports</span>
            </h3>
            <p className="text-xs text-slate-400">
              Download pre-compiled normalized research tables and graphs for offline data science, embeddings, and network analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: "knowledge_graph_nodes.json",
                desc: "Complete node list for Categories, Subcategories, Symptoms, and Organ Systems.",
                path: "/data/medical/exports/knowledge_graph_nodes.json",
                format: "JSON",
              },
              {
                name: "knowledge_graph_edges.json",
                desc: "Relationship edge list with explicit relationship types.",
                path: "/data/medical/exports/knowledge_graph_edges.json",
                format: "JSON",
              },
              {
                name: "symptom_cooccurrence_matrix.csv",
                desc: "Top 500 symptom pairwise co-occurrence frequencies across all 8,724 diseases.",
                path: "/data/medical/exports/symptom_cooccurrence_matrix.csv",
                format: "CSV",
              },
              {
                name: "symptom_cooccurrence_matrix.json",
                desc: "JSON formatted symptom pairwise co-occurrence records.",
                path: "/data/medical/exports/symptom_cooccurrence_matrix.json",
                format: "JSON",
              },
              {
                name: "diseases_compact.json",
                desc: "Compact index of all 8,724 disease records with primary symptoms and triage codes.",
                path: "/data/medical/diseases_compact.json",
                format: "JSON",
              },
              {
                name: "research_dataset_summary.json",
                desc: "Summary statistics and distributions across categories, symptoms, and severities.",
                path: "/data/medical/exports/research_dataset_summary.json",
                format: "JSON",
              },
            ].map((exp, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-900/70 rounded-xl border border-slate-800 flex items-center justify-between gap-3 hover:border-emerald-500/40 transition"
              >
                <div className="space-y-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">{exp.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-slate-400 border border-slate-800">
                      {exp.format}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{exp.desc}</p>
                </div>
                <a
                  href={exp.path}
                  download
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition border border-slate-700 flex items-center gap-1 shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Download</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
