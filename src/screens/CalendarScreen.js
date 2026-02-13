// CalendarScreen.js
// Calendar view with habit streak heatmap - reads from habit history

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "../utils/ThemeContext";
import { SIZES } from "../utils/theme";

const HABITS_STORAGE_KEY = "@mindflow_habits";
const HABITS_HISTORY_KEY = "@mindflow_habits_history";
const MOOD_STORAGE_KEY = "@mindflow_moods";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function CalendarScreen() {
  const { colors, isDarkMode } = useTheme();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [habitHistory, setHabitHistory] = useState({});
  const [moodData, setMoodData] = useState({});
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState({
    currentStreak: 0,
    longestStreak: 0,
    completionRate: 0,
    totalCompleted: 0,
  });

  // Heatmap colors based on theme
  const getHeatmapColors = () => {
    if (isDarkMode) {
      return [
        colors.cardBackground,
        "#1e3a5f",
        "#2d5a87",
        "#4a7fb5",
        colors.primary,
      ];
    } else {
      return [
        colors.cardBackground,
        "#c7d2fe",
        "#a5b4fc",
        "#818cf8",
        colors.primary,
      ];
    }
  };

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    calculateStats();
  }, [habitHistory, habits]);

  const loadData = async () => {
    try {
      // Load current habits (for total count)
      const savedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (savedHabits) {
        setHabits(JSON.parse(savedHabits));
      }

      // Load habit completion history
      const savedHistory = await AsyncStorage.getItem(HABITS_HISTORY_KEY);
      if (savedHistory) {
        setHabitHistory(JSON.parse(savedHistory));
      }

      // Load mood data
      const savedMoods = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
      if (savedMoods) {
        const parsed = JSON.parse(savedMoods);
        const moodByDate = {};
        parsed.forEach((mood) => {
          moodByDate[mood.date] = mood;
        });
        setMoodData(moodByDate);
      }
    } catch (error) {
      console.log("Error loading calendar data:", error);
    }
  };

  const calculateStats = () => {
    const historyDates = Object.keys(habitHistory);
    if (historyDates.length === 0) return;

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let totalCompleted = 0;
    let totalPossible = 0;

    // Sort dates from most recent to oldest
    const sortedDates = historyDates.sort((a, b) => new Date(b) - new Date(a));

    // Check last 90 days
    for (let i = 0; i < 90; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      const dayData = habitHistory[dateStr];

      if (dayData && dayData.total > 0) {
        totalCompleted += dayData.completed;
        totalPossible += dayData.total;

        const allCompleted = dayData.completed === dayData.total;

        if (allCompleted) {
          tempStreak++;
          // Only count current streak if consecutive from today
          if (i === tempStreak - 1) {
            currentStreak = tempStreak;
          }
        } else {
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
          // Reset temp streak but don't reset current streak tracking
          if (i === 0) {
            // If today is not all completed, current streak is 0
            currentStreak = 0;
          }
          tempStreak = 0;
        }
      } else {
        // No data for this day - breaks the streak
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 0;
      }
    }

    // Final check for longest streak
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }

    const completionRate =
      totalPossible > 0
        ? Math.round((totalCompleted / totalPossible) * 100)
        : 0;

    setStats({
      currentStreak,
      longestStreak,
      completionRate,
      totalCompleted,
    });
  };

  const getDaysInMonth = (year, month) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const goToPrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  const getCompletionLevel = (date) => {
    const dateStr = date.toDateString();
    const dayData = habitHistory[dateStr];

    if (!dayData || dayData.total === 0) return 0;

    const percentage = dayData.completed / dayData.total;
    if (percentage === 0) return 0;
    if (percentage < 0.25) return 1;
    if (percentage < 0.5) return 2;
    if (percentage < 0.75) return 3;
    return 4;
  };

  const getHeatmapColor = (level) => {
    const heatmapColors = getHeatmapColors();
    return heatmapColors[level];
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = date.toDateString() === selectedDate.toDateString();
      const isFuture = date > new Date();
      const level = isFuture ? 0 : getCompletionLevel(date);

      days.push(
        <TouchableOpacity
          key={day}
          style={[
            styles.dayCell,
            { backgroundColor: getHeatmapColor(level) },
            isToday && [styles.todayCell, { borderColor: colors.primary }],
            isSelected && [
              styles.selectedCell,
              { borderColor: colors.textPrimary },
            ],
          ]}
          onPress={() => setSelectedDate(date)}
          disabled={isFuture}
        >
          <Text
            style={[
              styles.dayText,
              { color: colors.textPrimary },
              isToday && styles.todayText,
              isFuture && { color: colors.textMuted },
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      );
    }

    return days;
  };

  const getSelectedDateMood = () => {
    const dateStr = selectedDate.toDateString();
    const mood = moodData[dateStr];
    if (!mood) return null;

    const moodEmojis = {
      great: "😄",
      good: "😊",
      okay: "😐",
      bad: "😔",
      terrible: "😢",
    };
    return moodEmojis[mood.moodId] || "😊";
  };

  const getSelectedDateHabits = () => {
    const dateStr = selectedDate.toDateString();
    const dayData = habitHistory[dateStr];
    if (dayData) {
      return { completed: dayData.completed, total: dayData.total };
    }
    return { completed: 0, total: habits.length };
  };

  const selectedHabits = getSelectedDateHabits();
  const selectedMood = getSelectedDateMood();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Calendar</Text>
          <Text style={styles.subtitle}>Track your progress</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.currentStreak}</Text>
            <Text style={styles.statLabel}>🔥 Current{"\n"}Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.longestStreak}</Text>
            <Text style={styles.statLabel}>🏆 Longest{"\n"}Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.completionRate}%</Text>
            <Text style={styles.statLabel}>📊 Completion{"\n"}Rate</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarContainer}>
          {/* Month Navigation */}
          <View style={styles.monthNav}>
            <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
              <Ionicons
                name="chevron-back"
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </Text>
            <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
              <Ionicons
                name="chevron-forward"
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          {/* Day Headers */}
          <View style={styles.dayHeaders}>
            {DAYS.map((day) => (
              <Text key={day} style={styles.dayHeader}>
                {day}
              </Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>{renderCalendar()}</View>

          {/* Legend */}
          <View style={styles.legend}>
            <Text style={styles.legendLabel}>Less</Text>
            {[0, 1, 2, 3, 4].map((level) => (
              <View
                key={level}
                style={[
                  styles.legendBox,
                  { backgroundColor: getHeatmapColor(level) },
                ]}
              />
            ))}
            <Text style={styles.legendLabel}>More</Text>
          </View>
        </View>

        {/* Selected Date Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>
            {selectedDate.toDateString() === new Date().toDateString()
              ? "Today"
              : selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
          </Text>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.detailText}>
                {selectedHabits.completed}/{selectedHabits.total} habits
              </Text>
            </View>

            {selectedMood && (
              <View style={styles.detailItem}>
                <Text style={styles.moodEmoji}>{selectedMood}</Text>
                <Text style={styles.detailText}>Mood logged</Text>
              </View>
            )}
          </View>

          {selectedHabits.completed === 0 && selectedDate <= new Date() && (
            <Text style={styles.noDataText}>
              No habits completed on this day
            </Text>
          )}
        </View>

        {/* Motivational Message */}
        <View style={styles.motivationCard}>
          <Text style={styles.motivationEmoji}>
            {stats.currentStreak >= 7
              ? "🌟"
              : stats.currentStreak >= 3
              ? "💪"
              : "🌱"}
          </Text>
          <Text style={styles.motivationText}>
            {stats.currentStreak >= 7
              ? `Amazing! ${stats.currentStreak} days strong! You're unstoppable!`
              : stats.currentStreak >= 3
              ? `Great work! ${stats.currentStreak} day streak! Keep it going!`
              : stats.currentStreak >= 1
              ? `Good start! ${stats.currentStreak} day streak! Build momentum!`
              : "Start today and build your streak!"}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    header: {
      paddingHorizontal: SIZES.lg,
      paddingTop: SIZES.xl,
    },
    title: {
      fontSize: SIZES.fontTitle,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: SIZES.fontMd,
      color: colors.textSecondary,
      marginTop: SIZES.xs,
    },
    statsRow: {
      flexDirection: "row",
      paddingHorizontal: SIZES.lg,
      marginTop: SIZES.lg,
      gap: SIZES.sm,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
      alignItems: "center",
    },
    statNumber: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.primary,
    },
    statLabel: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: SIZES.xs,
    },
    calendarContainer: {
      margin: SIZES.lg,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.md,
    },
    monthNav: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SIZES.md,
    },
    navButton: {
      padding: SIZES.sm,
    },
    monthTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    dayHeaders: {
      flexDirection: "row",
      marginBottom: SIZES.sm,
    },
    dayHeader: {
      flex: 1,
      textAlign: "center",
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      fontWeight: "500",
    },
    calendarGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    dayCell: {
      width: "14.28%",
      aspectRatio: 1,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: SIZES.radiusSm,
      marginBottom: 2,
    },
    todayCell: {
      borderWidth: 2,
    },
    selectedCell: {
      borderWidth: 2,
    },
    dayText: {
      fontSize: SIZES.fontSm,
      fontWeight: "500",
    },
    todayText: {
      fontWeight: "bold",
    },
    legend: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: SIZES.md,
      gap: 4,
    },
    legendLabel: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginHorizontal: SIZES.xs,
    },
    legendBox: {
      width: 16,
      height: 16,
      borderRadius: 3,
    },
    detailsCard: {
      marginHorizontal: SIZES.lg,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
    },
    detailsTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "600",
      color: colors.textPrimary,
      marginBottom: SIZES.sm,
    },
    detailsRow: {
      flexDirection: "row",
      gap: SIZES.lg,
    },
    detailItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: SIZES.xs,
    },
    detailText: {
      fontSize: SIZES.fontMd,
      color: colors.textSecondary,
    },
    moodEmoji: {
      fontSize: 20,
    },
    noDataText: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      fontStyle: "italic",
      marginTop: SIZES.sm,
    },
    motivationCard: {
      margin: SIZES.lg,
      backgroundColor: colors.primary + "20",
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
      flexDirection: "row",
      alignItems: "center",
    },
    motivationEmoji: {
      fontSize: 32,
      marginRight: SIZES.md,
    },
    motivationText: {
      flex: 1,
      fontSize: SIZES.fontMd,
      color: colors.textPrimary,
      lineHeight: 22,
    },
  });
