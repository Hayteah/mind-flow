// CalendarScreen.js
// Beautiful calendar view with habit streak heatmap

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../utils/theme";

const HABITS_STORAGE_KEY = "@mindflow_habits";
const MOOD_STORAGE_KEY = "@mindflow_moods";

// Days of week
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
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [habitData, setHabitData] = useState({});
  const [moodData, setMoodData] = useState({});
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState({
    currentStreak: 0,
    longestStreak: 0,
    completionRate: 0,
    totalCompleted: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [habitData, habits]);

  const loadData = async () => {
    try {
      // Load habits
      const savedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (savedHabits) {
        const parsed = JSON.parse(savedHabits);
        setHabits(parsed);

        // Build habit completion data by date
        const completionData = {};
        parsed.forEach((habit) => {
          if (habit.lastCompleted) {
            const date = habit.lastCompleted;
            if (!completionData[date]) {
              completionData[date] = { completed: 0, total: parsed.length };
            }
            if (habit.completed) {
              completionData[date].completed += 1;
            }
          }
        });
        setHabitData(completionData);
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
    if (habits.length === 0) return;

    // Calculate current streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let totalCompleted = 0;
    let daysTracked = 0;

    // Check last 90 days
    for (let i = 0; i < 90; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      const dayData = habitData[dateStr];
      if (dayData) {
        daysTracked++;
        totalCompleted += dayData.completed;

        // Check if all habits completed that day
        const allCompleted =
          dayData.completed === dayData.total && dayData.total > 0;

        if (allCompleted) {
          tempStreak++;
          if (i === 0 || currentStreak > 0) {
            currentStreak = tempStreak;
          }
        } else {
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
          tempStreak = 0;
          if (i === 0) currentStreak = 0;
        }
      }
    }

    if (tempStreak > longestStreak) longestStreak = tempStreak;

    const completionRate =
      daysTracked > 0
        ? Math.round((totalCompleted / (daysTracked * habits.length)) * 100)
        : 0;

    setStats({
      currentStreak,
      longestStreak,
      completionRate,
      totalCompleted,
    });
  };

  // Get days in month
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday)
  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  // Navigate months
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

  // Get completion level for a date (0-4 for heatmap intensity)
  const getCompletionLevel = (date) => {
    const dateStr = date.toDateString();
    const dayData = habitData[dateStr];

    if (!dayData || habits.length === 0) return 0;

    const percentage = dayData.completed / habits.length;
    if (percentage === 0) return 0;
    if (percentage < 0.25) return 1;
    if (percentage < 0.5) return 2;
    if (percentage < 0.75) return 3;
    return 4;
  };

  // Get heatmap color based on level
  const getHeatmapColor = (level) => {
    const colors = [
      COLORS.cardBackground, // 0 - no activity
      "#1e3a5f", // 1 - low
      "#2d5a87", // 2 - medium-low
      "#4a7fb5", // 3 - medium-high
      COLORS.primary, // 4 - high (all completed)
    ];
    return colors[level];
  };

  // Render calendar grid
  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];

    // Empty cells for days before first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    // Days of month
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
            isToday && styles.todayCell,
            isSelected && styles.selectedCell,
          ]}
          onPress={() => setSelectedDate(date)}
          disabled={isFuture}
        >
          <Text
            style={[
              styles.dayText,
              isToday && styles.todayText,
              isFuture && styles.futureText,
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      );
    }

    return days;
  };

  // Get mood emoji for selected date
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

  // Get habit completion for selected date
  const getSelectedDateHabits = () => {
    const dateStr = selectedDate.toDateString();
    return habitData[dateStr] || { completed: 0, total: habits.length };
  };

  const selectedHabits = getSelectedDateHabits();
  const selectedMood = getSelectedDateMood();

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
                color={COLORS.textPrimary}
              />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </Text>
            <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
              <Ionicons
                name="chevron-forward"
                size={24}
                color={COLORS.textPrimary}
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
                color={COLORS.success}
              />
              <Text style={styles.detailText}>
                {selectedHabits.completed}/
                {selectedHabits.total || habits.length} habits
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
  },
  title: {
    fontSize: SIZES.fontTitle,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.lg,
    gap: SIZES.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SIZES.xs,
  },

  // Calendar
  calendarContainer: {
    margin: SIZES.lg,
    backgroundColor: COLORS.cardBackground,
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
    color: COLORS.textPrimary,
  },
  dayHeaders: {
    flexDirection: "row",
    marginBottom: SIZES.sm,
  },
  dayHeader: {
    flex: 1,
    textAlign: "center",
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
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
    borderColor: COLORS.primary,
  },
  selectedCell: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
  },
  dayText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  todayText: {
    fontWeight: "bold",
  },
  futureText: {
    color: COLORS.textMuted,
  },

  // Legend
  legend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: SIZES.md,
    gap: 4,
  },
  legendLabel: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    marginHorizontal: SIZES.xs,
  },
  legendBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },

  // Details Card
  detailsCard: {
    marginHorizontal: SIZES.lg,
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
  },
  detailsTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: "600",
    color: COLORS.textPrimary,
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
    color: COLORS.textSecondary,
  },
  moodEmoji: {
    fontSize: 20,
  },
  noDataText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    fontStyle: "italic",
    marginTop: SIZES.sm,
  },

  // Motivation Card
  motivationCard: {
    margin: SIZES.lg,
    backgroundColor: COLORS.primary + "20",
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
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
});
