// HabitsScreen.js
// This screen lets users:
// - See all their habits
// - Mark habits as complete
// - Add new habits
// - See their streaks

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { COLORS, SIZES } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Storage key - like a unique name for our saved data
const HABITS_STORAGE_KEY = "@mindflow_habits";

export default function HabitsScreen() {
  // ============================================
  // STATE
  // ============================================

  // Array of habit objects
  const [habits, setHabits] = useState([]);

  // Controls whether the "add habit" popup is visible
  const [modalVisible, setModalVisible] = useState(false);

  // Stores what user types for new habit name
  const [newHabitName, setNewHabitName] = useState("");

  // ============================================
  // LOAD HABITS ON START
  // ============================================

  useEffect(() => {
    loadHabits();
  }, []);

  // Load habits from phone storage
  const loadHabits = async () => {
    try {
      const savedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (savedHabits) {
        const parsed = JSON.parse(savedHabits);
        // Check if we need to reset for a new day
        const resetHabits = checkAndResetDaily(parsed);
        setHabits(resetHabits);
      } else {
        // First time user - add some default habits
        const defaultHabits = [
          {
            id: "1",
            name: "Drink Water",
            completed: false,
            streak: 0,
            lastCompleted: null,
          },
          {
            id: "2",
            name: "Meditate",
            completed: false,
            streak: 0,
            lastCompleted: null,
          },
          {
            id: "3",
            name: "Exercise",
            completed: false,
            streak: 0,
            lastCompleted: null,
          },
        ];
        setHabits(defaultHabits);
        saveHabits(defaultHabits);
      }
    } catch (error) {
      console.log("Error loading habits:", error);
    }
  };

  // Check if it's a new day and reset completions
  const checkAndResetDaily = (habitsList) => {
    const today = new Date().toDateString();

    return habitsList.map((habit) => {
      // If habit was completed on a previous day, reset it
      if (habit.lastCompleted && habit.lastCompleted !== today) {
        return { ...habit, completed: false };
      }
      return habit;
    });
  };

  // Save habits to phone storage
  const saveHabits = async (habitsToSave) => {
    try {
      await AsyncStorage.setItem(
        HABITS_STORAGE_KEY,
        JSON.stringify(habitsToSave)
      );
    } catch (error) {
      console.log("Error saving habits:", error);
    }
  };

  // ============================================
  // HABIT ACTIONS
  // ============================================

  // Toggle habit completion
  const toggleHabit = (habitId) => {
    const today = new Date().toDateString();

    const updatedHabits = habits.map((habit) => {
      if (habit.id === habitId) {
        // If completing the habit
        if (!habit.completed) {
          return {
            ...habit,
            completed: true,
            streak: habit.streak + 1,
            lastCompleted: today,
          };
        } else {
          // If un-completing the habit
          return {
            ...habit,
            completed: false,
            streak: Math.max(0, habit.streak - 1),
          };
        }
      }
      return habit;
    });

    setHabits(updatedHabits);
    saveHabits(updatedHabits);
  };

  // Add new habit
  const addHabit = () => {
    if (!newHabitName.trim()) {
      Alert.alert("Oops!", "Please enter a habit name");
      return;
    }

    const newHabit = {
      id: Date.now().toString(), // Unique ID using timestamp
      name: newHabitName.trim(),
      completed: false,
      streak: 0,
      lastCompleted: null,
    };

    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    saveHabits(updatedHabits);

    // Reset and close modal
    setNewHabitName("");
    setModalVisible(false);
  };

  // Delete habit
  const deleteHabit = (habitId) => {
    Alert.alert("Delete Habit", "Are you sure you want to delete this habit?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updatedHabits = habits.filter((h) => h.id !== habitId);
          setHabits(updatedHabits);
          saveHabits(updatedHabits);
        },
      },
    ]);
  };

  // Calculate stats
  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;

  // ============================================
  // RENDER
  // ============================================

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Habits</Text>
        <Text style={styles.subtitle}>
          {completedCount} of {totalCount} completed today
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  totalCount > 0 ? (completedCount / totalCount) * 100 : 0
                }%`,
              },
            ]}
          />
        </View>
      </View>

      {/* Habits List */}
      <ScrollView
        style={styles.habitsList}
        showsVerticalScrollIndicator={false}
      >
        {habits.map((habit) => (
          <TouchableOpacity
            key={habit.id}
            style={[
              styles.habitCard,
              habit.completed && styles.habitCardCompleted,
            ]}
            onPress={() => toggleHabit(habit.id)}
            onLongPress={() => deleteHabit(habit.id)}
          >
            {/* Checkbox */}
            <View
              style={[
                styles.checkbox,
                habit.completed && styles.checkboxCompleted,
              ]}
            >
              {habit.completed && <Text style={styles.checkmark}>✓</Text>}
            </View>

            {/* Habit Info */}
            <View style={styles.habitInfo}>
              <Text
                style={[
                  styles.habitName,
                  habit.completed && styles.habitNameCompleted,
                ]}
              >
                {habit.name}
              </Text>
              <Text style={styles.streakText}>
                🔥 {habit.streak} day streak
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Empty State */}
        {habits.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyText}>No habits yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add one</Text>
          </View>
        )}

        {/* Tip */}
        <Text style={styles.tip}>💡 Long press on a habit to delete it</Text>
      </ScrollView>

      {/* Add Habit Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addButtonText}>+ Add Habit</Text>
      </TouchableOpacity>

      {/* Add Habit Modal (Popup) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Habit</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter habit name..."
              placeholderTextColor={COLORS.textMuted}
              value={newHabitName}
              onChangeText={setNewHabitName}
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setNewHabitName("");
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={addHabit}>
                <Text style={styles.saveButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: SIZES.fontLg,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Progress Bar
  progressContainer: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },

  // Habits List
  habitsList: {
    flex: 1,
    paddingHorizontal: SIZES.lg,
  },
  habitCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  habitCardCompleted: {
    backgroundColor: "rgba(16, 185, 129, 0.1)", // Light green tint
  },

  // Checkbox
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.md,
  },
  checkboxCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  checkmark: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "bold",
  },

  // Habit Info
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  habitNameCompleted: {
    textDecorationLine: "line-through",
    color: COLORS.textSecondary,
  },
  streakText: {
    fontSize: SIZES.fontSm,
    color: COLORS.warning,
    marginTop: 4,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: SIZES.xl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SIZES.md,
  },
  emptyText: {
    fontSize: SIZES.fontXl,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Tip
  tip: {
    textAlign: "center",
    color: COLORS.textMuted,
    fontSize: SIZES.fontSm,
    marginTop: SIZES.md,
    marginBottom: 100,
  },

  // Add Button
  addButton: {
    position: "absolute",
    bottom: 100,
    left: SIZES.lg,
    right: SIZES.lg,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusMd,
    paddingVertical: SIZES.md,
    alignItems: "center",
  },
  addButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: "600",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    width: "85%",
  },
  modalTitle: {
    fontSize: SIZES.fontXl,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: SIZES.md,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    marginBottom: SIZES.md,
  },
  modalButtons: {
    flexDirection: "row",
    gap: SIZES.sm,
  },
  cancelButton: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMd,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: "center",
    backgroundColor: COLORS.primary,
  },
  saveButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMd,
    fontWeight: "600",
  },
});
