"use client";

import React, { useState } from "react";
import { Search, Plus, X, Clock, Flame, Check, Utensils, Heart, ChevronRight, ShoppingCart, Sparkles } from "lucide-react";
import { LoggedFoodItem } from "./food-logger-modal";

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
  ingredients: { name: string; amount: string; missing?: boolean }[];
  instructions: string[];
  substitutions: { original: string; replaceWith: string; reason: string }[];
}

const POPULAR_ESSENTIALS = [
  { name: "Butter", emoji: "🧈" },
  { name: "Milk", emoji: "🥛" },
  { name: "Egg", emoji: "🥚" },
  { name: "Flour", emoji: "🌾" },
  { name: "Water", emoji: "💧" },
  { name: "Lemon", emoji: "🍋" },
  { name: "Cheese", emoji: "🧀" },
  { name: "Peanut", emoji: "🥜" },
  { name: "Mushroom", emoji: "🍄" },
  { name: "Garlic", emoji: "🧄" },
  { name: "Sugar", emoji: "🍬" },
  { name: "Rice", emoji: "🍚" },
  { name: "Oil", emoji: "🛢️" },
  { name: "Onion", emoji: "🧅" },
  { name: "Tomato", emoji: "🍅" },
];

export function KitchenRecipeGenerator({
  onLogMeal,
}: {
  onLogMeal?: (item: LoggedFoodItem) => void;
}) {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "Butter",
    "Chicken Breast",
    "Onion",
    "Egg",
    "Flour",
    "Yeast",
  ]);
  const [searchInput, setSearchInput] = useState("");
  const [isSearchingRecipes, setIsSearchingRecipes] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<string[]>([]);
  const [shoppingList, setShoppingList] = useState<string[]>([]);

  // Seed Recipes matching Reference Video 2
  const matchedRecipes: RecipeItem[] = [
    {
      id: "recipe-1",
      title: "Chicken and Onion Flatbread",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1000&auto=format&fit=crop",
      readyInMinutes: 90,
      difficulty: "Medium",
      calories: 520,
      proteinG: 42,
      carbsG: 48,
      fatG: 18,
      fiberG: 5,
      ingredients: [
        { name: "all-purpose flour", amount: "2 cups" },
        { name: "active dry yeast", amount: "2 tsp" },
        { name: "warm water", amount: "1/2 cup" },
        { name: "butter melted", amount: "1 tbsp" },
        { name: "chicken breast thinly sliced", amount: "1 full" },
        { name: "onion thinly sliced", amount: "1 medium" },
        { name: "egg", amount: "1" },
        { name: "salt and pepper to taste", amount: "1 tsp" },
        { name: "olive oil", amount: "1 tsp" },
      ],
      instructions: [
        "In a bowl dissolve yeast in warm water and let sit for 5 minutes.",
        "Add flour, egg, melted butter, and salt to form a smooth dough.",
        "Cover dough and let rise for 45 minutes until doubled in size.",
        "Heat oil in pan, sauté sliced onions and chicken until lightly browned.",
        "Roll out dough on baking sheet, top with chicken and onions.",
        "Bake at 400°F (200°C) for 15-20 minutes until golden."
      ],
      substitutions: [
        { original: "Chicken breast", replaceWith: "Paneer (150g)", reason: "Vegetarian swap with equal protein density" },
        { original: "All-purpose flour", replaceWith: "Whole Wheat Atta", reason: "Increases fiber and lowers glycemic index" }
      ]
    },
    {
      id: "recipe-2",
      title: "Chicken and Onion Stuffed Bread Rolls",
      image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?q=80&w=1000&auto=format&fit=crop",
      readyInMinutes: 100,
      difficulty: "Medium",
      calories: 460,
      proteinG: 34,
      carbsG: 52,
      fatG: 14,
      fiberG: 4,
      ingredients: [
        { name: "all-purpose flour", amount: "2.5 cups" },
        { name: "active dry yeast", amount: "2 tsp" },
        { name: "lukewarm water", amount: "1 cup" },
        { name: "butter softened", amount: "2 tbsp" },
        { name: "chicken breast diced", amount: "1 cup" },
        { name: "green onions finely chopped", amount: "1/2 cup" },
        { name: "egg", amount: "1" },
        { name: "salt and pepper to taste", amount: "1 tsp" },
      ],
      instructions: [
        "In a large bowl combine warm water, yeast, and sugar. Let bloom 5 mins.",
        "Mix in flour, softened butter, and salt; knead into smooth dough.",
        "Cover and let rise 1 hour until doubled in size.",
        "Sauté chicken and onions until cooked.",
        "Divide dough into equal portions, stuff with chicken mixture, and seal into rolls.",
        "Place on baking sheet, brush with egg wash, and bake at 375°F for 20 mins."
      ],
      substitutions: [
        { original: "Chicken breast", replaceWith: "Tofu / Mushrooms", reason: "Vegan alternative" }
      ]
    }
  ];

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

  const handleFindRecipes = () => {
    if (selectedIngredients.length === 0) return;
    setIsSearchingRecipes(true);
    setTimeout(() => {
      setIsSearchingRecipes(false);
      setShowResults(true);
    }, 1200);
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
    <div className="space-y-6">
      {/* ── Top Landing Banner (Matching Video 2) ── */}
      <div className="bg-gradient-to-r from-[#192231] to-[#121620] border border-white/10 rounded-3xl p-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-lg">
            <span className="text-[11px] font-black tracking-widest text-[#38bdf8] uppercase">KITCHEN INSPIRATION ENGINE</span>
            <h2 className="text-2xl font-black text-white tracking-tight">Turn Ingredients into Inspiration</h2>
            <p className="text-xs text-white/70 leading-relaxed">
              Not sure what to cook? Add the ingredients you already have in your kitchen, and let Lifeify AI generate perfect zero-waste recipes for you.
            </p>
          </div>
        </div>
      </div>

      {/* ── Ingredient Selector Section (Matching Video 2) ── */}
      <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 space-y-5">
        <div>
          <h3 className="text-lg font-black text-white">What's in your kitchen?</h3>
          <p className="text-xs text-white/50 mt-0.5">Add or select ingredients to get personalized recipes.</p>
        </div>

        {/* Search Field */}
        <form onSubmit={handleSearchAdd} className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-white/40" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Try 'Tomato', 'Chicken', 'Egg'..."
            className="w-full bg-[#1a1f2b] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-white/30 focus:border-[#38bdf8] outline-none"
          />
        </form>

        {/* MY INGREDIENTS CHIPS LIST (Matching Video 2) */}
        {selectedIngredients.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">
                MY INGREDIENTS ({selectedIngredients.length})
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
                  className="bg-[#1d2636] border border-[#38bdf8]/40 text-[#38bdf8] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <span>{ing}</span>
                  <button onClick={() => toggleIngredient(ing)} className="hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* POPULAR ESSENTIALS GRID (Matching Video 2 Cards) */}
        <div className="space-y-3 pt-2">
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">POPULAR ESSENTIALS</span>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {POPULAR_ESSENTIALS.map((item) => {
              const active = selectedIngredients.includes(item.name);
              return (
                <button
                  key={item.name}
                  onClick={() => toggleIngredient(item.name)}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                    active
                      ? "bg-[#1d2636] border-[#38bdf8] text-white shadow-[0_0_12px_rgba(56,189,248,0.3)] scale-105"
                      : "bg-[#161a24] border-white/5 text-white/70 hover:border-white/20"
                  }`}
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-[11px] font-bold text-center">{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Floating CTA Button: FIND RECIPES */}
        <button
          onClick={handleFindRecipes}
          disabled={selectedIngredients.length === 0}
          className="w-full bg-[#38bdf8] hover:bg-[#0284c7] disabled:opacity-40 text-slate-950 font-black py-4 rounded-2xl text-sm tracking-wider shadow-[0_0_25px_rgba(56,189,248,0.4)] transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 fill-current" />
          FIND RECIPES ({selectedIngredients.length})
        </button>
      </div>

      {/* ── AI Searching Modal (Matching Video 2) ── */}
      {isSearchingRecipes && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 max-w-xs w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-full border-2 border-[#38bdf8] border-t-transparent animate-spin mx-auto" />
            <div>
              <h3 className="font-black text-sm text-white">Searching for recipes...</h3>
              <p className="text-xs text-white/50 mt-1">This may take some time.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── RECIPE RESULTS DISCOVERY FEED (Matching Video 2) ── */}
      {showResults && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-white">We found {matchedRecipes.length} recipes for you</h3>
            <button onClick={() => setShowResults(false)} className="text-xs text-white/50 hover:text-white font-bold">
              ← Change Ingredients
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {matchedRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="bg-[#13161c] border border-white/10 rounded-3xl overflow-hidden hover:border-[#38bdf8]/40 transition-all cursor-pointer group"
                onClick={() => setSelectedRecipe(recipe)}
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20">
                    {recipe.readyInMinutes} MINS | {recipe.difficulty}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <h4 className="font-black text-base text-white group-hover:text-[#38bdf8] transition-colors">
                    {recipe.title}
                  </h4>

                  <div className="flex items-center gap-3 text-xs text-white/70">
                    <span>🔥 {recipe.calories} kcal</span>
                    <span>🥩 {recipe.proteinG}g Protein</span>
                    <span>🍞 {recipe.carbsG}g Carbs</span>
                  </div>

                  <button className="w-full bg-[#1d2636] text-[#38bdf8] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 group-hover:bg-[#38bdf8] group-hover:text-slate-950 transition-colors">
                    View Recipe & Preparation
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── FULL-SCREEN RECIPE DETAIL MODAL (Matching Video 2) ── */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-[100] bg-[#0a0d14] text-white flex flex-col overflow-y-auto animate-fadeIn">
          <div className="relative w-full h-64 sm:h-80">
            <img src={selectedRecipe.image} alt={selectedRecipe.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-transparent to-black/60" />

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <button
                onClick={() => setSelectedRecipe(null)}
                className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white border border-white/20"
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

            <div className="absolute bottom-4 left-4 right-4">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{selectedRecipe.title}</h1>
              <p className="text-xs text-white/70 mt-1">
                {selectedRecipe.readyInMinutes} Minutes • {selectedRecipe.difficulty} • {selectedRecipe.calories} kcal
              </p>
            </div>
          </div>

          <div className="p-5 max-w-2xl mx-auto w-full space-y-6">
            {/* Macros Breakdown */}
            <div className="grid grid-cols-4 gap-2 text-center bg-[#13161c] border border-white/10 p-3.5 rounded-2xl">
              <div>
                <span className="text-[10px] text-white/50 font-bold block">CALORIES</span>
                <span className="text-sm font-black text-white">{selectedRecipe.calories}</span>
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

            {/* Ingredients Checklist */}
            <div className="space-y-3">
              <h3 className="font-black text-base text-white">Ingredients Required</h3>
              <div className="space-y-2">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <div key={idx} className="bg-[#13161c] border border-white/5 p-3 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{ing.amount} {ing.name}</span>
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

            {/* Smart Substitutions */}
            {selectedRecipe.substitutions.length > 0 && (
              <div className="bg-[#182030] border border-[#38bdf8]/30 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-black text-[#38bdf8] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Smart AI Substitutions
                </h4>
                {selectedRecipe.substitutions.map((sub, i) => (
                  <div key={i} className="text-xs text-white/80">
                    <span className="text-rose-400 line-through mr-1.5">{sub.original}</span> ➔{" "}
                    <span className="text-emerald-400 font-bold ml-1.5">{sub.replaceWith}</span>
                    <p className="text-[10px] text-white/50 mt-0.5">{sub.reason}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Step-by-Step Instructions */}
            <div className="space-y-3">
              <h3 className="font-black text-base text-white">Step-by-Step Preparation</h3>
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
                className="flex-1 bg-[#38bdf8] text-slate-950 py-4 rounded-2xl font-black text-sm text-center"
              >
                LOG MEAL TODAY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
