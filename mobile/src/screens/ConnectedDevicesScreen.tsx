import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from "react-native";
import { LifeifyMobileClient } from "../api/client";
import { MobileOfflineSyncEngine } from "../sync/offline-sync";

export function ConnectedDevicesScreen() {
  const [devices, setDevices] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);

  const fetchDevices = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/devices");
      const data = await res.json();
      setDevices(data.devices || []);
    } catch (err) {
      console.warn("Failed to fetch devices:", err);
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const result = await MobileOfflineSyncEngine.processSync("ANDROID");
      Alert.alert("Sync Completed", `Successfully synced ${result.syncedCount} offline items.`);
      fetchDevices();
    } catch {
      Alert.alert("Sync Error", "Could not reach Lifeify sync server.");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Connected Devices</Text>
        <Text style={styles.subtitle}>Unified Lifeify sync across Web, Android, and iOS</Text>
      </View>

      <TouchableOpacity
        style={[styles.syncBtn, syncing && { opacity: 0.7 }]}
        onPress={handleManualSync}
        disabled={syncing}
      >
        <Text style={styles.syncBtnText}>{syncing ? "⚡ Synchronizing..." : "⚡ Sync All Changes Now"}</Text>
      </TouchableOpacity>

      <FlatList
        data={devices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.deviceCard}>
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceEmoji}>
                {item.platform === "IOS" ? "📱" : item.platform === "ANDROID" ? "🤖" : "💻"}
              </Text>
              <View>
                <Text style={styles.deviceName}>{item.deviceName}</Text>
                <Text style={styles.deviceMeta}>{item.platform} • Last active {new Date(item.lastActiveAt).toLocaleTimeString()}</Text>
              </View>
            </View>
            <Text style={styles.statusBadge}>Connected</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAF8", padding: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  subtitle: { fontSize: 12, color: "#64748B", marginTop: 2 },
  syncBtn: { backgroundColor: "#0E7C6B", padding: 14, borderRadius: 16, alignItems: "center", marginBottom: 16 },
  syncBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  deviceCard: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 16, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#E2E8F0" },
  deviceInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  deviceEmoji: { fontSize: 24 },
  deviceName: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  deviceMeta: { fontSize: 11, color: "#64748B", marginTop: 2 },
  statusBadge: { fontSize: 10, fontWeight: "800", color: "#0E7C6B", backgroundColor: "#E6F4F1", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
});
