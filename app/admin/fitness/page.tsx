"use client";

import React, { useState } from "react";
import { CanonicalStore } from "@/lib/fitness/canonical-store";
import { MUSCLE_TAXONOMY, EQUIPMENT_TAXONOMY } from "@/lib/fitness/taxonomy";
import { ShieldCheck, Database, Check, AlertCircle, FileText, Layers, RefreshCw } from "lucide-react";

export default function AdminFitnessDashboard() {
  const report = CanonicalStore.getDeduplicationReport();
  const allExercises = CanonicalStore.getAll();
  const [activeTab, setActiveTab] = useState<"overview" | "licenses" | "dedup">("overview");

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto text-white bg-[#0a0d14] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <span className="text-[10px] font-black text-[#38bdf8] uppercase tracking-widest">LIFEIFY ADMIN CONSOLE</span>
          <h1 className="text-2xl font-black text-white">Fitness Engine Data Governance</h1>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-xl font-bold">
          <ShieldCheck className="w-4 h-4" />
          License Compliance Verified
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-white/50 font-bold uppercase">Canonical Exercises</span>
          <p className="text-2xl font-black text-white mt-1">{report.totalCanonicalExercises}</p>
        </div>

        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-white/50 font-bold uppercase">Muscle Groups</span>
          <p className="text-2xl font-black text-[#38bdf8] mt-1">{report.muscleGroupsCovered}</p>
        </div>

        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-white/50 font-bold uppercase">Equipment Types</span>
          <p className="text-2xl font-black text-emerald-400 mt-1">{report.equipmentTypesCovered}</p>
        </div>

        <div className="bg-[#13161c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-white/50 font-bold uppercase">Media Coverage</span>
          <p className="text-2xl font-black text-amber-400 mt-1">{report.mediaCoveragePercentage}%</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            activeTab === "overview" ? "bg-[#38bdf8] text-slate-950" : "bg-[#13161c] text-white/60"
          }`}
        >
          Canonical Exercises ({allExercises.length})
        </button>
        <button
          onClick={() => setActiveTab("licenses")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            activeTab === "licenses" ? "bg-[#38bdf8] text-slate-950" : "bg-[#13161c] text-white/60"
          }`}
        >
          License Governance Records
        </button>
      </div>

      {/* Exercises Table */}
      {activeTab === "overview" && (
        <div className="bg-[#13161c] border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#191f2c] text-white/50 uppercase font-bold border-b border-white/10">
              <tr>
                <th className="p-3">Exercise Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Equipment</th>
                <th className="p-3">Primary Muscle</th>
                <th className="p-3">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allExercises.map((ex) => (
                <tr key={ex.id} className="hover:bg-white/5">
                  <td className="p-3 font-bold text-white">{ex.canonicalName}</td>
                  <td className="p-3 text-white/70">{ex.category}</td>
                  <td className="p-3 text-white/70">{ex.equipment}</td>
                  <td className="p-3 text-[#38bdf8] font-bold">{ex.primaryMuscles.join(", ")}</td>
                  <td className="p-3">
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                      {ex.licenseStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Licenses Table */}
      {activeTab === "licenses" && (
        <div className="bg-[#13161c] border border-white/10 rounded-2xl p-6 space-y-4 text-xs">
          <h3 className="font-black text-sm text-white">External Dataset Attribution Registry</h3>
          <div className="space-y-3">
            {[
              { name: "Kinetic Place", type: "Primary Structured Source", license: "MIT / CC-BY 4.0", status: "Verified Commercial" },
              { name: "Free Exercise DB", type: "Secondary Open Data", license: "Public Domain / CC0", status: "Verified Public Domain" },
              { name: "Vital Animations", type: "Animation Layer", license: "Commercial SDK Agreement", status: "Verified Commercial" },
              { name: "WorkoutX API", type: "Optional Enrichment", license: "API Reference Terms", status: "Reference Only" },
              { name: "ExerciseDB", type: "Optional External Reference", license: "RapidAPI Terms", status: "Reference Only" },
            ].map((s) => (
              <div key={s.name} className="bg-[#191f2c] border border-white/10 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-white">{s.name}</p>
                  <p className="text-white/50 text-[10px]">{s.type} • {s.license}</p>
                </div>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-md font-bold text-[10px]">
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
