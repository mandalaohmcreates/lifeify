"use client";

import React, { useState } from "react";
import { Search, Plus, X, Clock, Flame, Check, Utensils, Heart, ChevronRight, ShoppingCart, Sparkles, RefreshCw, Zap, ShieldCheck } from "lucide-react";
import { LoggedFoodItem } from "./food-logger-modal";

export interface SmartSub {
  original: string;
  replaceWith: string;
  reason: string;
  originalMacros?: { calories: number; protein: number; carbs: number; fat: number };
  replacementMacros?: { calories: number; protein: number; carbs: number; fat: number };
}

export interface RecipeItem {
  id: string;
  title: string;
  image: string;
  readyInMinutes: number;
  difficulty: "Easy" | "Medium" | "Quick";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  servings?: number;
  cuisineArea?: string;
  ingredients: { name: string; amount: string; missing?: boolean; imageUrl?: string }[];
  instructions: string[];
  substitutions: SmartSub[];
  missingIngredients?: string[];
  source?: "Lifeify AI Generated" | "TheMealDB" | "Edamam";
  attribution?: string;
}

const POPULAR_ESSENTIALS = [
  { name: "Eggs", emoji: "🥚", img: "https://www.themealdb.com/images/ingredients/Egg-Small.png" },
  { name: "Chicken Breast", emoji: "🍗", img: "https://www.themealdb.com/images/ingredients/Chicken-Small.png" },
  { name: "Rice", emoji: "🍚", img: "https://www.themealdb.com/images/ingredients/Rice-Small.png" },
  { name: "Potato", emoji: "🥔", img: "https://www.themealdb.com/images/ingredients/Potatoes-Small.png" },
  { name: "Broccoli", emoji: "🥦", img: "https://www.themealdb.com/images/ingredients/Broccoli-Small.png" },
  { name: "Milk", emoji: "🥛", img: "https://www.themealdb.com/images/ingredients/Milk-Small.png" },
  { name: "Onion", emoji: "🧅", img: "https://www.themealdb.com/images/ingredients/Onion-Small.png" },
  { name: "Tomato", emoji: "🍅", img: "https://www.themealdb.com/images/ingredients/Tomato-Small.png" },
  { name: "Paneer", emoji: "🧀", img: "https://www.themealdb.com/images/ingredients/Cheese-Small.png" },
  { name: "Garlic", emoji: "🧄", img: "https://www.themealdb.com/images/ingredients/Garlic-Small.png" },
  { name: "Butter / Ghee", emoji: "🧈", img: "https://www.themealdb.com/images/ingredients/Butter-Small.png" },
  { name: "Greek Yogurt", emoji: "🥛", img: "https://www.themealdb.com/images/ingredients/Yogurt-Small.png" },
];

const INDIAN_CUISINES = [
  "North Indian", "South Indian", "Odia", "Bengali", "Punjabi", "Gujarati", "Maharashtrian", "Tamil", "Kerala"
];

