import React from "react";
import {
  getCategories,
  getSubcategories,
  getCompactDiseases,
} from "@/lib/medical/server-data";
import { MedicalNav } from "@/components/medical/medical-nav";
import { MedicalDisclaimer } from "@/components/medical/medical-disclaimer";
import { DiseaseCatalogClient } from "./disease-catalog-client";

export const metadata = {
  title: "Disease Catalog Explorer | 8,724 Medical Conditions | Lifeify",
  description: "Browse and search all 8,724 classified disease conditions across 25 medical categories.",
};

export default async function DiseasesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; subcategory?: string; search?: string; select?: string }>;
}) {
  const params = await searchParams;
  const categories = getCategories();
  const subcategories = getSubcategories();
  const diseases = getCompactDiseases();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <MedicalNav />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <MedicalDisclaimer compact />
        <DiseaseCatalogClient
          categories={categories}
          subcategories={subcategories}
          initialDiseases={diseases}
          initialCategory={params.category || ""}
          initialSubcategory={params.subcategory || ""}
          initialSearch={params.search || ""}
          initialSelect={params.select || ""}
        />
      </main>
    </div>
  );
}
