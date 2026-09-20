import { RPGHealthQuestView } from "@/components/medical/rpg-health-quest";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";

export const metadata = {
  title: "20-Question RPG Health Quest | Lifeify Medical Graph",
  description:
    "An interactive 20-question RPG adventure that indirectly uncovers symptoms, tracks live localhost:1234 telemetry, and infers candidate disease diagnoses through the Medical Knowledge Graph.",
};

export default function RPGQuestPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <MedicalDisclaimer />
        <RPGHealthQuestView />
      </main>
    </div>
  );
}
