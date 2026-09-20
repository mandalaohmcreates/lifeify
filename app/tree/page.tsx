import React from "react";
import {
  getCategories,
  getSubcategories,
  getCompactDiseases,
  getSymptoms,
  getTriageRules,
  getOrganSystems,
} from "@/lib/medical/server-data";
import { TreeVisualizer } from "@/components/medical/tree-visualizer";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import type { TreeMode } from "@/lib/medical/types";

export const metadata = {
  title: "Interactive Medical Knowledge Tree & Graph | Lifeify",
  description: "Multidimensional Medical Knowledge Tree connecting 8,724 diseases, 377 symptoms, and clinical triage protocols.",
};

export default async function TreePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; search?: string; select?: string }>;
}) {
  const params = await searchParams;
  const categories = getCategories();
  const subcategories = getSubcategories();
  const diseasesCompact = getCompactDiseases();
  const symptoms = getSymptoms();
  const triageRules = getTriageRules();
  const organSystems = getOrganSystems();

  const validMode = (params.mode as TreeMode) || "taxonomy";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-4">
        <MedicalDisclaimer compact />
        <TreeVisualizer
          categories={categories}
          subcategories={subcategories}
          diseasesCompact={diseasesCompact}
          symptoms={symptoms}
          triageRules={triageRules}
          organSystems={organSystems}
          initialMode={validMode}
          initialSearch={params.search || ""}
          initialSelectedId={params.select || ""}
        />
      </main>
    </div>
  );
}
