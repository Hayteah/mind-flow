// MoodScreen.js
// This screen lets users:
// - Select their current mood with emojis
// - Add an optional note about how they feel
// - See their mood history for the week

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { COLORS, SIZES } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const MOOD_STORAGE_KEY = "@mindflow_moods";

// Define our mood options
const MOODS = [
  { id: "great", emoji: "😄", label: "Great", color: COLORS.moodGreat },
  { id: "good", emoji: "😊", label: "Good", color: COLORS.moodGood },
  { id: "okay", emoji: "😐", label: "Okay", color: COLORS.moodOkay },
  { id: "bad", emoji: "😔", label: "Bad", color: COLORS.moodBad },
  {
    id: "terrible",
    emoji: "😢",
    label: "Terrible",
    color: COLORS.moodTerrible,
  },
];

export default function MoodScreen() {
  // ============================================
  // STATE
  // ============================================

  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [todayLogged, setTodayLogged] = useState(false);

  // ============================================
  // LOAD MOOD HISTORY
  // ============================================

  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
      if (saved) {
        const history = JSON.parse(saved);
        setMoodHistory(history);

        // Check if already logged today
        const today = new Date().toDateString();
        const todayEntry = history.find((entry) => entry.date === today);
        if (todayEntry) {
          setTodayLogged(true);
          setSelectedMood(todayEntry.moodId);
        }
      }
    } catch (error) {
      console.log("Error loading mood history:", error);
    }
  };

  // ============================================
  // SAVE MOOD
  // ============================================

  const saveMood = async () => {
    if (!selectedMood) {
      Alert.alert(
        "Select a Mood",
        "Please tap on an emoji to select how you feel"
      );
      return;
    }

    const today = new Date().toDateString();
    const newEntry = {
      id: Date.now().toString(),
      moodId: selectedMood,
      note: note.trim(),
      date: today,
      timestamp: new Date().toISOString(),
    };

    // Remove any existing entry for today (if updating)
    const filteredHistory = moodHistory.filter((entry) => entry.date !== today);

    // Add new entry at the beginning
    const updatedHistory = [newEntry, ...filteredHistory];

    // Keep only last 30 days
    const trimmedHistory = updatedHistory.slice(0, 30);

    try {
      await AsyncStorage.setItem(
        MOOD_STORAGE_KEY,
        JSON.stringify(trimmedHistory)
      );
      setMoodHistory(trimmedHistory);
      setTodayLogged(true);
      setNote("");

      Alert.alert("Saved! 🎉", "Your mood has been logged");
    } catch (error) {
      console.log("Error saving mood:", error);
      Alert.alert("Error", "Could not save your mood");
    }
  };

  // Get mood data by ID
  const getMoodById = (moodId) => {
    return MOODS.find((m) => m.id === moodId) || MOODS[2]; // Default to 'okay'
  };

  // Get last 7 days of mood data
  const getWeekData = () => {
    const days = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();

      const entry = moodHistory.find((m) => m.date === dateString);

      days.push({
        dayName: dayNames[date.getDay()],
        date: dateString,
        mood: entry ? getMoodById(entry.moodId) : null,
        isToday: i === 0,
      });
    }

    return days;
  };

  const weekData = getWeekData();

  // ============================================
  // RENDER
  // ============================================

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>How are you feeling?</Text>
          <Text style={styles.subtitle}>
            {todayLogged
              ? "You've logged today's mood"
              : "Tap an emoji to log your mood"}
          </Text>
        </View>

        {/* Mood Selector */}
        <View style={styles.moodSelector}>
          {MOODS.map((mood) => (
            <TouchableOpacity
              key={mood.id}
              style={[
                styles.moodButton,
                selectedMood === mood.id && styles.moodButtonSelected,
                selectedMood === mood.id && { borderColor: mood.color },
              ]}
              onPress={() => setSelectedMood(mood.id)}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text
                style={[
                  styles.moodLabel,
                  selectedMood === mood.id && { color: mood.color },
                ]}
              >
                {mood.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Note Input */}
        <View style={styles.noteSection}>
          <Text style={styles.sectionTitle}>Add a note (optional)</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="What's on your mind..."
            placeholderTextColor={COLORS.textMuted}
            value={note}
            onChangeText={setNote}
            multiline={true}
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            !selectedMood && styles.saveButtonDisabled,
          ]}
          onPress={saveMood}
        >
          <Text style={styles.saveButtonText}>
            {todayLogged ? "Update Mood" : "Save Mood"}
          </Text>
        </TouchableOpacity>

        {/* Week Overview */}
        <View style={styles.weekSection}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.weekContainer}>
            {weekData.map((day, index) => (
              <View
                key={index}
                style={[styles.dayColumn, day.isToday && styles.dayColumnToday]}
              >
                <Text style={styles.dayName}>{day.dayName}</Text>
                <View
                  style={[
                    styles.dayMood,
                    day.mood && { backgroundColor: day.mood.color + "30" },
                  ]}
                >
                  <Text style={styles.dayEmoji}>
                    {day.mood ? day.mood.emoji : "–"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Entries */}
        {moodHistory.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Recent Entries</Text>
            {moodHistory.slice(0, 5).map((entry) => {
              const mood = getMoodById(entry.moodId);
              const date = new Date(entry.timestamp);

              return (
                <View key={entry.id} style={styles.historyCard}>
                  <Text style={styles.historyEmoji}>{mood.emoji}</Text>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyDate}>
                      {date.toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </Text>
                    {entry.note ? (
                      <Text style={styles.historyNote}>{entry.note}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // Header
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xl,
    alignItems: "center",
  },
  title: {
    fontSize: SIZES.fontTitle,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Mood Selector
  moodSelector: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.lg,
  },
  moodButton: {
    alignItems: "center",
    padding: SIZES.sm,
    borderRadius: SIZES.radiusMd,
    borderWidth: 2,
    borderColor: "transparent",
  },
  moodButtonSelected: {
    backgroundColor: COLORS.cardBackground,
  },
  moodEmoji: {
    fontSize: 36,
    marginBottom: SIZES.xs,
  },
  moodLabel: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
  },

  // Note Section
  noteSection: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.md,
  },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: SIZES.sm,
  },
  noteInput: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    minHeight: 80,
    textAlignVertical: "top",
  },

  // Save Button
  saveButton: {
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.lg,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusMd,
    paddingVertical: SIZES.md,
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: "600",
  },

  // Week Section
  weekSection: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
  },
  weekContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.sm,
  },
  dayColumn: {
    flex: 1,
    alignItems: "center",
    padding: SIZES.xs,
  },
  dayColumnToday: {
    backgroundColor: COLORS.primary + "20",
    borderRadius: SIZES.radiusSm,
  },
  dayName: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginBottom: SIZES.xs,
  },
  dayMood: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  dayEmoji: {
    fontSize: 20,
  },

  // History Section
  historySection: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
  },
  historyCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  historyEmoji: {
    fontSize: 28,
    marginRight: SIZES.md,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  historyNote: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
