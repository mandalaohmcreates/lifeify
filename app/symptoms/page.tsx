import React from "react";
import { getSymptoms, getOrganSystems } from "@/lib/medical/server-data";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import { SymptomDirectoryClient } from "./symptom-directory-client";

export const metadata = {
  title: "Clinical Symptom Directory | 377 Profiled Symptoms | Lifeify",
  description: "Explore 377 clinical symptoms categorized by 9 anatomical organ systems, urgency tiers, and reverse disease mappings.",
};

export default async function SymptomsPage({
  searchParams,
}: {
  searchParams: Promise<{ organ?: string; urgency?: string; search?: string; select?: string }>;
}) {
  const params = await searchParams;
  const symptoms = getSymptoms();
  const organSystems = getOrganSystems();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <MedicalDisclaimer compact />
        <SymptomDirectoryClient
          initialSymptoms={symptoms}
          organSystems={organSystems}
          initialOrgan={params.organ || ""}
          initialUrgency={params.urgency || ""}
          initialSearch={params.search || ""}
          initialSelect={params.select || ""}
        />
      </main>
    </div>
  );
}
