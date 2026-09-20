import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { MobileOfflineSyncEngine } from "../sync/offline-sync";

const TOTAL_STEPS = 7;

export function FitnessOnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [ageGroup, setAgeGroup] = useState("24-29");
  const [gender, setGender] = useState("Male");
  const [goal, setGoal] = useState("muscle_gain");
  const [level, setLevel] = useState("intermediate");
  const [location, setLocation] = useState("mixed");
  const [equipment, setEquipment] = useState<string[]>(["Bodyweight only", "Dumbbells"]);
  const [days, setDays] = useState(4);
  const [minutes, setMinutes] = useState(45);

  const toggleEquipment = (eq: string) => {
    setEquipment((prev) =>
      prev.includes(eq) ? prev.filter((i) => i !== eq) : [...prev, eq]
    );
  };

  const handleFinish = async () => {
    const goalMap: Record<string, string> = {
      muscle_gain: "muscle_gain",
      fat_loss: "weight_loss",
      general_health: "cardiovascular",
      mobility: "mobility",
    };

    // Queue sync event to server
    await MobileOfflineSyncEngine.queueAction("UPDATE_FITNESS_PROFILE", {
      primaryGoal: goalMap[goal] || "muscle_gain",
      fitnessLevel: level,
      location,
      equipment,
      availableDays: days,
      availableMinutes: minutes,
      updatedAt: new Date().toISOString(),
    });

    onComplete();
  };

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <View style={styles.header}>
        {step > 1 ? (
          <TouchableOpacity onPress={() => setStep(step - 1)}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.brand}>LIFEIFY</Text>
        )}
        <Text style={styles.stepCount}>Step {step} of {TOTAL_STEPS}</Text>
      </View>

      {/* Segmented Progress Bar */}
      <View style={styles.progressContainer}>
        {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.progressSegment,
              idx + 1 === step && styles.progressSegmentActive,
              idx + 1 < step && styles.progressSegmentDone,
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Step 1: Age */}
        {step === 1 && (
          <View>
            <Text style={styles.title}>How old are you?</Text>
            <Text style={styles.subtitle}>We'll build a custom workout plan tailored to your needs.</Text>
            {["18-23", "24-29", "30s", "40s", "50+"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.cardBtn, ageGroup === item && styles.cardBtnActive]}
                onPress={() => { setAgeGroup(item); setStep(2); }}
              >
                <Text style={styles.cardBtnText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 2: Gender */}
        {step === 2 && (
          <View>
            <Text style={styles.title}>What's your gender?</Text>
            <Text style={styles.subtitle}>Biological and societal factors influence training needs.</Text>
            {["Male", "Female", "Non-binary", "Prefer not to say"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.cardBtn, gender === item && styles.cardBtnActive]}
                onPress={() => { setGender(item); setStep(3); }}
              >
                <Text style={styles.cardBtnText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 3: Goal */}
        {step === 3 && (
          <View>
            <Text style={styles.title}>What's your primary goal?</Text>
            <Text style={styles.subtitle}>Your program will be dynamically structured around this.</Text>
            {[
              { id: "muscle_gain", emoji: "🚀", title: "Build Muscle & Strength" },
              { id: "fat_loss", emoji: "🔥", title: "Drop Body Fat & Tone" },
              { id: "general_health", emoji: "⚡", title: "Daily Energy & Vitality" },
              { id: "mobility", emoji: "🥷", title: "Agile Ninja Mobility & Posture" },
            ].map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.cardBtn, goal === item.id && styles.cardBtnActive]}
                onPress={() => { setGoal(item.id); setStep(4); }}
              >
                <Text style={styles.cardBtnText}>{item.emoji} {item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 4: Level */}
        {step === 4 && (
          <View>
            <Text style={styles.title}>What's your fitness level?</Text>
            <Text style={styles.subtitle}>Calibrates progressive overload thresholds.</Text>
            {[
              { id: "beginner", title: "Beginner (0-6 months)" },
              { id: "intermediate", title: "Intermediate (6-24 months)" },
              { id: "advanced", title: "Advanced (2+ years)" },
            ].map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.cardBtn, level === item.id && styles.cardBtnActive]}
                onPress={() => { setLevel(item.id); setStep(5); }}
              >
                <Text style={styles.cardBtnText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 5: Location */}
        {step === 5 && (
          <View>
            <Text style={styles.title}>Where will you workout?</Text>
            <Text style={styles.subtitle}>We'll adjust exercise selection to your space.</Text>
            {[
              { id: "home", emoji: "🏠", title: "Home Fitness" },
              { id: "gym", emoji: "🏋️", title: "Commercial Gym" },
              { id: "mixed", emoji: "🔄", title: "Hybrid Everywhere" },
            ].map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.cardBtn, location === item.id && styles.cardBtnActive]}
                onPress={() => { setLocation(item.id); setStep(6); }}
              >
                <Text style={styles.cardBtnText}>{item.emoji} {item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 6: Equipment */}
        {step === 6 && (
          <View>
            <Text style={styles.title}>Available Equipment</Text>
            <Text style={styles.subtitle}>Select all that apply to unlock matching workouts.</Text>
            {[
              "Bodyweight only",
              "Dumbbells",
              "Resistance bands",
              "Pull-up bar",
              "Kettlebell",
              "Barbell & Plates",
              "Full Gym Machines",
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.cardBtn, equipment.includes(item) && styles.cardBtnActive]}
                onPress={() => toggleEquipment(item)}
              >
                <Text style={styles.cardBtnText}>{equipment.includes(item) ? "✓ " : ""}{item}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.actionBtn} onPress={() => setStep(7)}>
              <Text style={styles.actionBtnText}>Continue ({equipment.length} selected) →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 7: Schedule */}
        {step === 7 && (
          <View>
            <Text style={styles.title}>Your Schedule</Text>
            <Text style={styles.subtitle}>How often and how long can you train?</Text>
            <Text style={styles.sectionLabel}>Days per week: {days} days</Text>
            <View style={styles.chipRow}>
              {[3, 4, 5, 6].map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, days === d && styles.chipActive]}
                  onPress={() => setDays(d)}
                >
                  <Text style={[styles.chipText, days === d && styles.chipTextActive]}>{d} Days</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>Minutes per session: {minutes} mins</Text>
            <View style={styles.chipRow}>
              {[30, 45, 60, 75].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, minutes === m && styles.chipActive]}
                  onPress={() => setMinutes(m)}
                >
                  <Text style={[styles.chipText, minutes === m && styles.chipTextActive]}>{m}m</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={[styles.actionBtn, { marginTop: 30 }]} onPress={handleFinish}>
              <Text style={styles.actionBtnText}>🔥 Generate Master AI Workout Plan</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#13161c", padding: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 12 },
  brand: { fontSize: 13, fontWeight: "900", color: "#ff4d6d", letterSpacing: 2 },
  backBtn: { fontSize: 13, fontWeight: "700", color: "rgba(255,255,255,0.7)" },
  stepCount: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: "600" },
  progressContainer: { flexDirection: "row", gap: 6, marginBottom: 24 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)" },
  progressSegmentActive: { backgroundColor: "#ff4d6d" },
  progressSegmentDone: { backgroundColor: "rgba(255,255,255,0.4)" },
  content: { paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 20, lineHeight: 18 },
  cardBtn: { backgroundColor: "#191d26", borderRadius: 16, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.05)" },
  cardBtnActive: { backgroundColor: "#1f2430", borderColor: "#ff4d6d" },
  cardBtnText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  actionBtn: { backgroundColor: "#ff4d6d", borderRadius: 16, padding: 18, alignItems: "center", marginTop: 10 },
  actionBtnText: { fontSize: 15, fontWeight: "900", color: "#FFFFFF" },
  sectionLabel: { fontSize: 13, fontWeight: "800", color: "rgba(255,255,255,0.8)", marginBottom: 10 },
  chipRow: { flexDirection: "row", gap: 8 },
  chip: { flex: 1, backgroundColor: "#191d26", borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.05)" },
  chipActive: { backgroundColor: "#1f2430", borderColor: "#ff4d6d" },
  chipText: { fontSize: 13, fontWeight: "700", color: "rgba(255,255,255,0.7)" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "900" },
});
