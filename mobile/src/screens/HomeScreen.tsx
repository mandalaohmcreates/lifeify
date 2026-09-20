import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { LifeifyMobileClient } from "../api/client";
import { MobileOfflineSyncEngine } from "../sync/offline-sync";

export function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [healthState, setHealthState] = useState<any>(null);

  const loadData = async () => {
    try {
      // Sync local queue first
      await MobileOfflineSyncEngine.processSync("ANDROID");
      const data = await LifeifyMobileClient.fetchTodayLoop();
      setHealthState(data.insight);
    } catch (err) {
      console.warn("Using cached offline health loop data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>LIFEIFY</Text>
        <Text style={styles.subtitle}>Personal Health Operating System</Text>
      </View>

      {/* Hero Health Loop Card */}
      <View style={styles.card}>
        <Text style={styles.cardBadge}>⚡ 3-SYSTEM SYNCED</Text>
        <Text style={styles.headline}>{healthState?.headline || "Health Loop in Harmony 🌿"}</Text>
        <Text style={styles.summary}>{healthState?.summary || "Connecting your training load, nutrition targets, and recovery."}</Text>
      </View>

      {/* Quick Action Grid */}
      <View style={styles.actionGrid}>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionEmoji}>🏋️</Text>
          <Text style={styles.actionLabel}>Start Workout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionEmoji}>🥗</Text>
          <Text style={styles.actionLabel}>Log Food</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionEmoji}>💧</Text>
          <Text style={styles.actionLabel}>Log Water</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionEmoji}>🤖</Text>
          <Text style={styles.actionLabel}>AI Coach</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAF8", padding: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "900", color: "#0E7C6B", letterSpacing: -0.5 },
  subtitle: { fontSize: 12, color: "#64748B", marginTop: 2 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 16 },
  cardBadge: { fontSize: 10, fontWeight: "800", color: "#0E7C6B", marginBottom: 8 },
  headline: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginBottom: 6 },
  summary: { fontSize: 13, color: "#475569", lineHeight: 18 },
  actionGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  actionBtn: { width: "48%", backgroundColor: "#FFFFFF", borderRadius: 20, padding: 16, alignItems: "center", borderWidth: 1, borderColor: "#E2E8F0" },
  actionEmoji: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 12, fontWeight: "700", color: "#0F172A" },
});
