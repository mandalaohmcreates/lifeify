import React from "react";
import { getCompactDiseases } from "@/lib/medical/server-data";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import { DiseaseCompareClient } from "./disease-compare-client";

export const metadata = {
  title: "Disease Comparison & Overlap Analysis | Lifeify",
  description: "Compare two diseases side-by-side: shared symptoms, unique prevalence profiles, taxonomy alignments, and empirical metrics.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const params = await searchParams;
  const diseases = getCompactDiseases();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <MedicalDisclaimer compact />
        <DiseaseCompareClient
          diseases={diseases}
          initialA={params.a || "01.01.001"}
          initialB={params.b || "01.01.002"}
        />
      </main>
    </div>
  );
}
