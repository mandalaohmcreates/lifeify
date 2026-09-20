import { GamifiedHealthQuiz } from "@/components/medical/gamified-health-quiz";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";

export const metadata = {
  title: "Daily Habit & Health Quiz | Lifeify Medical Graph",
  description:
    "Gamified daily habit evaluation and symptom intelligence connected to the Medical Knowledge Graph.",
};

export default function HealthQuizPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <MedicalDisclaimer />
        <GamifiedHealthQuiz />
      </main>
    </div>
  );
}
