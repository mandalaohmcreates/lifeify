"use client";

import React, { useState } from "react";
import { FoodLoggerModal, LoggedFoodItem } from "@/components/nutrition/food-logger-modal";
import { SmartMealSwapDialog, MealOption } from "@/components/nutrition/smart-meal-swap";
import { AICoachChat } from "@/components/nutrition/ai-coach-chat";
import { AIFridgeChef } from "@/components/nutrition/ai-fridge-chef";
import { KitchenRecipeGenerator } from "@/components/nutrition/kitchen-recipe-generator";
import { RecipeHubCatalog } from "@/components/nutrition/recipe-hub-catalog";
import { NutritionOnboardingModal, NutritionProfileData } from "@/components/nutrition/nutrition-onboarding";
import { LifeScoreWellnessGauge } from "@/components/nutrition/lifescore-wellness-gauge";
import { Plus, Utensils, Droplets, Flame, Sparkles, Settings, BookOpen, Activity, User, Heart } from "lucide-react";

import { ShoppingListManager } from "@/components/nutrition/shopping-list";

export default function MasterNutritionPage() {
  const [activeTab, setActiveTab] = useState<"diary" | "kitchen" | "recipes" | "shopping" | "lifescore" | "coach">("diary");
  const [showLogger, setShowLogger] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [userProfile, setUserProfile] = useState<NutritionProfileData | null>(null);

  // Daily Nutrition Targets
  const [calorieTarget] = useState(2100);
  const [proteinTarget] = useState(150);
  const [carbsTarget] = useState(220);
  const [fatTarget] = useState(70);

  // Logged meals today
  const [loggedItems, setLoggedItems] = useState<LoggedFoodItem[]>([
    {
      name: "Poha with Roasted Peanuts",
      quantity: 1,
      unit: "plate",
      calories: 220,
      protein: 4.5,
      carbs: 38,
      fat: 5.8,
      mealType: "BREAKFAST",
      sourceType: "SEARCH",
    },
    {
      name: "Boiled Eggs (2 whole)",
      quantity: 1,
      unit: "piece",
      calories: 140,
      protein: 12.6,
      carbs: 1,
      fat: 9.8,
      mealType: "BREAKFAST",
      sourceType: "SEARCH",
    },
    {
      name: "Steamed Basmati Rice + Yellow Dal",
      quantity: 1,
      unit: "katori",
      calories: 275,
      protein: 11.2,
      carbs: 49,
      fat: 3.8,
      mealType: "LUNCH",
      sourceType: "PHOTO",
    },
    {
      name: "Plain Curd / Dahi",
      quantity: 1,
      unit: "katori",
      calories: 98,
      protein: 6.2,
      carbs: 4.5,
      fat: 4.2,
      mealType: "LUNCH",
      sourceType: "SEARCH",
    },
  ]);

  // Aggregate macros consumed
  const totalCaloriesConsumed = loggedItems.reduce((a, b) => a + b.calories, 0);
  const totalProteinConsumed = Number(loggedItems.reduce((a, b) => a + b.protein, 0).toFixed(1));
  const totalCarbsConsumed = Number(loggedItems.reduce((a, b) => a + b.carbs, 0).toFixed(1));
  const totalFatConsumed = Number(loggedItems.reduce((a, b) => a + b.fat, 0).toFixed(1));

  const caloriesRemaining = Math.max(0, calorieTarget - totalCaloriesConsumed);
  const proteinRemaining = Math.max(0, Number((proteinTarget - totalProteinConsumed).toFixed(1)));

  const handleAddFoodArray = (newItems: LoggedFoodItem[]) => {
    setLoggedItems((prev) => [...prev, ...newItems]);
  };

  const handleAddSingleFood = (item: LoggedFoodItem) => {
    setLoggedItems((prev) => [...prev, item]);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-28 text-white bg-[#0a0d14] min-h-screen p-4 sm:p-6 font-sans">
      
      {/* Onboarding Modal */}
      {showOnboarding && (
        <NutritionOnboardingModal
          onComplete={(data) => {
            setUserProfile(data);
            setShowOnboarding(false);
          }}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* Food Logger Modal */}
      {showLogger && (
        <FoodLoggerModal
          onLogFood={handleAddFoodArray}
          onClose={() => setShowLogger(false)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <span className="text-[11px] font-black tracking-widest text-emerald-400 uppercase">LIFEIFY NUTRITION AI</span>
          <h1 className="text-2xl font-black text-white tracking-tight">Today's Nutrition</h1>
        </div>

        <button
          onClick={() => setShowOnboarding(true)}
          className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <Settings className="w-3.5 h-3.5 text-emerald-400" />
          Personalize Profile
        </button>
      </div>

      {/* ── Navigation Tabs (Diary | Kitchen | Recipes | Shopping | LifeScore | Coach AI) ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: "diary", label: "Diary", icon: "📓" },
          { id: "kitchen", label: "Kitchen AI", icon: "🍳" },
          { id: "recipes", label: "Recipes", icon: "🥗" },
          { id: "shopping", label: "Shopping List", icon: "🛒" },
          { id: "lifescore", label: "LifeScore", icon: "⭐" },
          { id: "coach", label: "AI Coach", icon: "🤖" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                active
                  ? "bg-emerald-500 text-slate-950 font-black shadow-[0_0_12px_rgba(16,185,129,0.3)] scale-105"
                  : "bg-[#13161c] border border-white/10 text-white/70 hover:text-white"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── 1. DIARY TAB ── */}
      {activeTab === "diary" && (
        <div className="space-y-5 animate-fadeIn">
          {/* Calorie Gauge Card */}
          <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 text-center relative overflow-hidden">
            <div className="flex justify-between items-center text-xs text-white/50 font-bold uppercase mb-2">
              <span>Consumed: {totalCaloriesConsumed} kcal</span>
              <span>Target: {calorieTarget} kcal</span>
            </div>

            <div className="my-4">
              <span className="text-6xl font-black text-emerald-400 font-mono tracking-tight">
                {caloriesRemaining}
              </span>
              <span className="text-xs text-white/50 block font-bold uppercase tracking-widest mt-1">
                Remaining kcal
              </span>
            </div>

            {/* Macros Progress Bars */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-[#1a1f2b] p-3 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 font-bold block">CARBS</span>
                <span className="text-sm font-black text-white">{totalCarbsConsumed} / {carbsTarget}g</span>
              </div>
              <div className="bg-[#1a1f2b] p-3 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 font-bold block">PROTEIN</span>
                <span className="text-sm font-black text-[#38bdf8]">{totalProteinConsumed} / {proteinTarget}g</span>
              </div>
              <div className="bg-[#1a1f2b] p-3 rounded-2xl border border-white/5">
                <span className="text-[10px] text-white/40 font-bold block">FAT</span>
                <span className="text-sm font-black text-amber-400">{totalFatConsumed} / {fatTarget}g</span>
              </div>
            </div>
          </div>

          {/* Meal Categories Log */}
          <div className="space-y-3">
            {[
              { type: "BREAKFAST", title: "Breakfast", rec: "Recommended 420-520 kcal" },
              { type: "LUNCH", title: "Lunch", rec: "Recommended 600-750 kcal" },
              { type: "DINNER", title: "Dinner", rec: "Recommended 500-650 kcal" },
              { type: "SNACK", title: "Snack", rec: "Recommended 150-250 kcal" },
            ].map((meal) => {
              const items = loggedItems.filter((i) => i.mealType === meal.type);
              const mealCals = items.reduce((a, b) => a + b.calories, 0);

              return (
                <div key={meal.type} className="bg-[#13161c] border border-white/10 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-black text-sm text-white">{meal.title}</h3>
                      <p className="text-[10px] text-white/40">{meal.rec}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-400">{mealCals} kcal</span>
                      <button
                        onClick={() => setShowLogger(true)}
                        className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="space-y-1.5 border-t border-white/5 pt-2">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-white/80 py-1">
                          <span>{item.name} ({item.quantity} {item.unit})</span>
                          <span className="font-bold text-white/50">{item.calories} kcal</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Primary CTA: Log Food */}
          <button
            onClick={() => setShowLogger(true)}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-2xl text-sm tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
            LOG FOOD ITEM
          </button>
        </div>
      )}

      {/* ── 2. KITCHEN TAB (Kitchen Inspiration Engine - Pantry AI Generator) ── */}
      {activeTab === "kitchen" && (
        <KitchenRecipeGenerator
          onLogMeal={handleAddSingleFood}
          remainingCalories={caloriesRemaining}
          remainingProtein={proteinRemaining}
        />
      )}

      {/* ── 3. RECIPES TAB (Curated Recipes & YouTube Video Tutorials Hub) ── */}
      {activeTab === "recipes" && (
        <RecipeHubCatalog onLogMeal={handleAddSingleFood} />
      )}

      {/* ── 4. SHOPPING LIST TAB ── */}
      {activeTab === "shopping" && (
        <ShoppingListManager />
      )}

      {/* ── 4. LIFESCORE TAB ── */}
      {activeTab === "lifescore" && (
        <LifeScoreWellnessGauge />
      )}

      {/* ── 5. AI COACH TAB ── */}
      {activeTab === "coach" && (
        <AICoachChat coachType="nutrition" />
      )}

    </div>
  );
}