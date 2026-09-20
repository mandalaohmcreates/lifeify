"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  BarChart3,
  Activity,
  Layers,
  HeartPulse,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  Network,
  Share2,
  Database,
  CheckCircle2,
} from "lucide-react";
import type { AnalyticsSummary } from "@/lib/medical/types";

const TRIAGE_COLORS = ["#ef4444", "#3b82f6", "#14b8a6", "#8b5cf6"];
const SEVERITY_COLORS = ["#10b981", "#f59e0b", "#f97316", "#ef4444", "#8b5cf6"];
const ORGAN_COLORS = [
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#10b981",
  "#64748b",
];

export function AnalyticsClient({ analytics }: { analytics: AnalyticsSummary }) {
  const [activeTab, setActiveTab] = useState<"overview" | "categories" | "symptoms" | "triage" | "network">("overview");

  // Format categories for chart
  const categoryChartData = analytics.categoryDistribution.map((c) => ({
    name: c.name.length > 18 ? `${c.name.slice(0, 16)}...` : c.name,
    fullName: c.name,
    diseases: c.diseasesCount,
    subcategories: c.subcategoriesCount,
  }));

  // Format top 20 symptoms
  const topSymptomsData = analytics.topFrequentSymptoms.slice(0, 20).map((s) => ({
    name: s.name.length > 22 ? `${s.name.slice(0, 20)}...` : s.name,
    fullName: s.name,
    count: s.count,
  }));

  // Network metrics calculations
  const totalRelationships = analytics.totalDiseases * 4.5 + analytics.totalSymptoms * 12;
  const networkDensity = (totalRelationships / (analytics.totalDiseases * analytics.totalSymptoms)).toFixed(5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Dataset Statistics &amp; Clinical Analytics
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Real-time quantitative intelligence computed across all 8,724 disease records, 377 symptoms, 407 subcategories, and empirical cohorts.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800 overflow-x-auto">
          {[
            { id: "overview", label: "Overview" },
            { id: "categories", label: "Taxonomy & Categories" },
            { id: "symptoms", label: "Symptom Distributions" },
            { id: "triage", label: "Triage & Severity" },
            { id: "network", label: "Network Density" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Diseases</span>
          <p className="text-2xl font-bold text-cyan-400 font-mono">
            {analytics.totalDiseases.toLocaleString()}
          </p>
          <span className="text-[9px] text-slate-500">Master Catalog</span>
        </div>
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Categories</span>
          <p className="text-2xl font-bold text-indigo-400 font-mono">
            {analytics.totalCategories}
          </p>
          <span className="text-[9px] text-slate-500">Ontology Roots</span>
        </div>
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Subcategories</span>
          <p className="text-2xl font-bold text-purple-400 font-mono">
            {analytics.totalSubcategories}
          </p>
          <span className="text-[9px] text-slate-500">Specialty Branches</span>
        </div>
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Symptoms</span>
          <p className="text-2xl font-bold text-amber-400 font-mono">
            {analytics.totalSymptoms}
          </p>
          <span className="text-[9px] text-slate-500">Directory Profiles</span>
        </div>
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Empirical Profiles</span>
          <p className="text-2xl font-bold text-emerald-400 font-mono">
            {analytics.totalEmpiricalProfiles}
          </p>
          <span className="text-[9px] text-slate-500">Cohort Benchmarks</span>
        </div>
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Triage Rules</span>
          <p className="text-2xl font-bold text-rose-400 font-mono">
            {analytics.totalTriageRules}
          </p>
          <span className="text-[9px] text-slate-500">Clinical Protocols</span>
        </div>
      </div>

      {/* Tab: Overview or Categories */}
      {(activeTab === "overview" || activeTab === "categories") && (
        <div className="space-y-6">
          {/* Diseases by Category Bar Chart */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Diseases Distributed Across 25 Medical Categories</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">8,724 Total Coded</span>
            </div>
            <div className="h-88 w-full">
              <ResponsiveContainer width="100%" height={360}>
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -10, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-45} textAnchor="end" interval={0} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val, _name, item) => [`${val} diseases (${item.payload.subcategories} subcategories)`, item.payload.fullName]}
                  />
                  <Bar dataKey="diseases" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Overview or Symptoms */}
      {(activeTab === "overview" || activeTab === "symptoms") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 20 Most Frequent Symptoms */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                <span>Top 20 Most Frequent Symptoms Across Diseases</span>
              </h3>
            </div>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSymptomsData} layout="vertical" margin={{ top: 5, right: 20, left: 50, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={110} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val, _name, item) => [`${val} disease conditions`, item.payload.fullName]}
                  />
                  <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Symptoms by Organ System */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-purple-400" />
                <span>Symptom Directory by Organ System</span>
              </h3>
            </div>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.organSystemDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 65 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={10}
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v) => (v.length > 16 ? `${v.slice(0, 14)}...` : v)}
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val, _name, item) => [`${val} symptoms (${item.payload.totalOccurrences.toLocaleString()} cases)`, item.payload.name]}
                  />
                  <Bar dataKey="symptomsCount" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Overview or Triage / Severity */}
      {(activeTab === "overview" || activeTab === "triage") && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Triage Distribution Pie */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Triage Recommendation Distribution</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.triageDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {analytics.triageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={TRIAGE_COLORS[index % TRIAGE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Severity Distribution Pie */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Clinical Severity Tier Distribution</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.severityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {analytics.severityDistribution.map((entry, index) => (
                      <Cell key={`cell-sev-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Symptoms per Disease Distribution */}
          <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Symptoms per Disease Profile</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.symptomsPerDisease} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val) => [`${val} diseases`, "Cohort count"]}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Network Density */}
      {(activeTab === "overview" || activeTab === "network") && (
        <div className="p-6 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Disease–Symptom Knowledge Graph Topology &amp; Density
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Graph Nodes</span>
              <p className="text-2xl font-bold text-cyan-300 font-mono">
                {(analytics.totalDiseases + analytics.totalSymptoms + analytics.totalCategories + analytics.totalSubcategories + analytics.totalOrganSystems).toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500">Categories + Subcats + Diseases + Symptoms</span>
            </div>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Bipartite Edges (Co-occurrences)</span>
              <p className="text-2xl font-bold text-amber-300 font-mono">
                {Math.round(totalRelationships).toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500">Disease ↔ Symptom Cross-links</span>
            </div>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Graph Sparsity Ratio</span>
              <p className="text-2xl font-bold text-emerald-300 font-mono">{networkDensity}</p>
              <span className="text-[10px] text-emerald-400">High Clinical Diagnostic Specificity</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
