// MoodScreen.js
// Beautiful mood tracker with notes, trends, and history

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../utils/ThemeContext";
import { SIZES, SHADOWS } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const MOOD_STORAGE_KEY = "@mindflow_moods";

// Impact tags
const IMPACT_TAGS = [
  { id: "work", label: "Work", icon: "briefcase" },
  { id: "family", label: "Family", icon: "people" },
  { id: "sleep", label: "Sleep", icon: "moon" },
  { id: "weather", label: "Weather", icon: "sunny" },
  { id: "health", label: "Health", icon: "fitness" },
  { id: "social", label: "Social", icon: "chatbubbles" },
];

export default function MoodScreen() {
  const { colors, isDarkMode } = useTheme();
  const navigation = useNavigation();

  const MOODS = [
    { id: "terrible", icon: "sad", label: "Terrible", color: "#ef4444" },
    { id: "bad", icon: "sad-outline", label: "Bad", color: "#f97316" },
    {
      id: "okay",
      icon: "remove-circle-outline",
      label: "Okay",
      color: "#eab308",
    },
    { id: "good", icon: "happy", label: "Good", color: colors.primary },
    {
      id: "amazing",
      icon: "happy-outline",
      label: "Amazing",
      color: colors.primary,
    },
  ];

  const [selectedMood, setSelectedMood] = useState("good");
  const [selectedTags, setSelectedTags] = useState([]);
  const [moodNote, setMoodNote] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [todayLogged, setTodayLogged] = useState(false);
  const [viewMode, setViewMode] = useState("week");
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
      if (saved) {
        const history = JSON.parse(saved);
        setMoodHistory(history);

        const today = new Date().toDateString();
        const todayEntry = history.find((entry) => entry.date === today);
        if (todayEntry) {
          setTodayLogged(true);
          setSelectedMood(todayEntry.moodId);
          setSelectedTags(todayEntry.tags || []);
          setMoodNote(todayEntry.note || "");
        }
      }
    } catch (error) {
      console.log("Error loading mood history:", error);
    }
  };

  const saveMood = async () => {
    const today = new Date().toDateString();
    const newEntry = {
      id: Date.now().toString(),
      moodId: selectedMood,
      tags: selectedTags,
      note: moodNote,
      date: today,
      timestamp: new Date().toISOString(),
    };

    const filteredHistory = moodHistory.filter((entry) => entry.date !== today);
    const updatedHistory = [newEntry, ...filteredHistory].slice(0, 90); // Keep 90 days

    try {
      await AsyncStorage.setItem(
        MOOD_STORAGE_KEY,
        JSON.stringify(updatedHistory)
      );
      setMoodHistory(updatedHistory);
      setTodayLogged(true);
      Alert.alert("Saved! 🎉", "Your mood has been logged");
    } catch (error) {
      console.log("Error saving mood:", error);
    }
  };

  const toggleTag = (tagId) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const getMoodById = (moodId) =>
    MOODS.find((m) => m.id === moodId) || MOODS[3];

  // Get week data for chart
  const getWeekData = () => {
    const data = [];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const today = new Date();
    const currentDay = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toDateString();
      const entry = moodHistory.find((m) => m.date === dateStr);
      const moodIndex = entry
        ? MOODS.findIndex((m) => m.id === entry.moodId)
        : -1;

      data.push({
        day: days[i],
        value: moodIndex >= 0 ? (moodIndex + 1) * 20 : 0,
        isToday: date.toDateString() === today.toDateString(),
        mood: entry ? getMoodById(entry.moodId) : null,
        hasEntry: !!entry,
      });
    }
    return data;
  };

  // Get month data for chart
  const getMonthData = () => {
    const data = [];
    const today = new Date();
    const daysInMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    ).getDate();

    // Get last 4 weeks
    for (let week = 0; week < 4; week++) {
      let weekTotal = 0;
      let weekCount = 0;

      for (let day = 0; day < 7; day++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (week * 7 + day));
        const dateStr = date.toDateString();
        const entry = moodHistory.find((m) => m.date === dateStr);

        if (entry) {
          const moodIndex = MOODS.findIndex((m) => m.id === entry.moodId);
          weekTotal += (moodIndex + 1) * 20;
          weekCount++;
        }
      }

      data.unshift({
        label: `W${4 - week}`,
        value: weekCount > 0 ? Math.round(weekTotal / weekCount) : 0,
        hasEntry: weekCount > 0,
      });
    }
    return data;
  };

  const chartData = viewMode === "week" ? getWeekData() : getMonthData();
  const styles = createStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            Today,{" "}
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </Text>
          <TouchableOpacity onPress={() => setShowHistoryModal(true)}>
            <Text style={styles.historyButton}>History</Text>
          </TouchableOpacity>
        </View>

        {/* Question */}
        <View style={styles.questionSection}>
          <Text style={styles.questionTitle}>How are you feeling today?</Text>
          <Text style={styles.questionSubtitle}>
            Select the emoji that best represents your mood.
          </Text>
        </View>

        {/* Mood Selector */}
        <View style={styles.moodSelector}>
          {MOODS.map((mood) => {
            const isSelected = selectedMood === mood.id;
            return (
              <TouchableOpacity
                key={mood.id}
                style={[
                  styles.moodButton,
                  isSelected && styles.moodButtonSelected,
                ]}
                onPress={() => setSelectedMood(mood.id)}
              >
                {isSelected && (
                  <View
                    style={[
                      styles.moodGlow,
                      { backgroundColor: mood.color + "30" },
                    ]}
                  />
                )}
                <View
                  style={[
                    styles.moodIconWrapper,
                    isSelected && {
                      backgroundColor: mood.color,
                      ...SHADOWS.glow,
                    },
                  ]}
                >
                  <Ionicons
                    name={mood.icon}
                    size={isSelected ? 32 : 28}
                    color={isSelected ? colors.background : colors.textMuted}
                  />
                </View>
                <Text
                  style={[
                    styles.moodLabel,
                    isSelected && { color: mood.color },
                  ]}
                >
                  {mood.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Impact Tags */}
        <View style={styles.tagsSection}>
          <Text style={styles.tagsSectionTitle}>What's impacting you?</Text>
          <View style={styles.tagsGrid}>
            {IMPACT_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag.id);
              return (
                <TouchableOpacity
                  key={tag.id}
                  style={[
                    styles.tagButton,
                    isSelected && styles.tagButtonSelected,
                  ]}
                  onPress={() => toggleTag(tag.id)}
                >
                  <Ionicons
                    name={tag.icon}
                    size={16}
                    color={isSelected ? colors.background : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.tagLabel,
                      isSelected && styles.tagLabelSelected,
                    ]}
                  >
                    {tag.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Notes Input */}
        <View style={styles.notesSection}>
          <Text style={styles.notesSectionTitle}>Add a note (optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="How are you feeling? What happened today?"
            placeholderTextColor={colors.textMuted}
            value={moodNote}
            onChangeText={setMoodNote}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Log Button */}
        <TouchableOpacity style={styles.logButton} onPress={saveMood}>
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            style={styles.logButtonGradient}
          >
            <Text style={styles.logButtonText}>
              {todayLogged ? "Update Mood" : "Log Mood"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Trends Section */}
        <View style={styles.trendsSection}>
          <View style={styles.trendsHeader}>
            <Text style={styles.trendsTitle}>Your Trends</Text>
            <View style={styles.viewToggle}>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  viewMode === "week" && styles.toggleButtonActive,
                ]}
                onPress={() => setViewMode("week")}
              >
                <Text
                  style={[
                    styles.toggleText,
                    viewMode === "week" && styles.toggleTextActive,
                  ]}
                >
                  Week
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  viewMode === "month" && styles.toggleButtonActive,
                ]}
                onPress={() => setViewMode("month")}
              >
                <Text
                  style={[
                    styles.toggleText,
                    viewMode === "month" && styles.toggleTextActive,
                  ]}
                >
                  Month
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Chart */}
          <View style={styles.chartContainer}>
            {chartData.map((item, index) => (
              <View key={index} style={styles.chartColumn}>
                <View style={styles.chartBar}>
                  <View
                    style={[
                      styles.chartBarFill,
                      {
                        height: `${item.value || 5}%`,
                        backgroundColor: item.hasEntry
                          ? item.isToday
                            ? colors.primary
                            : (item.mood?.color || colors.primary) + "80"
                          : colors.textMuted + "20",
                      },
                      item.isToday && SHADOWS.glow,
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.chartDay,
                    item.isToday && styles.chartDayToday,
                  ]}
                >
                  {item.day || item.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Chart Legend */}
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.primary }]}
              />
              <Text style={styles.legendText}>Good/Amazing</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: "#eab308" }]}
              />
              <Text style={styles.legendText}>Okay</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: "#f97316" }]}
              />
              <Text style={styles.legendText}>Bad/Terrible</Text>
            </View>
          </View>
        </View>

        {/* Recent Entries */}
        <View style={styles.entriesSection}>
          <Text style={styles.entriesTitle}>RECENT ENTRIES</Text>
          {moodHistory.length === 0 ? (
            <View style={styles.emptyEntries}>
              <Text style={styles.emptyText}>No mood entries yet</Text>
              <Text style={styles.emptySubtext}>
                Log your first mood above!
              </Text>
            </View>
          ) : (
            moodHistory.slice(0, 3).map((entry) => {
              const mood = getMoodById(entry.moodId);
              const date = new Date(entry.timestamp);
              const isToday = entry.date === new Date().toDateString();
              return (
                <View key={entry.id} style={styles.entryCard}>
                  <View
                    style={[
                      styles.entryIcon,
                      { backgroundColor: mood.color + "20" },
                    ]}
                  >
                    <Ionicons name={mood.icon} size={24} color={mood.color} />
                  </View>
                  <View style={styles.entryContent}>
                    <View style={styles.entryHeader}>
                      <Text style={styles.entryMood}>Feeling {mood.label}</Text>
                      <Text style={styles.entryDate}>
                        {isToday
                          ? "Today"
                          : date.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                      </Text>
                    </View>
                    {entry.note ? (
                      <Text style={styles.entryNote} numberOfLines={1}>
                        {entry.note}
                      </Text>
                    ) : null}
                    <View style={styles.entryTags}>
                      {(entry.tags || []).slice(0, 3).map((tagId, i) => (
                        <View
                          key={i}
                          style={[
                            styles.entryTag,
                            { backgroundColor: mood.color + "15" },
                          ]}
                        >
                          <Text
                            style={[styles.entryTagText, { color: mood.color }]}
                          >
                            #{tagId}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* History Modal */}
      <Modal
        visible={showHistoryModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Mood History</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowHistoryModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalScroll}>
            {moodHistory.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Ionicons
                  name="calendar-outline"
                  size={48}
                  color={colors.textMuted}
                />
                <Text style={styles.emptyHistoryText}>No mood entries yet</Text>
              </View>
            ) : (
              moodHistory.map((entry) => {
                const mood = getMoodById(entry.moodId);
                const date = new Date(entry.timestamp);
                return (
                  <View key={entry.id} style={styles.historyCard}>
                    <View
                      style={[
                        styles.historyIcon,
                        { backgroundColor: mood.color + "20" },
                      ]}
                    >
                      <Ionicons name={mood.icon} size={28} color={mood.color} />
                    </View>
                    <View style={styles.historyContent}>
                      <View style={styles.historyHeader}>
                        <Text style={styles.historyMood}>{mood.label}</Text>
                        <Text style={styles.historyDate}>
                          {date.toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                      {entry.note ? (
                        <Text style={styles.historyNote}>{entry.note}</Text>
                      ) : null}
                      {entry.tags && entry.tags.length > 0 && (
                        <View style={styles.historyTags}>
                          {entry.tags.map((tagId, i) => (
                            <View key={i} style={styles.historyTag}>
                              <Text style={styles.historyTagText}>
                                #{tagId}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })
            )}
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors, isDarkMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: SIZES.md,
      paddingTop: SIZES.xl,
      paddingBottom: SIZES.sm,
    },
    backButton: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 22,
      backgroundColor: colors.cardBackground,
    },
    headerTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    historyButton: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.primary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: SIZES.xs,
    },
    questionSection: {
      alignItems: "center",
      paddingHorizontal: SIZES.lg,
      paddingVertical: SIZES.lg,
    },
    questionTitle: {
      fontSize: SIZES.fontTitle,
      fontWeight: "bold",
      color: colors.textPrimary,
      textAlign: "center",
    },
    questionSubtitle: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginTop: SIZES.xs,
      textAlign: "center",
    },
    moodSelector: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.lg,
    },
    moodButton: { alignItems: "center", flex: 1 },
    moodButtonSelected: { transform: [{ translateY: -8 }] },
    moodGlow: {
      position: "absolute",
      width: 60,
      height: 60,
      borderRadius: 30,
      top: -5,
    },
    moodIconWrapper: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: SIZES.xs,
    },
    moodLabel: {
      fontSize: SIZES.fontXs,
      fontWeight: "600",
      color: colors.textMuted,
    },
    tagsSection: { paddingHorizontal: SIZES.lg, marginBottom: SIZES.md },
    tagsSectionTitle: {
      fontSize: SIZES.fontSm,
      fontWeight: "600",
      color: colors.textPrimary,
      marginBottom: SIZES.sm,
    },
    tagsGrid: { flexDirection: "row", flexWrap: "wrap", gap: SIZES.sm },
    tagButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.cardBackground,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusMd,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    tagButtonSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tagLabel: {
      fontSize: SIZES.fontSm,
      fontWeight: "500",
      color: colors.textPrimary,
    },
    tagLabelSelected: { color: colors.background, fontWeight: "600" },

    // Notes Section
    notesSection: { paddingHorizontal: SIZES.lg, marginBottom: SIZES.lg },
    notesSectionTitle: {
      fontSize: SIZES.fontSm,
      fontWeight: "600",
      color: colors.textPrimary,
      marginBottom: SIZES.sm,
    },
    notesInput: {
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
      fontSize: SIZES.fontMd,
      color: colors.textPrimary,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      minHeight: 80,
    },

    logButton: {
      marginHorizontal: SIZES.lg,
      borderRadius: SIZES.radiusLg,
      overflow: "hidden",
      ...SHADOWS.glow,
    },
    logButtonGradient: { paddingVertical: SIZES.md, alignItems: "center" },
    logButtonText: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.background,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: SIZES.xl,
      marginHorizontal: SIZES.lg,
    },

    // Trends Section
    trendsSection: { paddingHorizontal: SIZES.lg },
    trendsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SIZES.lg,
    },
    trendsTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    viewToggle: {
      flexDirection: "row",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusMd,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    toggleButton: {
      paddingHorizontal: SIZES.md,
      paddingVertical: 6,
      borderRadius: 6,
    },
    toggleButtonActive: { backgroundColor: colors.primary },
    toggleText: {
      fontSize: SIZES.fontXs,
      fontWeight: "500",
      color: colors.textMuted,
    },
    toggleTextActive: { color: colors.background, fontWeight: "700" },

    // Chart
    chartContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      height: 140,
      marginBottom: SIZES.md,
    },
    chartColumn: {
      flex: 1,
      alignItems: "center",
      gap: SIZES.sm,
      marginHorizontal: 2,
    },
    chartBar: {
      flex: 1,
      width: "100%",
      backgroundColor: colors.cardBackground,
      borderRadius: 6,
      overflow: "hidden",
      justifyContent: "flex-end",
    },
    chartBarFill: { width: "100%", borderRadius: 6, minHeight: 4 },
    chartDay: {
      fontSize: SIZES.fontXs,
      fontWeight: "500",
      color: colors.textMuted,
      textTransform: "uppercase",
    },
    chartDayToday: { color: colors.primary, fontWeight: "700" },

    // Chart Legend
    chartLegend: {
      flexDirection: "row",
      justifyContent: "center",
      gap: SIZES.lg,
      marginBottom: SIZES.lg,
      paddingTop: SIZES.sm,
    },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontSize: SIZES.fontXs, color: colors.textMuted },

    // Entries Section
    entriesSection: { paddingHorizontal: SIZES.lg },
    entriesTitle: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.textMuted,
      letterSpacing: 1,
      marginBottom: SIZES.md,
    },
    emptyEntries: { alignItems: "center", paddingVertical: SIZES.xl },
    emptyText: {
      fontSize: SIZES.fontMd,
      color: colors.textMuted,
      fontWeight: "500",
    },
    emptySubtext: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginTop: 4,
    },
    entryCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.md,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    entryIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.md,
    },
    entryContent: { flex: 1 },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
    },
    entryMood: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    entryDate: { fontSize: SIZES.fontXs, color: colors.textMuted },
    entryNote: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      marginBottom: 6,
    },
    entryTags: { flexDirection: "row", gap: SIZES.xs, flexWrap: "wrap" },
    entryTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
    entryTagText: { fontSize: SIZES.fontXs, fontWeight: "500" },

    // History Modal
    modalContainer: { flex: 1 },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.lg,
      paddingTop: SIZES.xl,
      paddingBottom: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    modalCloseButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.cardBackground,
      justifyContent: "center",
      alignItems: "center",
    },
    modalScroll: { flex: 1, padding: SIZES.lg },
    emptyHistory: { alignItems: "center", paddingVertical: SIZES.xl * 2 },
    emptyHistoryText: {
      fontSize: SIZES.fontMd,
      color: colors.textMuted,
      marginTop: SIZES.md,
    },
    historyCard: {
      flexDirection: "row",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.md,
      marginBottom: SIZES.md,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    historyIcon: {
      width: 52,
      height: 52,
      borderRadius: 26,
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.md,
    },
    historyContent: { flex: 1 },
    historyHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
    },
    historyMood: {
      fontSize: SIZES.fontLg,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    historyDate: { fontSize: SIZES.fontXs, color: colors.textMuted },
    historyNote: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      marginBottom: SIZES.sm,
      lineHeight: 20,
    },
    historyTags: { flexDirection: "row", gap: SIZES.xs, flexWrap: "wrap" },
    historyTag: {
      backgroundColor: colors.primary + "15",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
    },
    historyTagText: {
      fontSize: SIZES.fontXs,
      color: colors.primary,
      fontWeight: "500",
    },
  });
