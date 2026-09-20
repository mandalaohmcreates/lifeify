import { AdaptiveDiagnosticGame } from "@/components/medical/adaptive-diagnostic-game";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";

export const metadata = {
  title: "Adaptive Diagnostic Arena | Lifeify Medical Graph",
  description:
    "Interactive Drag & Drop Symptom Deck with dynamic persona-based adaptive questioning to find the highest probability disease across 8,724 conditions.",
};

export default function DiagnosticArenaPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <MedicalDisclaimer />
        <AdaptiveDiagnosticGame />
      </main>
    </div>
  );
}
