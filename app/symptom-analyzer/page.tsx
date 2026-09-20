import { getSymptoms } from "@/lib/medical/server-data";
import { SymptomAnalyzerClient } from "./symptom-analyzer-client";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";

export const metadata = {
  title: "Symptom Differential & Inference Graph | Lifeify Medical Graph",
  description:
    "Analyze patient symptoms to compute candidate differential diseases, triage urgency, and interactive diagnostic reasoning graph from 8,724 disease records.",
};

export default function SymptomAnalyzerPage() {
  const symptoms = getSymptoms();

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <MedicalDisclaimer />
        <SymptomAnalyzerClient initialSymptoms={symptoms} />
      </main>
    </div>
  );
}