export function KitchenRecipeGenerator({
  onLogMeal,
  remainingCalories = 600,
  remainingProtein = 45,
}: {
  onLogMeal?: (item: LoggedFoodItem) => void;
  remainingCalories?: number;
  remainingProtein?: number;
}) {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "Chicken Breast",
    "Rice",
    "Onion",
    "Tomato",
    "Eggs",
  ]);
  const [searchInput, setSearchInput] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState<"high_protein" | "weight_loss" | "muscle_gain" | "low_calorie" | "vegetarian" | "balanced">("high_protein");
  const [indianCuisine, setIndianCuisine] = useState<string>("");
  const [servings, setServings] = useState<number>(2);
  const [maxTimeMin, setMaxTimeMin] = useState<number>(30);

  const [isSearchingRecipes, setIsSearchingRecipes] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [matchedRecipes, setMatchedRecipes] = useState<RecipeItem[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<string[]>([]);
  const [shoppingList, setShoppingList] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"create" | "what_i_have" | "my_recipes">("create");

  const toggleIngredient = (name: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  const handleSearchAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    if (!selectedIngredients.includes(searchInput.trim())) {
      setSelectedIngredients((prev) => [...prev, searchInput.trim()]);
    }
    setSearchInput("");
  };

  const handleFindRecipes = async () => {
    if (selectedIngredients.length === 0) return;
    setIsSearchingRecipes(true);

    try {
      const res = await fetch("/api/nutrition/generate-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          primaryGoal,
          indianCuisineMode: indianCuisine,
          servings,
          maxTimeMin,
          remainingCalories,
          remainingProtein,
        }),
      });

      const data = await res.json();
      if (data.success && data.recipes) {
        setMatchedRecipes(data.recipes);
      } else {
        setMatchedRecipes([]);
      }
    } catch (err) {
      console.error("Failed to generate recipes:", err);
    } finally {
      setIsSearchingRecipes(false);
      setShowResults(true);
    }
  };

  const handleOptimizeRecipe = async (
    action: "higher_protein" | "reduce_calories" | "make_vegetarian" | "make_indian" | "make_faster"
  ) => {
    if (!selectedRecipe) return;
    setIsSearchingRecipes(true);

    try {
      const res = await fetch("/api/nutrition/generate-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeToOptimize: selectedRecipe,
          optimizationAction: action,
        }),
      });

      const data = await res.json();
      if (data.success && data.recipe) {
        setSelectedRecipe(data.recipe);
        setMatchedRecipes((prev) => [data.recipe, ...prev.filter((r) => r.id !== data.recipe.id)]);
      }
    } catch (err) {
      console.error("Failed to optimize recipe:", err);
    } finally {
      setIsSearchingRecipes(false);
    }
  };

  const toggleSaveRecipe = (id: string) => {
    setSavedRecipes((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const addToShoppingList = (item: string) => {
    if (!shoppingList.includes(item)) {
      setShoppingList((prev) => [...prev, item]);
      alert(`Added "${item}" to your Shopping List!`);
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* ── Sub Navigation Tabs ── */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: "create", label: "CREATE RECIPE", emoji: "✨" },
          { id: "what_i_have", label: "WHAT CAN I MAKE?", emoji: "🍳" },
          { id: "my_recipes", label: `SAVED (${savedRecipes.length})`, emoji: "❤️" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              activeTab === tab.id
                ? "bg-[#38bdf8] text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)]"
                : "bg-[#13161c] border border-white/10 text-white/60 hover:text-white"
            }`}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── Top Landing Banner ── */}
      <div className="bg-gradient-to-r from-[#192231] to-[#121620] border border-white/10 rounded-3xl p-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-lg">
            <span className="text-[11px] font-black tracking-widest text-[#38bdf8] uppercase">LIFEIFY AI RECIPE ENGINE</span>
            <h2 className="text-2xl font-black text-white tracking-tight">AI Recipe Creation & Zero-Waste Kitchen</h2>
            <p className="text-xs text-white/70 leading-relaxed">
              Tailored to your remaining budget: <span className="text-emerald-400 font-bold">{remainingCalories} kcal</span> & <span className="text-[#38bdf8] font-bold">{remainingProtein}g protein</span> today.
            </p>
          </div>
        </div>
      </div>

      {/* ── CREATE RECIPE & WHAT I HAVE INGREDIENT SELECTOR ── */}
      {(activeTab === "create" || activeTab === "what_i_have") && (
        <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-black text-white">What do you have at home?</h3>
            <p className="text-xs text-white/50 mt-0.5">Search or select visual ingredients to build your custom recipe.</p>
          </div>

          {/* Search Ingredients Bar */}
          <form onSubmit={handleSearchAdd} className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-white/40" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="🔍 Search ingredients (e.g. Chicken, Rice, Onion, Potato)..."
              className="w-full bg-[#1a1f2b] border border-white/10 rounded-2xl pl-10 pr-4 py-3.5 text-xs text-white placeholder-white/30 focus:border-[#38bdf8] outline-none"
            />
          </form>

          {/* Selected Ingredients Pills */}
          {selectedIngredients.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">
                  YOUR INGREDIENTS ({selectedIngredients.length})
                </span>
                <button
                  onClick={() => setSelectedIngredients([])}
                  className="text-[10px] text-rose-400 font-bold hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedIngredients.map((ing) => (
                  <div
                    key={ing}
                    className="bg-[#1d2636] border border-[#38bdf8]/40 text-[#38bdf8] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
                  >
                    <span>✓ {ing}</span>
                    <button onClick={() => toggleIngredient(ing)} className="hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Add Visual Ingredients Cards (TheMealDB Thumbnails) */}
          <div className="space-y-3 pt-1">
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">QUICK ADD VISUAL INGREDIENTS</span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {POPULAR_ESSENTIALS.map((item) => {
                const active = selectedIngredients.includes(item.name);
                return (
                  <button
                    key={item.name}
                    onClick={() => toggleIngredient(item.name)}
                    className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                      active
                        ? "bg-[#1d2636] border-[#38bdf8] text-white shadow-[0_0_12px_rgba(56,189,248,0.3)] scale-105"
                        : "bg-[#161a24] border-white/5 text-white/70 hover:border-white/20"
                    }`}
                  >
                    <img src={item.img} alt={item.name} className="w-8 h-8 object-contain" />
                    <span className="text-[11px] font-bold text-center">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal & Preferences Selectors */}
          <div className="space-y-3 pt-3 border-t border-white/5">
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">RECIPE GOAL & DIET PREFERENCES</span>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "high_protein", label: "High Protein" },
                { id: "weight_loss", label: "Weight Loss" },
                { id: "muscle_gain", label: "Muscle Gain" },
                { id: "low_calorie", label: "Low Calorie" },
                { id: "vegetarian", label: "Vegetarian" },
              ].map((g) => (
                <button
                  key={g.id}
                  onClick={() => setPrimaryGoal(g.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    primaryGoal === g.id
                      ? "bg-[#38bdf8] border-[#38bdf8] text-slate-950 font-black"
                      : "bg-[#191d27] border-white/10 text-white/70 hover:border-white/30"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Regional Indian Cuisine Selector */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">INDIAN REGIONAL CUISINE MODE</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setIndianCuisine("")}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                  !indianCuisine ? "bg-amber-500/20 border-amber-500 text-amber-400" : "bg-[#191d27] border-white/10 text-white/50"
                }`}
              >
                Global / Default
              </button>
              {INDIAN_CUISINES.map((cuis) => (
                <button
                  key={cuis}
                  onClick={() => setIndianCuisine(cuis)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                    indianCuisine === cuis ? "bg-amber-500/20 border-amber-500 text-amber-400" : "bg-[#191d27] border-white/10 text-white/50"
                  }`}
                >
                  🌶️ {cuis}
                </button>
              ))}
            </div>
          </div>

          {/* Servings & Cooking Time */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-[#191d27] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-white/70">Servings:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setServings(Math.max(1, servings - 1))}
                  className="w-7 h-7 rounded-lg bg-white/10 text-white font-bold hover:bg-white/20"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm text-[#38bdf8]">{servings}</span>
                <button
                  onClick={() => setServings(servings + 1)}
                  className="w-7 h-7 rounded-lg bg-white/10 text-white font-bold hover:bg-white/20"
                >
                  +
                </button>
              </div>
            </div>

            <div className="bg-[#191d27] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-white/70">Max Time:</span>
              <select
                value={maxTimeMin}
                onChange={(e) => setMaxTimeMin(Number(e.target.value))}
                className="bg-transparent text-xs font-bold text-[#38bdf8] outline-none cursor-pointer"
              >
                <option value={15} className="bg-[#13161c]">15 min</option>
                <option value={30} className="bg-[#13161c]">30 min</option>
                <option value={45} className="bg-[#13161c]">45 min</option>
              </select>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleFindRecipes}
            disabled={selectedIngredients.length === 0}
            className="w-full bg-[#38bdf8] hover:bg-[#0284c7] disabled:opacity-40 text-slate-950 font-black py-4 rounded-2xl text-sm tracking-wider shadow-[0_0_25px_rgba(56,189,248,0.4)] transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            ✨ CREATE AI RECIPE ({selectedIngredients.length} Ingredients)
          </button>
        </div>
      )}

      {/* ── AI SEARCHING MODAL ── */}
      {isSearchingRecipes && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 max-w-xs w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-full border-2 border-[#38bdf8] border-t-transparent animate-spin mx-auto" />
            <div>
              <h3 className="font-black text-sm text-white">Lifeify AI Recipe Engine...</h3>
              <p className="text-xs text-white/50 mt-1">Analyzing ingredients & nutrition profile.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── RECIPE RESULTS DISCOVERY CARDS ── */}
      {showResults && activeTab !== "my_recipes" && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-white">YOU CAN MAKE ({matchedRecipes.length} Options)</h3>
            <button onClick={() => setShowResults(false)} className="text-xs text-white/50 hover:text-white font-bold">
              ← Change Ingredients
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {matchedRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="bg-[#13161c] border border-white/10 rounded-3xl overflow-hidden hover:border-[#38bdf8]/40 transition-all cursor-pointer group flex flex-col justify-between"
                onClick={() => setSelectedRecipe(recipe)}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20">
                      {recipe.readyInMinutes} MINS | {recipe.difficulty}
                    </div>

                    {recipe.source && (
                      <div className="absolute top-3 left-3 bg-[#38bdf8] text-slate-950 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase">
                        {recipe.source}
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    <h4 className="font-black text-base text-white group-hover:text-[#38bdf8] transition-colors">
                      {recipe.title}
                    </h4>

                    <div className="flex items-center gap-3 text-xs text-white/70 font-semibold">
                      <span className="text-white font-bold">🔥 {recipe.calories} kcal</span>
                      <span className="text-[#38bdf8] font-bold">🥩 {recipe.proteinG}g protein</span>
                      <span className="text-emerald-400">🍞 {recipe.carbsG}g carbs</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button className="w-full bg-[#1d2636] text-[#38bdf8] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 group-hover:bg-[#38bdf8] group-hover:text-slate-950 transition-colors">
                    Create This Recipe
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SAVED RECIPES TAB ── */}
      {activeTab === "my_recipes" && (
        <div className="space-y-4">
          <h3 className="text-lg font-black text-white">Your Saved Recipes</h3>
          {savedRecipes.length === 0 ? (
            <div className="bg-[#13161c] border border-white/10 rounded-3xl p-8 text-center space-y-2">
              <Heart className="w-8 h-8 text-white/20 mx-auto" />
              <p className="text-xs text-white/50 font-bold">No saved recipes yet!</p>
              <p className="text-[11px] text-white/30">Click ❤️ on any generated recipe to save it here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matchedRecipes
                .filter((r) => savedRecipes.includes(r.id))
                .map((recipe) => (
                  <div
                    key={recipe.id}
                    className="bg-[#13161c] border border-white/10 rounded-3xl p-4 space-y-3 cursor-pointer"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <h4 className="font-black text-sm text-white">{recipe.title}</h4>
                    <p className="text-xs text-white/60">{recipe.calories} kcal • {recipe.proteinG}g protein</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ── RECIPE DETAIL PAGE MODAL ── */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-[100] bg-[#0a0d14] text-white flex flex-col overflow-y-auto animate-fadeIn">
          <div className="relative w-full h-64 sm:h-80">
            <img src={selectedRecipe.image} alt={selectedRecipe.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-transparent to-black/60" />

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <button
                onClick={() => setSelectedRecipe(null)}
                className="bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-white border border-white/20"
              >
                ← Back
              </button>

              <button
                onClick={() => toggleSaveRecipe(selectedRecipe.id)}
                className={`p-2.5 rounded-full backdrop-blur-md border ${
                  savedRecipes.includes(selectedRecipe.id)
                    ? "bg-rose-500 border-rose-500 text-white"
                    : "bg-black/60 border-white/20 text-white"
                }`}
              >
                <Heart className="w-4 h-4 fill-current" />
              </button>
            </div>

            <div className="absolute bottom-4 left-4 right-4 space-y-1">
              {selectedRecipe.source && (
                <span className="bg-[#38bdf8] text-slate-950 px-2 py-0.5 rounded text-[10px] font-black uppercase">
                  Source: {selectedRecipe.source}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-black text-white">{selectedRecipe.title}</h1>
              <p className="text-xs text-white/70">
                ⏱ {selectedRecipe.readyInMinutes} min • 👤 {selectedRecipe.servings || 1} serving • 🔥 {selectedRecipe.calories} kcal
              </p>
            </div>
          </div>

          <div className="p-5 max-w-2xl mx-auto w-full space-y-6 pb-12">
            {/* Source Attribution Badge */}
            {selectedRecipe.attribution && (
              <div className="bg-[#13161c] border border-white/10 p-3 rounded-2xl flex items-center gap-2 text-xs text-white/60">
                <ShieldCheck className="w-4 h-4 text-[#38bdf8]" />
                <span>{selectedRecipe.attribution}</span>
              </div>
            )}

            {/* Macros Breakdown */}
            <div className="grid grid-cols-4 gap-2 text-center bg-[#13161c] border border-white/10 p-3.5 rounded-2xl">
              <div>
                <span className="text-[10px] text-white/50 font-bold block">CALORIES</span>
                <span className="text-sm font-black text-white">{selectedRecipe.calories} kcal</span>
              </div>
              <div>
                <span className="text-[10px] text-white/50 font-bold block">PROTEIN</span>
                <span className="text-sm font-black text-[#38bdf8]">{selectedRecipe.proteinG}g</span>
              </div>
              <div>
                <span className="text-[10px] text-white/50 font-bold block">CARBS</span>
                <span className="text-sm font-black text-emerald-400">{selectedRecipe.carbsG}g</span>
              </div>
              <div>
                <span className="text-[10px] text-white/50 font-bold block">FAT</span>
                <span className="text-sm font-black text-amber-400">{selectedRecipe.fatG}g</span>
              </div>
            </div>

            {/* Recipe Optimization Toolbar */}
            <div className="bg-[#191d27] border border-white/10 rounded-2xl p-3.5 space-y-2">
              <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider block">
                ⚡ OPTIMIZE THIS RECIPE WITH AI
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleOptimizeRecipe("higher_protein")}
                  className="px-3 py-1.5 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/40 text-[#38bdf8] text-xs font-bold hover:bg-[#38bdf8]/30 transition-colors"
                >
                  ⚡ Make Higher Protein
                </button>
                <button
                  onClick={() => handleOptimizeRecipe("reduce_calories")}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400 text-xs font-bold hover:bg-amber-500/30 transition-colors"
                >
                  🔥 Reduce Calories
                </button>
                <button
                  onClick={() => handleOptimizeRecipe("make_vegetarian")}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-colors"
                >
                  🥗 Make Vegetarian
                </button>
                <button
                  onClick={() => handleOptimizeRecipe("make_indian")}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/40 text-purple-400 text-xs font-bold hover:bg-purple-500/30 transition-colors"
                >
                  🌶️ Make Indian Masala
                </button>
              </div>
            </div>

            {/* Ingredients Checklist with Missing Ingredients Detection */}
            <div className="space-y-3">
              <h3 className="font-black text-base text-white">Ingredients</h3>
              <div className="space-y-2">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <div key={idx} className="bg-[#13161c] border border-white/5 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      {ing.imageUrl ? (
                        <img src={ing.imageUrl} alt={ing.name} className="w-6 h-6 object-contain" />
                      ) : (
                        <span>•</span>
                      )}
                      <span className="font-bold text-white">{ing.amount} {ing.name}</span>
                    </div>
                    <button
                      onClick={() => addToShoppingList(ing.name)}
                      className="text-[10px] text-[#38bdf8] font-bold hover:underline flex items-center gap-1"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      + Shopping List
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Missing Ingredients Section */}
            {selectedRecipe.missingIngredients && selectedRecipe.missingIngredients.length > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-amber-400 block uppercase">Missing Ingredients Detected</span>
                <div className="flex flex-wrap gap-2">
                  {selectedRecipe.missingIngredients.map((m, i) => (
                    <button
                      key={i}
                      onClick={() => addToShoppingList(m)}
                      className="bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded-lg text-xs font-bold border border-amber-500/40 hover:bg-amber-500/40"
                    >
                      + Add "{m}" to Shopping List
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Smart Substitutions with Macro Diff */}
            {selectedRecipe.substitutions && selectedRecipe.substitutions.length > 0 && (
              <div className="bg-[#182030] border border-[#38bdf8]/30 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-black text-[#38bdf8] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Smart Ingredient Substitutions & Macro Diff
                </h4>
                {selectedRecipe.substitutions.map((sub, i) => (
                  <div key={i} className="bg-[#13161c] p-3 rounded-xl space-y-1.5 border border-white/5">
                    <div className="text-xs text-white">
                      <span className="text-rose-400 line-through mr-1 font-bold">{sub.original}</span> ➔{" "}
                      <span className="text-emerald-400 font-bold ml-1">{sub.replaceWith}</span>
                    </div>
                    <p className="text-[10px] text-white/50">{sub.reason}</p>
                    {sub.originalMacros && sub.replacementMacros && (
                      <div className="text-[10px] text-white/60 font-mono flex gap-4 pt-1">
                        <span>Original: {sub.originalMacros.calories} kcal ({sub.originalMacros.protein}g P)</span>
                        <span className="text-emerald-400 font-bold">New: {sub.replacementMacros.calories} kcal ({sub.replacementMacros.protein}g P)</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Instructions */}
            <div className="space-y-3">
              <h3 className="font-black text-base text-white">Instructions</h3>
              <div className="space-y-3">
                {selectedRecipe.instructions.map((step, idx) => (
                  <div key={idx} className="flex gap-3 text-xs text-white/80 leading-relaxed bg-[#13161c] p-3.5 rounded-2xl border border-white/5">
                    <span className="w-5 h-5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex gap-3">
              <button
                onClick={() => {
                  if (onLogMeal) {
                    onLogMeal({
                      name: selectedRecipe.title,
                      quantity: 1,
                      unit: "serving",
                      calories: selectedRecipe.calories,
                      protein: selectedRecipe.proteinG,
                      carbs: selectedRecipe.carbsG,
                      fat: selectedRecipe.fatG,
                      mealType: "DINNER",
                      sourceType: "SEARCH",
                    });
                  }
                  alert(`Logged "${selectedRecipe.title}" to your Daily Food Diary!`);
                  setSelectedRecipe(null);
                }}
                className="flex-1 bg-[#38bdf8] text-slate-950 py-4 rounded-2xl font-black text-sm text-center shadow-lg"
              >
                LOG MEAL TO DAILY DIARY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
