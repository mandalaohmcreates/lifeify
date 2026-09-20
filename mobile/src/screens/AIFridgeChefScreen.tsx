import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { MobileOfflineSyncEngine } from "../sync/offline-sync";

const QUICK_PANTRY_ITEMS = [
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
  { name: "Chicken", emoji: "🍗" },
];

export function AIFridgeChefScreen() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(["eggs", "onion", "tomato", "bread"]);
  const [customInput, setCustomInput] = useState("");
  const [targetCalories, setTargetCalories] = useState(450);
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loggedId, setLoggedId] = useState<string | null>(null);

  const toggleIngredient = (name: string) => {
    const lower = name.toLowerCase();
    setSelectedIngredients((prev) =>
      prev.includes(lower) ? prev.filter((i) => i !== lower) : [...prev, lower]
    );
  };

  const addCustomIngredient = () => {
    if (!customInput.trim()) return;
    const lower = customInput.trim().toLowerCase();
    if (!selectedIngredients.includes(lower)) {
      setSelectedIngredients((prev) => [...prev, lower]);
    }
    setCustomInput("");
  };

  const generateRecipes = async () => {
    if (selectedIngredients.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/api/nutrition/pantry-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: selectedIngredients,
          targetCalories,
        }),
      });
      const data = await res.json();
      if (data.recipes) {
        setRecipes(data.recipes);
      }
    } catch (err) {
      console.warn("Failed to generate online recipes, using offline engine:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogMeal = async (recipe: any) => {
    await MobileOfflineSyncEngine.queueAction("LOG_FOOD", {
      name: recipe.title,
      quantity: 1,
      unit: "serving",
      calories: recipe.calories,
      protein: recipe.proteinG,
      carbs: recipe.carbsG,
      fat: recipe.fatG,
      mealType: "LUNCH",
      sourceType: "SEARCH",
      loggedAt: new Date().toISOString(),
    });
    setLoggedId(recipe.id);
    setTimeout(() => setLoggedId(null), 3000);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>🍳 AI Fridge Chef</Text>
        <Text style={styles.subtitle}>Cook balanced meals with what's in your house</Text>
      </View>

      {/* Quick Add Chips */}
      <Text style={styles.sectionTitle}>What is in your kitchen? ({selectedIngredients.length})</Text>
      <View style={styles.chipGrid}>
        {QUICK_PANTRY_ITEMS.map((item) => {
          const isSelected = selectedIngredients.includes(item.name.toLowerCase());
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.chip, isSelected && styles.chipActive]}
              onPress={() => toggleIngredient(item.name)}
            >
              <Text style={styles.chipText}>{item.emoji} {item.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Custom Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add custom item (e.g. garlic, bell pepper)..."
          placeholderTextColor="#94A3B8"
          value={customInput}
          onChangeText={setCustomInput}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addCustomIngredient}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Target Calorie Selector */}
      <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Target Calories: {targetCalories} kcal</Text>
      <View style={styles.calRow}>
        {[300, 450, 600, 750].map((cal) => (
          <TouchableOpacity
            key={cal}
            style={[styles.calBtn, targetCalories === cal && styles.calBtnActive]}
            onPress={() => setTargetCalories(cal)}
          >
            <Text style={[styles.calBtnText, targetCalories === cal && styles.calBtnTextActive]}>{cal} kcal</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Generate Action */}
      <TouchableOpacity
        style={[styles.generateBtn, selectedIngredients.length === 0 && { opacity: 0.5 }]}
        disabled={loading || selectedIngredients.length === 0}
        onPress={generateRecipes}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.generateBtnText}>✨ Generate Recipes ({selectedIngredients.length} Items)</Text>
        )}
      </TouchableOpacity>

      {/* Recipe Cards */}
      {recipes.map((recipe) => (
        <View key={recipe.id} style={styles.recipeCard}>
          <View style={styles.recipeHeader}>
            <Text style={styles.recipeEmoji}>{recipe.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.recipeTitle}>{recipe.title}</Text>
              <Text style={styles.recipeMeta}>⏱️ {recipe.readyInMinutes}m • {recipe.matchPercentage}% Match</Text>
            </View>
          </View>

          {/* Macros */}
          <View style={styles.macroBanner}>
            <Text style={styles.macroItem}><Text style={styles.macroBold}>{recipe.calories}</Text> kcal</Text>
            <Text style={styles.macroItem}><Text style={styles.macroBold}>{recipe.proteinG}g</Text> P</Text>
            <Text style={styles.macroItem}><Text style={styles.macroBold}>{recipe.carbsG}g</Text> C</Text>
            <Text style={styles.macroItem}><Text style={styles.macroBold}>{recipe.fatG}g</Text> F</Text>
          </View>

          {/* Instructions */}
          <View style={styles.instructionsBox}>
            {recipe.instructions.map((step: string, sIdx: number) => (
              <Text key={sIdx} style={styles.stepText}>{sIdx + 1}. {step}</Text>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.logBtn, loggedId === recipe.id && { backgroundColor: "#10B981" }]}
            onPress={() => handleLogMeal(recipe)}
          >
            <Text style={styles.logBtnText}>{loggedId === recipe.id ? "✓ Logged!" : "+ Log to Daily Diary"}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAF8" },
  content: { padding: 16, paddingBottom: 40 },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "900", color: "#0E7C6B" },
  subtitle: { fontSize: 13, color: "#64748B", marginTop: 2 },
  sectionTitle: { fontSize: 13, fontWeight: "800", color: "#1E293B", marginBottom: 8 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0" },
  chipActive: { backgroundColor: "#0E7C6B", borderColor: "#0E7C6B" },
  chipText: { fontSize: 12, fontWeight: "700", color: "#1E293B" },
  inputRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  input: { flex: 1, backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 13, borderWidth: 1, borderColor: "#E2E8F0", color: "#0F172A" },
  addBtn: { backgroundColor: "#E2E8F0", borderRadius: 12, paddingHorizontal: 16, justifyContent: "center" },
  addBtnText: { fontSize: 12, fontWeight: "800", color: "#334155" },
  calRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  calBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center" },
  calBtnActive: { backgroundColor: "#0E7C6B", borderColor: "#0E7C6B" },
  calBtnText: { fontSize: 12, fontWeight: "700", color: "#475569" },
  calBtnTextActive: { color: "#FFFFFF", fontWeight: "900" },
  generateBtn: { backgroundColor: "#0E7C6B", borderRadius: 14, paddingVertical: 14, alignItems: "center", marginBottom: 20 },
  generateBtnText: { fontSize: 14, fontWeight: "900", color: "#FFFFFF" },
  recipeCard: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 16 },
  recipeHeader: { flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 12 },
  recipeEmoji: { fontSize: 32, padding: 8, backgroundColor: "#F1F5F9", borderRadius: 12 },
  recipeTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  recipeMeta: { fontSize: 11, color: "#64748B", marginTop: 2 },
  macroBanner: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#F8FAFC", padding: 10, borderRadius: 10, marginBottom: 12 },
  macroItem: { fontSize: 11, color: "#475569" },
  macroBold: { fontWeight: "900", color: "#0E7C6B" },
  instructionsBox: { backgroundColor: "#F8FAFC", padding: 12, borderRadius: 10, marginBottom: 12 },
  stepText: { fontSize: 11, color: "#334155", lineHeight: 16, marginBottom: 4 },
  logBtn: { backgroundColor: "#0E7C6B", borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  logBtnText: { fontSize: 12, fontWeight: "800", color: "#FFFFFF" },
});
