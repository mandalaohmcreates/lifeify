"use client";

import React, { useState } from "react";
import { ShoppingBag, Check, Trash2, Plus, Sparkles, AlertCircle } from "lucide-react";

export interface ShoppingItem {
  id: string;
  name: string;
  category?: string;
  checked: boolean;
  recipeSource?: string;
}

export function ShoppingListManager({
  initialItems = [],
  onUpdateItems,
}: {
  initialItems?: ShoppingItem[];
  onUpdateItems?: (items: ShoppingItem[]) => void;
}) {
  const [items, setItems] = useState<ShoppingItem[]>(
    initialItems.length > 0
      ? initialItems
      : [
          { id: "1", name: "Chicken Breast (500g)", category: "Poultry", checked: false, recipeSource: "High-Protein Chicken Rice Bowl" },
          { id: "2", name: "Biryani Masala Spice", category: "Spices", checked: false, recipeSource: "Chicken Biryani" },
          { id: "3", name: "Fresh Mint & Coriander", category: "Produce", checked: true, recipeSource: "Chicken Biryani" },
          { id: "4", name: "Low-Fat Dahi / Curd", category: "Dairy", checked: false, recipeSource: "High-Protein Chicken Rice Bowl" },
        ]
  );
  const [newItemText, setNewItemText] = useState("");

  const toggleCheck = (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item));
    setItems(updated);
    if (onUpdateItems) onUpdateItems(updated);
  };

  const removeItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    if (onUpdateItems) onUpdateItems(updated);
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}`,
      name: newItemText.trim(),
      category: "General",
      checked: false,
    };
    const updated = [...items, newItem];
    setItems(updated);
    setNewItemText("");
    if (onUpdateItems) onUpdateItems(updated);
  };

  const clearChecked = () => {
    const updated = items.filter((item) => !item.checked);
    setItems(updated);
    if (onUpdateItems) onUpdateItems(updated);
  };

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="bg-[#13161c] border border-white/10 rounded-3xl p-6 space-y-5 text-white">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#38bdf8]/15 border border-[#38bdf8]/30 flex items-center justify-center text-[#38bdf8]">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-black text-lg text-white">Grocery & Missing Ingredients</h3>
            <p className="text-xs text-white/50">{items.length - checkedCount} items remaining to buy</p>
          </div>
        </div>

        {checkedCount > 0 && (
          <button
            onClick={clearChecked}
            className="text-[11px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Purchased
          </button>
        )}
      </div>

      {/* Add Custom Item */}
      <form onSubmit={addItem} className="flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add extra ingredient to shopping list..."
          className="flex-1 bg-[#191d27] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-[#38bdf8] outline-none"
        />
        <button
          type="submit"
          className="bg-[#38bdf8] text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-[#0284c7] transition-colors flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </form>

      {/* Item List */}
      {items.length === 0 ? (
        <div className="text-center py-8 space-y-2">
          <ShoppingBag className="w-8 h-8 text-white/20 mx-auto" />
          <p className="text-xs text-white/50 font-bold">Your shopping list is empty!</p>
          <p className="text-[11px] text-white/30">Missing ingredients from generated AI recipes will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                item.checked
                  ? "bg-white/5 border-white/5 text-white/40 line-through"
                  : "bg-[#191d27] border-white/10 text-white"
              }`}
            >
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleCheck(item.id)}>
                <div
                  className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                    item.checked ? "bg-emerald-500 border-emerald-500 text-slate-950" : "border-white/30"
                  }`}
                >
                  {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div>
                  <p className="text-xs font-bold">{item.name}</p>
                  {item.recipeSource && (
                    <span className="text-[10px] text-[#38bdf8] block">Source: {item.recipeSource}</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => removeItem(item.id)}
                className="text-white/30 hover:text-rose-400 p-1 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
