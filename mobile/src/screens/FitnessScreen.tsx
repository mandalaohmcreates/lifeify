import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Dimensions } from "react-native";
import { WebView } from "react-native-webview";
import { FitnessOnboardingScreen } from "./FitnessOnboardingScreen";

const { width } = Dimensions.get('window');

export function FitnessScreen() {
  const [hasPlan, setHasPlan] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  if (!hasPlan) {
    return <FitnessOnboardingScreen onComplete={() => setHasPlan(true)} />;
  }

  if (isPlaying) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => setIsPlaying(false)}>
            <Text style={styles.closeBtn}>✕ Close</Text>
          </TouchableOpacity>
        </View>
        <WebView 
          source={{ uri: 'http://localhost:3001/fitness-player' }}
          style={{ flex: 1 }}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          onMessage={(event) => {
            if (event.nativeEvent.data === 'CLOSE_PLAYER') {
              setIsPlaying(false);
            }
          }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Header */}
        <Text style={styles.brand}>LIFEIFY</Text>

        {/* Coach Insight */}
        <View style={styles.coachCard}>
          <Text style={styles.coachTitle}>⚡ Coach AI</Text>
          <Text style={styles.coachText}>Your readiness score is 92% today! You are fully recovered from Tuesday's session.</Text>
        </View>

        {/* Hero: Today's Mission */}
        <View style={styles.heroCard}>
          <Text style={styles.missionTag}>TODAY'S MISSION</Text>
          <Text style={styles.heroTitle}>Full Body Power</Text>
          <Text style={styles.heroSub}>6 Exercises • 45 Min • 420 kcal</Text>
          
          <TouchableOpacity 
            style={styles.startBtn}
            onPress={() => setIsPlaying(true)}
          >
            <Text style={styles.startBtnText}>START WORKOUT</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>92%</Text>
            <Text style={styles.statLabel}>Readiness</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>3/4</Text>
            <Text style={styles.statLabel}>Weekly Goal</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Streak Days</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>48h</Text>
            <Text style={styles.statLabel}>Last Session</Text>
          </View>
        </View>

        {/* Timeline (Simplified) */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>7-Day Plan</Text>
          <View style={styles.timelineRow}>
            {['M','T','W','T','F','S','S'].map((day, idx) => (
              <View key={idx} style={[styles.timelineNode, idx === 3 && styles.timelineNodeActive]}>
                <Text style={[styles.timelineNodeText, idx === 3 && styles.timelineNodeTextActive]}>{day}</Text>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0d14',
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  headerBar: {
    height: 60,
    backgroundColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  closeBtn: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  brand: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 20,
  },
  coachCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  coachTitle: {
    color: '#34d399',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  coachText: {
    color: 'rgba(16, 185, 129, 0.8)',
    fontSize: 14,
    lineHeight: 20,
  },
  heroCard: {
    backgroundColor: '#13161c',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  missionTag: {
    color: '#34d399',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 12,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    marginBottom: 24,
  },
  startBtn: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  startBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statBox: {
    width: (width - 48) / 2,
    backgroundColor: '#13161c',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  timelineCard: {
    backgroundColor: '#13161c',
    borderRadius: 20,
    padding: 20,
  },
  timelineTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineNode: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1c202a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineNodeActive: {
    backgroundColor: '#fff',
  },
  timelineNodeText: {
    color: 'rgba(255,255,255,0.4)',
    fontWeight: 'bold',
    fontSize: 12,
  },
  timelineNodeTextActive: {
    color: '#000',
  }
});
