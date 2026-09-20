"use client";

import React, { useState } from "react";
import { INDIAN_FOOD_DATABASE, IndianFoodItem, NutritionEngine } from "@/lib/core-engine/nutrition/nutrition-engine";

export interface LoggedFoodItem {
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
  sourceType: "SEARCH" | "PHOTO" | "VOICE" | "BARCODE";
}

export function FoodLoggerModal({
  onLogFood,
  onClose,
}: {
  onLogFood: (items: LoggedFoodItem[]) => void;
  onClose: () => void;
}) {
  const [activeMode, setActiveMode] = useState<"SEARCH" | "PHOTO" | "VOICE" | "BARCODE">("SEARCH");
  const [mealType, setMealType] = useState<"BREAKFAST" | "LUNCH" | "DINNER" | "SNACK">("LUNCH");

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<IndianFoodItem | null>(null);
  const [quantity, setQuantity] = useState(1);

  // Voice / Natural Language State
  const [voiceText, setVoiceText] = useState("2 rotis + 1 katori dal + curd");
  const [parsedVoiceItems, setParsedVoiceItems] = useState<any[]>([]);

  // Photo State (Simulated AI Vision Recognition)
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [detectedPhotoItems, setDetectedPhotoItems] = useState<any[] | null>(null);

  const filteredFoods = INDIAN_FOOD_DATABASE.filter(
    (f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.regionalAliases.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSearchLog = () => {
    if (!selectedFood) return;
    const item: LoggedFoodItem = {
      name: selectedFood.name,
      quantity,
      unit: selectedFood.standardServingUnit,
      calories: Math.round(selectedFood.caloriesPerUnit * quantity),
      protein: Number((selectedFood.proteinGPerUnit * quantity).toFixed(1)),
      carbs: Number((selectedFood.carbsGPerUnit * quantity).toFixed(1)),
      fat: Number((selectedFood.fatGPerUnit * quantity).toFixed(1)),
      mealType,
      sourceType: "SEARCH",
    };
    onLogFood([item]);
    onClose();
  };

  const handleVoiceParse = () => {
    const result = NutritionEngine.parseNaturalIndianFoodString(voiceText);
    setParsedVoiceItems(result.items);
  };

  const handleVoiceLog = () => {
    if (parsedVoiceItems.length === 0) return;
    const items: LoggedFoodItem[] = parsedVoiceItems.map((p) => ({
      name: p.name,
      quantity: p.quantity,
      unit: p.unit,
      calories: p.calories,
      protein: p.proteinG,
      carbs: Math.round(p.calories * 0.5 / 4),
      fat: Math.round(p.calories * 0.25 / 9),
      mealType,
      sourceType: "VOICE",
    }));
    onLogFood(items);
    onClose();
  };

  const handleSimulatePhotoSnap = () => {
    setIsAnalyzingPhoto(true);
    setTimeout(() => {
      setDetectedPhotoItems([
        { name: "Paneer Bhurji / Curry", quantity: 1, unit: "katori", calories: 240, protein: 14.5 },
        { name: "Roti / Chapati / Phulka", quantity: 2, unit: "roti", calories: 208, protein: 6.2 },
        { name: "Plain Curd / Dahi", quantity: 1, unit: "katori", calories: 98, protein: 6.2 },
      ]);
      setIsAnalyzingPhoto(false);
    }, 1200);
  };

  const handlePhotoLog = () => {
    if (!detectedPhotoItems) return;
    const items: LoggedFoodItem[] = detectedPhotoItems.map((p) => ({
      name: p.name,
      quantity: p.quantity,
      unit: p.unit,
      calories: p.calories,
      protein: p.protein,
      carbs: 25,
      fat: 12,
      mealType,
      sourceType: "PHOTO",
    }));
    onLogFood(items);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg rounded-3xl bg-surface border border-line p-6 shadow-2xl space-y-5 text-ink">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
              Multi-Modal Nutrition Logger
            </span>
            <h2 className="text-xl font-black text-ink">Log Food & Fuel 🥗</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-ink-muted hover:bg-surface-subtle"
          >
            ✕
          </button>
        </div>

        {/* Meal Type Pill Selector */}
        <div className="flex rounded-xl bg-surface-subtle p-1 border border-line">
          {(["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMealType(m)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
                mealType === m
                  ? "bg-surface text-primary shadow-xs border border-line/60"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {m.charAt(0) + m.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* 4 Mode Tabs */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: "SEARCH", label: "Search", emoji: "🔍" },
            { id: "PHOTO", label: "AI Photo", emoji: "📸" },
            { id: "VOICE", label: "AI Voice", emoji: "🎙️" },
            { id: "BARCODE", label: "Barcode", emoji: "🏷️" },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id as any)}
              className={`py-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                activeMode === mode.id
                  ? "border-primary bg-primary-soft text-primary-dark shadow-xs"
                  : "border-line bg-surface-subtle text-ink-muted hover:text-ink"
              }`}
            >
              <span className="text-base">{mode.emoji}</span>
              <span>{mode.label}</span>
            </button>
          ))}
        </div>

        {/* MODE 1: SEARCH */}
        {activeMode === "SEARCH" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Search Indian & global foods (e.g. roti, paneer, dal, eggs)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-xs text-ink focus:border-primary focus:outline-hidden"
            />

            <div className="max-h-48 overflow-y-auto divide-y divide-line/60 rounded-xl border border-line bg-surface-subtle/40">
              {filteredFoods.slice(0, 8).map((food, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedFood(food)}
                  className={`w-full p-2.5 flex items-center justify-between text-left text-xs transition-colors ${
                    selectedFood?.name === food.name
                      ? "bg-primary-soft text-primary-dark font-bold"
                      : "hover:bg-surface-subtle text-ink"
                  }`}
                >
                  <div>
                    <p className="font-extrabold">{food.name}</p>
                    <p className="text-[10px] text-ink-muted">
                      {food.caloriesPerUnit} kcal • {food.proteinGPerUnit}g protein / {food.standardServingUnit}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-primary">Select</span>
                </button>
              ))}
            </div>

            {selectedFood && (
              <div className="rounded-2xl border border-primary/30 bg-primary-soft/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-xs text-ink">{selectedFood.name}</p>
                  <span className="text-xs font-black text-primary">
                    {Math.round(selectedFood.caloriesPerUnit * quantity)} kcal • {(selectedFood.proteinGPerUnit * quantity).toFixed(1)}g Protein
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-ink-muted">
                    Portion ({selectedFood.standardServingUnit}s):
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-7 w-7 rounded-lg bg-surface border border-line font-bold text-ink"
                    >
                      -
                    </button>
                    <span className="font-black text-sm text-ink">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="h-7 w-7 rounded-lg bg-surface border border-line font-bold text-ink"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleSearchLog}
              disabled={!selectedFood}
              className="w-full lif-btn-primary py-3 text-xs font-bold shadow-md disabled:opacity-50"
            >
              Log to Daily Nutrition 🥗
            </button>
          </div>
        )}

        {/* MODE 2: AI PHOTO RECOGNITION */}
        {activeMode === "PHOTO" && (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border-2 border-dashed border-line p-6 bg-surface-subtle/50 space-y-3">
              <span className="text-4xl">📸</span>
              <div>
                <p className="text-xs font-extrabold text-ink">AI Meal Vision Scanner</p>
                <p className="text-[11px] text-ink-muted">
                  Snap your plate to estimate portion sizes, calories, and macros instantly.
                </p>
              </div>
              <button
                onClick={handleSimulatePhotoSnap}
                disabled={isAnalyzingPhoto}
                className="lif-btn-primary px-4 py-2 text-xs font-bold shadow-sm"
              >
                {isAnalyzingPhoto ? "Scanning Plate with Gemini AI..." : "📸 Take Photo / Upload Plate"}
              </button>
            </div>

            {detectedPhotoItems && (
              <div className="space-y-3 text-left animate-fadeIn">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Detected Food Items (Confirm & Edit)
                </p>
                <div className="divide-y divide-line/60 rounded-xl border border-line bg-surface p-2 space-y-1">
                  {detectedPhotoItems.map((item, idx) => (
                    <div key={idx} className="p-2 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-ink">{item.name}</p>
                        <p className="text-[10px] text-ink-muted">{item.quantity} {item.unit}</p>
                      </div>
                      <span className="font-bold text-primary">{item.calories} kcal • {item.protein}g protein</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handlePhotoLog}
                  className="w-full lif-btn-primary py-3 text-xs font-bold shadow-md"
                >
                  Confirm & Log Plate (546 kcal) 🚀
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: AI VOICE */}
        {activeMode === "VOICE" && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-ink-muted block mb-1">
                Speak or type naturally (e.g. &quot;Had 2 rotis, dal tadka and curd&quot;)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voiceText}
                  onChange={(e) => setVoiceText(e.target.value)}
                  className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs text-ink focus:border-primary focus:outline-hidden"
                />
                <button
                  onClick={handleVoiceParse}
                  className="lif-btn-secondary px-3 py-2 text-xs font-bold"
                >
                  ⚡ Parse
                </button>
              </div>
            </div>

            {parsedVoiceItems.length > 0 && (
              <div className="space-y-3 animate-fadeIn">
                <div className="divide-y divide-line/60 rounded-xl border border-line bg-surface p-2 space-y-1 text-xs">
                  {parsedVoiceItems.map((item, idx) => (
                    <div key={idx} className="p-2 flex items-center justify-between">
                      <span className="font-bold text-ink">{item.quantity} {item.unit} {item.name}</span>
                      <span className="font-semibold text-primary">{item.calories} kcal • {item.proteinG}g P</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleVoiceLog}
                  className="w-full lif-btn-primary py-3 text-xs font-bold shadow-md"
                >
                  Confirm & Log Voice Meal 🎙️
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 4: BARCODE */}
        {activeMode === "BARCODE" && (
          <div className="rounded-2xl border border-line p-6 text-center space-y-3 bg-surface-subtle/50">
            <span className="text-3xl">🏷️</span>
            <p className="text-xs font-bold text-ink">Barcode Packaged Food Scanner</p>
            <p className="text-[11px] text-ink-muted">
              Point camera at product barcode for verified USDA & FSSAI nutrition data.
            </p>
            <button
              onClick={() => {
                setSelectedFood(INDIAN_FOOD_DATABASE[17]); // Whey protein
                setActiveMode("SEARCH");
              }}
              className="lif-btn-secondary px-4 py-2 text-xs font-bold"
            >
              Simulate Barcode Scan (Whey Protein) 📦
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
