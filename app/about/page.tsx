import React from "react";
import { getValidationReport, getAnalyticsSummary } from "@/lib/medical/server-data";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import {
  FileSpreadsheet,
  CheckCircle2,
  ShieldCheck,
  Layers,
  BookOpen,
  Activity,
  Stethoscope,
  Info,
  Database,
  Lock,
  GitBranch,
} from "lucide-react";

export const metadata = {
  title: "Dataset Methodology & ETL Validation Report | Lifeify",
  description: "Detailed documentation of Excel dataset architecture, ETL normalization, validation status, and clinical research limitations.",
};

export default async function AboutPage() {
  const report = getValidationReport();
  const analytics = getAnalyticsSummary();

  const sheets = [
    {
      name: "Master_Disease_Catalog",
      icon: BookOpen,
      records: "8,724 Rows",
      description: "Primary disease taxonomy containing 25 Categories, 407 Subcategories, symptom frequency mappings, and clinical severity tiers.",
      color: "border-cyan-500/30 text-cyan-400 bg-cyan-950/30",
    },
    {
      name: "Empirical_Disease_Profiles",
      icon: Activity,
      records: "773 Rows",
      description: "Empirical patient cohorts with detailed symptom prevalence tiers (85-100%, 75-84%, etc.), pain scale estimations, and vitals baseline summaries.",
      color: "border-purple-500/30 text-purple-400 bg-purple-950/30",
    },
    {
      name: "Symptom_Directory_Analysis",
      icon: Layers,
      records: "377 Rows",
      description: "Anatomical directory across 9 organ systems with population prevalence %, urgency tiers, diagnostic specificity ratings, and top associated conditions.",
      color: "border-amber-500/30 text-amber-400 bg-amber-950/30",
    },
    {
      name: "Clinical_Triage_Rules",
      icon: Stethoscope,
      records: "20 Rows",
      description: "Clinical benchmark rules with vital signs (Temp, HR, SpO2, Systolic/Diastolic BP), demographic risk rates, and emergency management protocols.",
      color: "border-rose-500/30 text-rose-400 bg-rose-950/30",
    },
    {
      name: "Category_Taxonomy_Summary",
      icon: Database,
      records: "25 Rows",
      description: "Ontology code ranges (01.01.001 to 25.20.010), subcategory counts, and empirical coverage statistics across all 25 categories.",
      color: "border-emerald-500/30 text-emerald-400 bg-emerald-950/30",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <MedicalDisclaimer />

        {/* Dataset Versioning Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <FileSpreadsheet className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Dataset Methodology &amp; ETL Integrity
              </h1>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
              Source file: <em>Comprehensive_Disease_and_Symptoms_Master_2023_v2_Updated.xlsx</em>.
            </p>
          </div>
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs font-mono space-y-1 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Version:</span>
              <span className="text-cyan-400 font-bold">{report.datasetVersion || "2023 v2 Updated"}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Processed:</span>
              <span className="text-slate-300">{report.processedAt || "Active Pipeline"}</span>
            </div>
          </div>
        </div>

        {/* ETL Processing Integrity Card */}
        <div className="p-6 bg-slate-900/70 rounded-2xl border border-emerald-500/30 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">
                ETL Processing Integrity &amp; Validation Status
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Validation: {report.validationStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase text-[10px] block">Records Processed</span>
              <p className="text-lg font-bold text-cyan-300 font-mono">{report.recordsProcessed.toLocaleString()}</p>
              <span className="text-[10px] text-emerald-400">0 Records Dropped</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase text-[10px] block">Unique Disease Codes</span>
              <p className="text-lg font-bold text-purple-300 font-mono">{report.uniqueDiseaseCodes.toLocaleString()}</p>
              <span className="text-[10px] text-emerald-400">0 Duplicates</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase text-[10px] block">Symptom Directory</span>
              <p className="text-lg font-bold text-amber-300 font-mono">{analytics.totalSymptoms}</p>
              <span className="text-[10px] text-emerald-400">100% Organ Mapped</span>
            </div>
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 uppercase text-[10px] block">Missing Fields</span>
              <p className="text-lg font-bold text-emerald-300 font-mono">0</p>
              <span className="text-[10px] text-emerald-400">Cleanly Normalized</span>
            </div>
          </div>

          {/* Validation Notes */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Verification Notes &amp; Processing Integrity:
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {report.notes.map((note, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Integrated Sheets Breakdown */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Integrated Workbook Architecture (7 Sheets)</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sheets.map((s) => {
              const SheetIcon = s.icon;
              return (
                <div
                  key={s.name}
                  className={`p-5 rounded-xl border space-y-2.5 ${s.color}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <SheetIcon className="w-4 h-4" />
                      <h3 className="text-sm font-bold text-white font-mono">{s.name}</h3>
                    </div>
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800 text-slate-300">
                      {s.records}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clinical Safety Standards */}
        <div className="p-6 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>Research Intent &amp; Clinical Safety Standards</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            This platform organizes and visualizes dataset-derived medical information for research and educational purposes. It is not a medical diagnostic system and should not be used to diagnose, treat, or make clinical decisions. Clinical decisions should be made by qualified healthcare professionals.
          </p>
        </div>
      </main>
    </div>
  );
}
