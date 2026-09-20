import React from "react";
import {
  getCategories,
  getSubcategories,
  getCompactDiseases,
  getSymptoms,
  getAnalyticsSummary,
} from "@/lib/medical/server-data";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import { ResearchClient } from "./research-client";

export const metadata = {
  title: "Biomedical Research & Data Science Dashboard | Lifeify",
  description: "Explore disease-symptom matrices, pairwise symptom co-occurrences, graph topology metrics, and ML-ready research exports.",
};

export default async function ResearchPage() {
  const categories = getCategories();
  const subcategories = getSubcategories();
  const diseases = getCompactDiseases();
  const symptoms = getSymptoms();
  const analytics = getAnalyticsSummary();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <MedicalDisclaimer compact />
        <ResearchClient
          categories={categories}
          subcategories={subcategories}
          diseases={diseases}
          symptoms={symptoms}
          analytics={analytics}
        />
      </main>
    </div>
  );
}
