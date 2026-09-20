"use client";

import React, { useState } from "react";
import { Search, Play, Video, Clock, Flame, Plus, Check, X, Sparkles, ChefHat, Filter } from "lucide-react";
import { CURATED_RECIPES, RecipeItem } from "@/lib/nutrition/recipe-data";
import { LoggedFoodItem } from "./food-logger-modal";

interface RecipeHubCatalogProps {
  onLogMeal?: (item: LoggedFoodItem) => void;
}

export function RecipeHubCatalog({ onLogMeal }: RecipeHubCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCuisine, setSelectedCuisine] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [activeModalRecipe, setActiveModalRecipe] = useState<RecipeItem | null>(null);
  const [loggedStatus, setLoggedStatus] = useState<Record<string, boolean>>({});

  const categories = ["All", "High Protein", "Breakfast", "Lunch", "Dinner", "Snack"];
  const cuisines = ["All", "North Indian", "South Indian", "Pan-Indian", "Global"];

  const filteredRecipes = CURATED_RECIPES.filter((r) => {
    if (vegOnly && !r.isVegetarian) return false;
    if (selectedCategory !== "All" && r.category !== selectedCategory && !r.dietaryTags.includes(selectedCategory)) return false;
    if (selectedCuisine !== "All" && r.cuisine !== selectedCuisine) return false;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      const nameMatch = r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q);
      const ingMatch = r.ingredients.some((i) => i.name.toLowerCase().includes(q));
      if (!nameMatch && !ingMatch) return false;
    }
    return true;
  });

  const handleLogRecipe = (recipe: RecipeItem) => {
    if (onLogMeal) {
      onLogMeal({
        name: recipe.title,
        quantity: 1,
        unit: "serving",
        calories: recipe.calories,
        protein: recipe.protein,
        carbs: recipe.carbs,
        fat: recipe.fat,
        mealType: recipe.category === "Breakfast" ? "BREAKFAST" : recipe.category === "Lunch" ? "LUNCH" : recipe.category === "Dinner" ? "DINNER" : "SNACK",
        sourceType: "SEARCH",
      });
      setLoggedStatus((prev) => ({ ...prev, [recipe.id]: true }));
      setTimeout(() => setLoggedStatus((prev) => ({ ...prev, [recipe.id]: false })), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/20 rounded-3xl p-6 relative overflow-hidden">
        <div className="flex items-center gap-2 text-emerald-400 mb-1">
          <ChefHat className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-widest">LIFEIFY RECIPE & VIDEO HUB</span>
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">Curated Healthy Recipes</h2>
        <p className="text-xs text-white/60 mt-1 max-w-xl">
          Watch step-by-step YouTube cooking tutorials, explore clinical macros, and log complete recipes directly into your daily nutrition diary.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-3 text-white/40 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes or ingredients..."
              className="w-full bg-[#13161c] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              vegOnly ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-[#13161c] border border-white/10 text-white/60"
            }`}
          >
            <span>🌱 Veg Only</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto mt-3 pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition-all ${
                selectedCategory === cat
                  ? "bg-emerald-500 text-slate-950 font-black shadow-md"
                  : "bg-white/5 border border-white/10 text-white/70 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRecipes.map((recipe) => (
          <div
            key={recipe.id}
            className="bg-[#13161c] border border-white/10 hover:border-emerald-500/40 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              {/* Image & Video Badge Overlay */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900 cursor-pointer" onClick={() => setActiveModalRecipe(recipe)}>
                <img
                  src={recipe.thumbnailUrl}
                  alt={recipe.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="bg-black/60 backdrop-blur-md text-emerald-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    {recipe.cuisine}
                  </span>
                  <span className="bg-black/60 backdrop-blur-md text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                    <Flame className="w-3 h-3" /> {recipe.calories} kcal
                  </span>
                </div>

                {/* YouTube Play Trigger */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/80 font-bold">
                  <span className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-md">
                    <Clock className="w-3 h-3 text-cyan-400" /> {recipe.prepTimeMin + recipe.cookTimeMin} mins
                  </span>
                  <span className="flex items-center gap-1 text-red-400 font-extrabold bg-black/60 px-2 py-0.5 rounded-md border border-red-500/30">
                    <Video className="w-3.5 h-3.5" /> Watch Video
                  </span>
                </div>
              </div>

              {/* Recipe Info */}
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3
                    onClick={() => setActiveModalRecipe(recipe)}
                    className="font-black text-base text-white hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {recipe.title}
                  </h3>
                </div>
                <p className="text-xs text-white/60 line-clamp-2">{recipe.subtitle}</p>

                {/* Macros Pills */}
                <div className="grid grid-cols-4 gap-1.5 pt-2 text-center text-[10px]">
                  <div className="bg-[#1a1f2b] p-1.5 rounded-lg border border-white/5">
                    <span className="text-white/40 block">PROTEIN</span>
                    <span className="font-extrabold text-cyan-400">{recipe.protein}g</span>
                  </div>
                  <div className="bg-[#1a1f2b] p-1.5 rounded-lg border border-white/5">
                    <span className="text-white/40 block">CARBS</span>
                    <span className="font-extrabold text-slate-200">{recipe.carbs}g</span>
                  </div>
                  <div className="bg-[#1a1f2b] p-1.5 rounded-lg border border-white/5">
                    <span className="text-white/40 block">FAT</span>
                    <span className="font-extrabold text-amber-400">{recipe.fat}g</span>
                  </div>
                  <div className="bg-[#1a1f2b] p-1.5 rounded-lg border border-white/5">
                    <span className="text-white/40 block">FIBER</span>
                    <span className="font-extrabold text-emerald-400">{recipe.fiber}g</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 pt-0 flex items-center gap-2">
              <button
                onClick={() => setActiveModalRecipe(recipe)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5 text-red-500" />
                View & Cook
              </button>

              <button
                onClick={() => handleLogRecipe(recipe)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  loggedStatus[recipe.id]
                    ? "bg-emerald-400 text-slate-950"
                    : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
                }`}
              >
                {loggedStatus[recipe.id] ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{loggedStatus[recipe.id] ? "Logged" : "Log"}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ── YouTube & Cooking Modal ── */}
      {activeModalRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#13161c] border border-white/15 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#13161c] z-10">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-red-500" />
                <span className="text-xs font-black text-white">YOUTUBE COOKING TUTORIAL</span>
              </div>
              <button
                onClick={() => setActiveModalRecipe(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Embedded YouTube Player */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeModalRecipe.youtubeVideoId}?autoplay=1&rel=0`}
                title={activeModalRecipe.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {activeModalRecipe.cuisine}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {activeModalRecipe.category}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white">{activeModalRecipe.title}</h2>
                <p className="text-xs text-white/60 mt-1">{activeModalRecipe.subtitle}</p>
              </div>

              {/* Macro Bar */}
              <div className="grid grid-cols-4 gap-2 bg-[#1a1f2b] p-3 rounded-2xl border border-white/5 text-center">
                <div>
                  <span className="text-[10px] text-white/40 block font-bold">CALORIES</span>
                  <span className="text-sm font-black text-white">{activeModalRecipe.calories} kcal</span>
                </div>
                <div>
                  <span className="text-[10px] text-white/40 block font-bold">PROTEIN</span>
                  <span className="text-sm font-black text-cyan-400">{activeModalRecipe.protein}g</span>
                </div>
                <div>
                  <span className="text-[10px] text-white/40 block font-bold">CARBS</span>
                  <span className="text-sm font-black text-slate-200">{activeModalRecipe.carbs}g</span>
                </div>
                <div>
                  <span className="text-[10px] text-white/40 block font-bold">FAT</span>
                  <span className="text-sm font-black text-amber-400">{activeModalRecipe.fat}g</span>
                </div>
              </div>

              {/* Ingredients */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <span>🛒 Ingredients Needed</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeModalRecipe.ingredients.map((ing, idx) => (
                    <div key={idx} className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-xs flex justify-between">
                      <span className="text-white font-medium">{ing.name}</span>
                      <span className="text-emerald-400 font-bold">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <span>👩‍🍳 Cooking Instructions</span>
                </h3>
                <ol className="space-y-2">
                  {activeModalRecipe.instructions.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Chef Note */}
              {activeModalRecipe.chefNote && (
                <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-2xl text-xs text-emerald-300 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span><strong>Nutritionist Note:</strong> {activeModalRecipe.chefNote}</span>
                </div>
              )}

              {/* CTA Log to Diary */}
              <button
                onClick={() => {
                  handleLogRecipe(activeModalRecipe);
                  setActiveModalRecipe(null);
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 rounded-2xl text-xs tracking-wider shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                LOG THIS RECIPE TO DAILY DIARY ({activeModalRecipe.calories} KCAL)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}