"use client";

import React, { useState } from "react";
import { LoggedFoodItem } from "./food-logger-modal";

interface GeneratedRecipe {
  id: string;
  title: string;
  emoji: string;
  readyInMinutes: number;
  difficulty: "Easy" | "Medium" | "Quick";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  matchPercentage: number;
  usedIngredients: string[];
  missingIngredients: string[];
  instructions: string[];
  tips: string;
}

const COMMON_PANTRY_ITEMS = [
  { name: "Eggs", emoji: "🥚" },
  { name: "Rice", emoji: "🍚" },
  { name: "Curd", emoji: "🥛" },
  { name: "Paneer", emoji: "🧀" },
  { name: "Oats", emoji: "🥣" },
  { name: "Onion", emoji: "🧅" },
  { name: "Tomato", emoji: "🍅" },
  { name: "Spinach", emoji: "🥬" },
  { name: "Dal", emoji: "🍲" },
  { name: "Bread", emoji: "🍞" },
  { name: "Peanut Butter", emoji: "🥜" },
  { name: "Garlic", emoji: "🧄" },
  { name: "Chicken", emoji: "🍗" },
  { name: "Potato", emoji: "🥔" },
];

export function AIFridgeChef({
  caloriesRemaining,
  onLogMeal,
}: {
  caloriesRemaining?: number;
  onLogMeal?: (item: LoggedFoodItem) => void;
}) {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "eggs",
    "onion",
    "tomato",
    "bread",
  ]);
  const [customInput, setCustomInput] = useState("");
  const [targetCalories, setTargetCalories] = useState(caloriesRemaining ? Math.min(650, Math.max(300, caloriesRemaining)) : 450);
  const [isLoading, setIsLoading] = useState(false);
  const [recipes, setRecipes] = useState<GeneratedRecipe[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [loggedRecipeId, setLoggedRecipeId] = useState<string | null>(null);

  const toggleIngredient = (name: string) => {
    const lower = name.toLowerCase();
    setSelectedIngredients((prev) =>
      prev.includes(lower) ? prev.filter((i) => i !== lower) : [...prev, lower]
    );
  };

  const addCustomIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const lower = customInput.trim().toLowerCase();
    if (!selectedIngredients.includes(lower)) {
      setSelectedIngredients((prev) => [...prev, lower]);
    }
    setCustomInput("");
  };

  const handleGenerate = async () => {
    if (selectedIngredients.length === 0) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/nutrition/pantry-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          targetCalories,
        }),
      });
      const data = await res.json();
      if (data.success && data.recipes) {
        setRecipes(data.recipes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setHasGenerated(true);
    }
  };

  const handleQuickLog = (recipe: GeneratedRecipe) => {
    if (onLogMeal) {
      onLogMeal({
        name: recipe.title,
        quantity: 1,
        unit: "serving",
        calories: recipe.calories,
        protein: recipe.proteinG,
        carbs: recipe.carbsG,
        fat: recipe.fatG,
        mealType: "LUNCH",
        sourceType: "SEARCH",
      });
      setLoggedRecipeId(recipe.id);
      setTimeout(() => setLoggedRecipeId(null), 3000);
    }
  };

  return (
    <div className="lif-card space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍳</span>
            <h3 className="text-lg font-black text-ink">AI Fridge & Pantry Chef</h3>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              Zero Waste • Smart Macros
            </span>
          </div>
          <p className="text-xs text-ink-muted mt-1">
            Select what you have in your kitchen. Lifeify AI creates tailored recipes matching your daily calorie & macro targets.
          </p>
        </div>

        {caloriesRemaining && (
          <div className="rounded-2xl bg-surface-subtle p-2.5 border border-line flex items-center gap-3">
            <span className="text-lg">🎯</span>
            <div>
              <p className="text-[10px] font-bold text-ink-muted">Today's Remaining</p>
              <p className="text-xs font-black text-primary">{caloriesRemaining} kcal</p>
            </div>
          </div>
        )}
      </div>

      {/* Ingredient Selection */}
      <div className="space-y-3">
        <label className="text-xs font-black uppercase tracking-wider text-ink-muted flex items-center justify-between">
          <span>What's in your house right now?</span>
          <span className="text-primary font-bold">{selectedIngredients.length} selected</span>
        </label>

        {/* Quick Add Chips */}
        <div className="flex flex-wrap gap-2">
          {COMMON_PANTRY_ITEMS.map((item) => {
            const isSelected = selectedIngredients.includes(item.name.toLowerCase());
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => toggleIngredient(item.name)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? "bg-primary text-white shadow-sm ring-2 ring-primary/40"
                    : "bg-surface-subtle text-ink border border-line hover:border-line-hover"
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.name}</span>
                {isSelected && <span className="ml-1 text-[10px]">✓</span>}
              </button>
            );
          })}
        </div>

        {/* Custom Input */}
        <form onSubmit={addCustomIngredient} className="flex gap-2 pt-1">
          <input
            type="text"
            placeholder="Add any other ingredient (e.g. bell pepper, tofu, butter)..."
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="flex-1 rounded-xl bg-surface-subtle border border-line px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button
            type="submit"
            className="lif-btn-secondary px-4 py-2 text-xs font-bold"
          >
            + Add
          </button>
        </form>

        {/* Selected List Chips */}
        {selectedIngredients.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedIngredients.map((ing) => (
              <span
                key={ing}
                className="inline-flex items-center gap-1.5 bg-primary-soft text-primary-dark font-bold text-[11px] px-2.5 py-1 rounded-lg border border-primary/20"
              >
                {ing}
                <button
                  onClick={() => toggleIngredient(ing)}
                  className="text-ink-muted hover:text-ink text-[12px] leading-none"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Target Calories Slider */}
      <div className="space-y-2 rounded-2xl bg-surface-subtle p-4 border border-line">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-ink">Target Meal Calories</span>
          <span className="font-black text-primary text-sm">{targetCalories} kcal</span>
        </div>
        <input
          type="range"
          min="200"
          max="900"
          step="25"
          value={targetCalories}
          onChange={(e) => setTargetCalories(Number(e.target.value))}
          className="w-full accent-primary h-2 bg-line rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-ink-muted">
          <span>Light Snack (200 kcal)</span>
          <span>Standard Meal (450 kcal)</span>
          <span>Power Feast (900 kcal)</span>
        </div>
      </div>

      {/* Generate Action */}
      <button
        onClick={handleGenerate}
        disabled={isLoading || selectedIngredients.length === 0}
        className="w-full lif-btn-primary py-3 text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all"
      >
        {isLoading ? (
          <>
            <span className="animate-spin">🌀</span> AI Chef is Crafting Recipes...
          </>
        ) : (
          <>
            <span>✨</span> Cook with My Ingredients ({selectedIngredients.length})
          </>
        )}
      </button>

      {/* Generated Recipes View */}
      {hasGenerated && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-sm text-ink flex items-center gap-1.5">
              <span>🍽️</span> AI Chef Recipes ({recipes.length})
            </h4>
            <span className="text-[10px] text-ink-muted font-bold">
              Matches your kitchen items
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="lif-card border border-line bg-surface-subtle/60 hover:border-primary/40 transition-all space-y-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl p-1 bg-surface rounded-2xl border border-line shadow-sm">
                        {recipe.emoji}
                      </span>
                      <div>
                        <h5 className="font-extrabold text-sm text-ink leading-tight">
                          {recipe.title}
                        </h5>
                        <p className="text-[10px] text-ink-muted mt-0.5">
                          ⏱️ {recipe.readyInMinutes} mins • {recipe.difficulty}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        recipe.matchPercentage >= 80
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {recipe.matchPercentage}% Match
                    </span>
                  </div>

                  {/* Macro Banner */}
                  <div className="grid grid-cols-4 gap-1.5 bg-surface p-2.5 rounded-xl border border-line text-center my-3">
                    <div>
                      <p className="text-[9px] font-bold text-ink-muted">CALORIES</p>
                      <p className="text-xs font-black text-primary">{recipe.calories}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-ink-muted">PROTEIN</p>
                      <p className="text-xs font-black text-ink">{recipe.proteinG}g</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-ink-muted">CARBS</p>
                      <p className="text-xs font-black text-ink">{recipe.carbsG}g</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-ink-muted">FAT</p>
                      <p className="text-xs font-black text-ink">{recipe.fatG}g</p>
                    </div>
                  </div>

                  {/* Cooking Steps */}
                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-[11px] text-ink flex items-center gap-1">
                      <span>📖</span> Quick Cooking Steps:
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-ink-soft text-[11px] bg-surface p-2.5 rounded-xl border border-line">
                      {recipe.instructions.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Chef Tip */}
                  {recipe.tips && (
                    <p className="text-[10px] text-ink-muted italic bg-primary-soft/30 p-2 rounded-lg border border-primary/10 mt-2">
                      💡 <strong>Chef Tip:</strong> {recipe.tips}
                    </p>
                  )}
                </div>

                {/* Log Meal Action */}
                <div className="pt-2 border-t border-line flex items-center justify-between">
                  <span className="text-[10px] text-ink-muted">
                    Uses: {recipe.usedIngredients.join(", ")}
                  </span>
                  <button
                    onClick={() => handleQuickLog(recipe)}
                    disabled={loggedRecipeId === recipe.id}
                    className={`lif-btn-primary px-3 py-1.5 text-xs font-bold ${
                      loggedRecipeId === recipe.id ? "bg-emerald-600 hover:bg-emerald-600" : ""
                    }`}
                  >
                    {loggedRecipeId === recipe.id ? "✓ Logged!" : "+ Log Meal"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
