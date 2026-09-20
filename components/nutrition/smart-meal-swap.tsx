"use client";

import React, { useState } from "react";

export interface MealOption {
  id: string;
  name: string;
  category: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: string[];
  isVegetarian: boolean;
  isVegan: boolean;
  emoji: string;
}

export function SmartMealSwapDialog({
  currentMeal,
  onSelectSwap,
  onClose,
}: {
  currentMeal: MealOption;
  onSelectSwap: (meal: MealOption) => void;
  onClose: () => void;
}) {
  const [filterDiet, setFilterDiet] = useState<"ALL" | "VEG" | "VEGAN">("ALL");

  const alternativeOptions: MealOption[] = [
    {
      id: "alt-1",
      name: "Paneer Bhurji + 2 Multigrain Rotis + Salad",
      category: "High Protein Veg",
      calories: Math.round(currentMeal.calories * 0.98),
      proteinG: Math.round(currentMeal.proteinG * 0.95),
      carbsG: 45,
      fatG: 18,
      ingredients: ["Paneer 150g", "2 Rotis", "Onion Tomato Masala", "Cucumber Salad"],
      isVegetarian: true,
      isVegan: false,
      emoji: "🧀",
    },
    {
      id: "alt-2",
      name: "Tofu Vegetable Stir-Fry + Brown Rice",
      category: "Vegan Clean Fuel",
      calories: Math.round(currentMeal.calories * 0.92),
      proteinG: Math.round(currentMeal.proteinG * 0.90),
      carbsG: 52,
      fatG: 12,
      ingredients: ["Firm Tofu 200g", "Brown Rice 1 cup", "Broccoli", "Bell Peppers"],
      isVegetarian: true,
      isVegan: true,
      emoji: "🥗",
    },
    {
      id: "alt-3",
      name: "Boiled Egg Curry (3 Eggs) + 2 Phulkas",
      category: "High Protein Non-Veg",
      calories: Math.round(currentMeal.calories * 1.02),
      proteinG: Math.round(currentMeal.proteinG * 1.05),
      carbsG: 40,
      fatG: 16,
      ingredients: ["3 Whole Eggs", "2 Phulkas", "Tomato Gravy", "Mint Chutney"],
      isVegetarian: false,
      isVegan: false,
      emoji: "🍳",
    },
    {
      id: "alt-4",
      name: "Rajma Masala + Jeera Rice + Curd",
      category: "Comfort Macro Match",
      calories: Math.round(currentMeal.calories * 1.04),
      proteinG: Math.round(currentMeal.proteinG * 0.88),
      carbsG: 68,
      fatG: 10,
      ingredients: ["Rajma 1 bowl", "Jeera Rice 1 cup", "Plain Curd 1 katori"],
      isVegetarian: true,
      isVegan: false,
      emoji: "🍲",
    },
  ];

  const filtered = alternativeOptions.filter((opt) => {
    if (filterDiet === "VEG") return opt.isVegetarian;
    if (filterDiet === "VEGAN") return opt.isVegan;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg rounded-3xl bg-surface border border-line p-6 shadow-2xl space-y-5 text-ink">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
              Macro-Preserving Smart Swap
            </span>
            <h2 className="text-xl font-black text-ink">Swap Meal 🔄</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-ink-muted hover:bg-surface-subtle"
          >
            ✕
          </button>
        </div>

        {/* Current Meal Reference */}
        <div className="rounded-2xl border border-line bg-surface-subtle p-3.5 flex items-center justify-between text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase text-ink-muted">Currently Planned</p>
            <p className="font-extrabold text-ink text-sm">{currentMeal.name}</p>
          </div>
          <div className="text-right font-black text-primary">
            <span>{currentMeal.calories} kcal</span>
            <span className="text-[10px] text-ink-muted block">{currentMeal.proteinG}g Protein</span>
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2">
          {(["ALL", "VEG", "VEGAN"] as const).map((d) => (
            <button
              key={d}
              onClick={() => setFilterDiet(d)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                filterDiet === d
                  ? "border-primary bg-primary-soft text-primary-dark shadow-xs"
                  : "border-line bg-surface-subtle text-ink-muted"
              }`}
            >
              {d === "ALL" ? "All Swaps" : d === "VEG" ? "🌱 Veg Only" : "🌿 Vegan Only"}
            </button>
          ))}
        </div>

        {/* Swap Options List */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto">
          {filtered.map((opt) => (
            <div
              key={opt.id}
              className="lif-card p-4 space-y-3 border-line hover:border-primary/40 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{opt.emoji}</span>
                  <div>
                    <h4 className="font-extrabold text-xs text-ink">{opt.name}</h4>
                    <span className="text-[10px] text-ink-muted">{opt.category}</span>
                  </div>
                </div>
                <div className="text-right text-xs font-black text-primary">
                  <span>{opt.calories} kcal</span>
                  <span className="text-[10px] text-ink-muted block">{opt.proteinG}g Protein</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-line/60 text-[11px] text-ink-muted">
                <span>{opt.ingredients.join(", ")}</span>
                <button
                  onClick={() => onSelectSwap(opt)}
                  className="lif-btn-primary px-3 py-1 text-xs font-bold shrink-0 ml-2"
                >
                  Choose Swap ⚡
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
