// HabitsScreen.js
// Beautiful habits screen with expandable calendar and day details

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../utils/ThemeContext';
import { SIZES, SHADOWS } from '../utils/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HABITS_STORAGE_KEY = '@mindflow_habits';
const HABITS_HISTORY_KEY = '@mindflow_habits_history';
const MOOD_STORAGE_KEY = '@mindflow_moods';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Habit icons and colors
// type: 'checkbox' (default), 'counter' (for water), 'duration' (for meditation)
const HABIT_STYLES = [
  { icon: 'flower-outline', color: '#8b5cf6', type: 'duration', unit: 'min', label: 'Meditation' },
  { icon: 'water-outline', color: '#3b82f6', type: 'counter', unit: 'glasses', label: 'Water' },
  { icon: 'moon-outline', color: '#6366f1', type: 'checkbox', label: 'Sleep' },
  { icon: 'book-outline', color: '#f97316', type: 'duration', unit: 'min', label: 'Reading' },
  { icon: 'barbell-outline', color: '#ef4444', type: 'duration', unit: 'min', label: 'Exercise' },
  { icon: 'leaf-outline', color: '#22c55e', type: 'checkbox', label: 'Nature' },
  { icon: 'heart-outline', color: '#ec4899', type: 'checkbox', label: 'Self-care' },
  { icon: 'musical-notes-outline', color: '#14b8a6', type: 'duration', unit: 'min', label: 'Music' },
  { icon: 'walk-outline', color: '#06b6d4', type: 'counter', unit: 'steps', label: 'Walking' },
  { icon: 'bicycle-outline', color: '#84cc16', type: 'duration', unit: 'min', label: 'Cycling' },
  { icon: 'cafe-outline', color: '#a16207', type: 'counter', unit: 'cups', label: 'Coffee' },
  { icon: 'nutrition-outline', color: '#16a34a', type: 'counter', unit: 'servings', label: 'Fruits' },
  { icon: 'bed-outline', color: '#7c3aed', type: 'duration', unit: 'hrs', label: 'Sleep' },
  { icon: 'sunny-outline', color: '#facc15', type: 'duration', unit: 'min', label: 'Sunlight' },
  { icon: 'pencil-outline', color: '#f472b6', type: 'checkbox', label: 'Journal' },
  { icon: 'medkit-outline', color: '#dc2626', type: 'checkbox', label: 'Medicine' },
  { icon: 'call-outline', color: '#0ea5e9', type: 'checkbox', label: 'Call' },
  { icon: 'people-outline', color: '#8b5cf6', type: 'checkbox', label: 'Social' },
  { icon: 'home-outline', color: '#78716c', type: 'checkbox', label: 'Chores' },
  { icon: 'briefcase-outline', color: '#475569', type: 'checkbox', label: 'Work' },
  { icon: 'school-outline', color: '#2563eb', type: 'duration', unit: 'min', label: 'Study' },
  { icon: 'language-outline', color: '#059669', type: 'duration', unit: 'min', label: 'Language' },
  { icon: 'code-slash-outline', color: '#6366f1', type: 'duration', unit: 'min', label: 'Coding' },
  { icon: 'brush-outline', color: '#f43f5e', type: 'duration', unit: 'min', label: 'Art' },
  { icon: 'camera-outline', color: '#0891b2', type: 'checkbox', label: 'Photo' },
  { icon: 'game-controller-outline', color: '#7c3aed', type: 'duration', unit: 'min', label: 'Gaming' },
  { icon: 'paw-outline', color: '#ca8a04', type: 'checkbox', label: 'Pet care' },
  { icon: 'wallet-outline', color: '#15803d', type: 'checkbox', label: 'Budget' },
  { icon: 'timer-outline', color: '#ea580c', type: 'duration', unit: 'min', label: 'Focus' },
  { icon: 'alarm-outline', color: '#dc2626', type: 'checkbox', label: 'Wake up' },
];

const MOODS = [
  { id: 'terrible', icon: 'sad', label: 'Terrible', color: '#ef4444' },
  { id: 'bad', icon: 'sad-outline', label: 'Bad', color: '#f97316' },
  { id: 'okay', icon: 'remove-circle-outline', label: 'Okay', color: '#eab308' },
  { id: 'good', icon: 'happy', label: 'Good', color: '#13eca4' },
  { id: 'amazing', icon: 'happy-outline', label: 'Amazing', color: '#13eca4' },
];

export default function HabitsScreen() {
  const { colors, isDarkMode } = useTheme();
  
  const [habits, setHabits] = useState([]);
  const [habitHistory, setHabitHistory] = useState({});
  const [moodHistory, setMoodHistory] = useState([]);
  
  // Modals
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [manageModalVisible, setManageModalVisible] = useState(false);
  const [calendarExpanded, setCalendarExpanded] = useState(false);
  const [dayDetailModal, setDayDetailModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [trackingModal, setTrackingModal] = useState(false);
  const [trackingHabit, setTrackingHabit] = useState(null);
  const [trackingValue, setTrackingValue] = useState(0);
  
  // Form state
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(0);
  const [newHabitGoal, setNewHabitGoal] = useState('');
  
  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentStreak, setCurrentStreak] = useState(0);
  const [weeklyProgress, setWeeklyProgress] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadAllData();
    }, [])
  );

  const loadAllData = async () => {
    await Promise.all([
      loadHabits(),
      loadHabitHistory(),
      loadMoodHistory(),
    ]);
  };

  const loadHabits = async () => {
    try {
      const savedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (savedHabits) {
        const parsed = JSON.parse(savedHabits);
        const resetHabits = checkAndResetDaily(parsed);
        setHabits(resetHabits);
      } else {
        const defaultHabits = [
          { id: '1', name: 'Morning Meditation', completed: false, streak: 0, lastCompleted: null, style: 0, goal: 15, value: 0 },
          { id: '2', name: 'Hydration', completed: false, streak: 0, lastCompleted: null, style: 1, goal: 8, value: 0 },
          { id: '3', name: 'Sleep Sound Session', completed: false, streak: 0, lastCompleted: null, style: 2, goal: 1, value: 0 },
        ];
        setHabits(defaultHabits);
        saveHabits(defaultHabits);
      }
    } catch (error) {
      console.log('Error loading habits:', error);
    }
  };

  const loadHabitHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem(HABITS_HISTORY_KEY);
      if (saved) {
        const history = JSON.parse(saved);
        setHabitHistory(history);
        calculateStats(history);
      }
    } catch (error) {
      console.log('Error loading habit history:', error);
    }
  };

  const loadMoodHistory = async () => {
    try {
      const saved = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
      if (saved) {
        setMoodHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.log('Error loading mood history:', error);
    }
  };

  const calculateStats = (history) => {
    // Current streak
    let streak = 0;
    for (let i = 0; i < 90; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const dayData = history[dateStr];
      if (dayData && dayData.completed === dayData.total && dayData.total > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    setCurrentStreak(streak);

    // Weekly progress
    let weekTotal = 0;
    let weekCompleted = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const dayData = history[dateStr];
      if (dayData) {
        weekTotal += dayData.total;
        weekCompleted += dayData.completed;
      }
    }
    setWeeklyProgress(weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0);
  };

  const checkAndResetDaily = (habitsList) => {
    const today = new Date().toDateString();
    return habitsList.map(habit => {
      if (habit.lastCompleted && habit.lastCompleted !== today) {
        return { ...habit, completed: false };
      }
      return habit;
    });
  };

  const saveHabits = async (habitsToSave) => {
    try {
      await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habitsToSave));
    } catch (error) {
      console.log('Error saving habits:', error);
    }
  };

  const saveCompletionHistory = async (updatedHabits) => {
    try {
      const today = new Date().toDateString();
      const history = { ...habitHistory };
      
      const completedToday = updatedHabits.filter(h => h.completed).length;
      const totalHabits = updatedHabits.length;
      
      history[today] = {
        completed: completedToday,
        total: totalHabits,
        habits: updatedHabits.map(h => ({
          id: h.id,
          name: h.name,
          completed: h.completed,
          style: h.style,
          value: h.value || 0,
          goal: h.goal || 1,
        })),
      };
      
      // Keep only last 90 days
      const dates = Object.keys(history).sort((a, b) => new Date(b) - new Date(a));
      const trimmedHistory = {};
      dates.slice(0, 90).forEach(date => {
        trimmedHistory[date] = history[date];
      });
      
      setHabitHistory(trimmedHistory);
      await AsyncStorage.setItem(HABITS_HISTORY_KEY, JSON.stringify(trimmedHistory));
      calculateStats(trimmedHistory);
    } catch (error) {
      console.log('Error saving completion history:', error);
    }
  };

  const openHabitTracking = (habit) => {
    const style = HABIT_STYLES[habit.style % HABIT_STYLES.length];
    
    // For checkbox type, just toggle
    if (style.type === 'checkbox' || !style.type) {
      toggleHabitCheckbox(habit.id);
      return;
    }
    
    // For counter/duration, open tracking modal
    setTrackingHabit(habit);
    setTrackingValue(habit.value || 0);
    setTrackingModal(true);
  };

  const toggleHabitCheckbox = async (habitId) => {
    const today = new Date().toDateString();
    
    const updatedHabits = habits.map(habit => {
      if (habit.id === habitId) {
        if (!habit.completed) {
          return { ...habit, completed: true, value: 1, streak: habit.streak + 1, lastCompleted: today };
        } else {
          return { ...habit, completed: false, value: 0, streak: Math.max(0, habit.streak - 1) };
        }
      }
      return habit;
    });
    
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
    await saveCompletionHistory(updatedHabits);
  };

  const updateTrackingValue = (delta) => {
    const newValue = Math.max(0, trackingValue + delta);
    setTrackingValue(newValue);
  };

  const saveTracking = async () => {
    if (!trackingHabit) return;
    
    const today = new Date().toDateString();
    const goal = trackingHabit.goal || 1;
    const completed = trackingValue >= goal;
    
    const updatedHabits = habits.map(habit => {
      if (habit.id === trackingHabit.id) {
        const wasCompleted = habit.completed;
        let newStreak = habit.streak;
        
        if (completed && !wasCompleted) {
          newStreak = habit.streak + 1;
        } else if (!completed && wasCompleted) {
          newStreak = Math.max(0, habit.streak - 1);
        }
        
        return { 
          ...habit, 
          completed, 
          value: trackingValue,
          streak: newStreak,
          lastCompleted: completed ? today : habit.lastCompleted,
        };
      }
      return habit;
    });
    
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
    await saveCompletionHistory(updatedHabits);
    setTrackingModal(false);
    setTrackingHabit(null);
  };

  const addHabit = async () => {
    if (!newHabitName.trim()) {
      Alert.alert('Oops!', 'Please enter a habit name');
      return;
    }

    const style = HABIT_STYLES[selectedStyle];
    const defaultGoal = style.type === 'counter' ? 8 : style.type === 'duration' ? 15 : 1;
    const goal = newHabitGoal ? parseInt(newHabitGoal) || defaultGoal : defaultGoal;

    const newHabit = {
      id: Date.now().toString(),
      name: newHabitName.trim(),
      completed: false,
      streak: 0,
      lastCompleted: null,
      style: selectedStyle,
      goal: goal,
      value: 0,
    };

    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
    await saveCompletionHistory(updatedHabits);
    
    setNewHabitName('');
    setSelectedStyle(0);
    setAddModalVisible(false);
  };

  const deleteHabit = async (habitId) => {
    const updatedHabits = habits.filter(h => h.id !== habitId);
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
    await saveCompletionHistory(updatedHabits);
  };

  const confirmDeleteHabit = (habit) => {
    Alert.alert('Delete Habit', `Are you sure you want to delete "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
    ]);
  };

  // Calendar helpers
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const goToPrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getWeekDays = () => {
    const days = [];
    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const today = new Date();
    const currentDay = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toDateString();
      const dayData = habitHistory[dateStr];
      
      days.push({
        label: dayLabels[i],
        date: date.getDate(),
        fullDate: date,
        dateStr: dateStr,
        isToday: dateStr === today.toDateString(),
        hasData: !!dayData,
        completed: dayData ? dayData.completed : 0,
        total: dayData ? dayData.total : 0,
      });
    }
    return days;
  };

  const getDayCompletionLevel = (dateStr) => {
    const dayData = habitHistory[dateStr];
    if (!dayData || dayData.total === 0) return 0;
    const percentage = dayData.completed / dayData.total;
    if (percentage === 0) return 0;
    if (percentage < 0.5) return 1;
    if (percentage < 1) return 2;
    return 3;
  };

  const getCompletionColor = (level) => {
    const colorLevels = isDarkMode
      ? [colors.cardBackground, colors.primary + '30', colors.primary + '60', colors.primary]
      : [colors.cardBackground, '#d1fae5', '#6ee7b7', colors.primary];
    return colorLevels[level];
  };

  const getMoodForDate = (dateStr) => {
    const moodEntry = moodHistory.find(m => m.date === dateStr);
    if (!moodEntry) return null;
    return MOODS.find(m => m.id === moodEntry.moodId);
  };

  const openDayDetail = (date) => {
    const dateStr = date.toDateString();
    const dayData = habitHistory[dateStr];
    const moodEntry = moodHistory.find(m => m.date === dateStr);
    
    setSelectedDay({
      date: date,
      dateStr: dateStr,
      habitData: dayData,
      moodEntry: moodEntry,
    });
    setDayDetailModal(true);
  };

  const completedCount = habits.filter(h => h.completed).length;
  const totalCount = habits.length;
  const weekDays = getWeekDays();
  const styles = createStyles(colors, isDarkMode);

  // Render full calendar
  const renderFullCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];
    const today = new Date();

    // Empty cells for days before first day
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.calendarDayCell} />);
    }

    // Day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toDateString();
      const isToday = dateStr === today.toDateString();
      const isFuture = date > today;
      const level = isFuture ? 0 : getDayCompletionLevel(dateStr);
      const mood = getMoodForDate(dateStr);

      days.push(
        <TouchableOpacity
          key={day}
          style={styles.calendarDayCell}
          onPress={() => !isFuture && openDayDetail(date)}
          disabled={isFuture}
        >
          <View style={[
            styles.calendarDayCellInner,
            { backgroundColor: getCompletionColor(level) },
            isToday && styles.calendarDayToday,
          ]}>
            <Text style={[
              styles.calendarDayText,
              level === 3 && { color: colors.background },
              isToday && { color: colors.background, fontWeight: 'bold' },
              isFuture && { color: colors.textMuted },
            ]}>
              {day}
            </Text>
            {mood && (
              <View style={[styles.moodDot, { backgroundColor: mood.color }]} />
            )}
          </View>
        </TouchableOpacity>
      );
    }

    return days;
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.title}>Today's Focus</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconRow}>
              <Ionicons name="flame" size={18} color="#f97316" />
              <Text style={styles.statLabel}>Streak</Text>
            </View>
            <Text style={styles.statNumber}>
              {currentStreak} <Text style={styles.statUnit}>Days</Text>
            </Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIconRow}>
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <Text style={styles.statNumber}>
              {completedCount}<Text style={styles.statDivider}>/</Text>{totalCount}
            </Text>
          </View>
        </View>

        {/* Weekly Goal */}
        <View style={styles.weeklyGoalSection}>
          <View style={styles.weeklyGoalHeader}>
            <Text style={styles.weeklyGoalTitle}>Weekly Goal</Text>
            <Text style={styles.weeklyGoalPercent}>{weeklyProgress}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${weeklyProgress}%` }]}
            />
          </View>
        </View>

        {/* Calendar Section */}
        <View style={styles.calendarSection}>
          <View style={styles.calendarHeader}>
            <Text style={styles.calendarTitle}>
              {calendarExpanded 
                ? `${MONTHS[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`
                : new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              }
            </Text>
            <View style={styles.calendarActions}>
              {calendarExpanded && (
                <>
                  <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
                    <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                </>
              )}
              <TouchableOpacity 
                onPress={() => setCalendarExpanded(!calendarExpanded)}
                style={styles.expandButton}
              >
                <Ionicons 
                  name={calendarExpanded ? "chevron-up" : "chevron-down"} 
                  size={18} 
                  color={colors.primary} 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Day Headers */}
          <View style={styles.dayHeaders}>
            {(calendarExpanded ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((day, i) => (
              <View key={i} style={styles.dayHeaderCell}>
                <Text style={styles.dayHeaderText}>{day}</Text>
              </View>
            ))}
          </View>
          
          {/* Week Row or Full Calendar */}
          {calendarExpanded ? (
            <View style={styles.fullCalendarGrid}>
              {renderFullCalendar()}
            </View>
          ) : (
            <View style={styles.weekRow}>
              {weekDays.map((day, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.dayColumn}
                  onPress={() => openDayDetail(day.fullDate)}
                >
                  <View style={[
                    styles.dayCircle,
                    day.isToday && styles.dayCircleToday,
                    day.hasData && !day.isToday && { backgroundColor: getCompletionColor(getDayCompletionLevel(day.dateStr)) }
                  ]}>
                    <Text style={[
                      styles.dayNumber,
                      day.isToday && styles.dayNumberToday,
                      getDayCompletionLevel(day.dateStr) === 3 && !day.isToday && { color: colors.background }
                    ]}>
                      {day.date}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Legend */}
          {calendarExpanded && (
            <View style={styles.legend}>
              <Text style={styles.legendLabel}>Less</Text>
              {[0, 1, 2, 3].map(level => (
                <View key={level} style={[styles.legendBox, { backgroundColor: getCompletionColor(level) }]} />
              ))}
              <Text style={styles.legendLabel}>More</Text>
              <View style={styles.legendSpacer} />
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendLabel}>Mood</Text>
            </View>
          )}
        </View>

        {/* Habits List */}
        <View style={styles.habitsSection}>
          <View style={styles.habitsSectionHeader}>
            <Text style={styles.habitsSectionTitle}>Your Habits</Text>
            <TouchableOpacity onPress={() => setManageModalVisible(true)}>
              <Text style={styles.manageButton}>Manage</Text>
            </TouchableOpacity>
          </View>

          {habits.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>📝</Text>
              <Text style={styles.emptyText}>No habits yet</Text>
              <Text style={styles.emptySubtext}>Tap + to add your first habit</Text>
            </View>
          ) : (
            habits.map(habit => {
              const style = HABIT_STYLES[habit.style % HABIT_STYLES.length];
              const hasTracking = style.type === 'counter' || style.type === 'duration';
              const progress = hasTracking ? (habit.value || 0) / (habit.goal || 1) : 0;
              const progressPercent = Math.min(progress * 100, 100);
              
              return (
                <TouchableOpacity
                  key={habit.id}
                  style={styles.habitCard}
                  onPress={() => openHabitTracking(habit)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.habitIcon, { backgroundColor: style.color + '20' }]}>
                    <Ionicons name={style.icon} size={24} color={style.color} />
                  </View>
                  <View style={styles.habitContent}>
                    <Text style={[
                      styles.habitName,
                      habit.completed && styles.habitNameCompleted
                    ]}>
                      {habit.name}
                    </Text>
                    {hasTracking ? (
                      <View style={styles.habitProgress}>
                        <View style={styles.habitProgressBar}>
                          <View 
                            style={[
                              styles.habitProgressFill, 
                              { width: `${progressPercent}%`, backgroundColor: style.color }
                            ]} 
                          />
                        </View>
                        <Text style={styles.habitProgressText}>
                          {habit.value || 0}/{habit.goal} {style.unit}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.habitSubtitle}>Tap to complete</Text>
                    )}
                  </View>
                  <View style={[
                    styles.checkButton,
                    habit.completed && [styles.checkButtonCompleted, { backgroundColor: style.color, borderColor: style.color }]
                  ]}>
                    {habit.completed ? (
                      <Ionicons name="checkmark" size={18} color={colors.background} />
                    ) : hasTracking ? (
                      <Text style={[styles.checkButtonText, { color: style.color }]}>+</Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* AI Insight */}
        <View style={styles.aiInsightCard}>
          <LinearGradient
            colors={isDarkMode ? ['#1c2e28', '#15201d'] : ['#f0fdf4', '#ecfdf5']}
            style={styles.aiInsightGradient}
          >
            <View style={styles.aiInsightGlow} />
            <View style={styles.aiInsightHeader}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={styles.aiInsightLabel}>MINDFLOW AI</Text>
            </View>
            <Text style={styles.aiInsightTitle}>
              {completedCount === totalCount && totalCount > 0
                ? 'Amazing! All habits completed!'
                : currentStreak > 0 
                  ? 'Great job maintaining your streak!'
                  : 'Start your streak today!'}
            </Text>
            <Text style={styles.aiInsightText}>
              {currentStreak > 0
                ? `You're on a ${currentStreak} day streak! Keep up the momentum.`
                : 'Complete all your habits today to build consistency.'}
            </Text>
          </LinearGradient>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setAddModalVisible(true)}
      >
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={colors.background} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Habit Modal */}
      <Modal visible={addModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Habit</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Enter habit name..."
              placeholderTextColor={colors.textMuted}
              value={newHabitName}
              onChangeText={setNewHabitName}
            />

            <Text style={styles.styleLabel}>Choose an icon</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.styleScrollView}
              contentContainerStyle={styles.styleScrollContent}
            >
              {HABIT_STYLES.map((style, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.styleOption,
                    selectedStyle === index && { borderColor: style.color, borderWidth: 2 }
                  ]}
                  onPress={() => setSelectedStyle(index)}
                >
                  <View style={[styles.styleIcon, { backgroundColor: style.color + '20' }]}>
                    <Ionicons name={style.icon} size={20} color={style.color} />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Goal input for counter/duration types */}
            {(HABIT_STYLES[selectedStyle]?.type === 'counter' || HABIT_STYLES[selectedStyle]?.type === 'duration') && (
              <View style={styles.goalInputContainer}>
                <Text style={styles.styleLabel}>
                  Daily goal ({HABIT_STYLES[selectedStyle]?.unit || 'units'})
                </Text>
                <TextInput
                  style={styles.goalInput}
                  placeholder={HABIT_STYLES[selectedStyle]?.type === 'counter' ? '8' : '15'}
                  placeholderTextColor={colors.textMuted}
                  value={newHabitGoal}
                  onChangeText={setNewHabitGoal}
                  keyboardType="number-pad"
                />
              </View>
            )}
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => { setNewHabitName(''); setNewHabitGoal(''); setAddModalVisible(false); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={addHabit}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  style={styles.saveButtonGradient}
                >
                  <Text style={styles.saveButtonText}>Add Habit</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Manage Habits Modal */}
      <Modal visible={manageModalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.manageModalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.manageModalHeader}>
            <Text style={styles.manageModalTitle}>Manage Habits</Text>
            <TouchableOpacity 
              style={styles.manageModalClose}
              onPress={() => setManageModalVisible(false)}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.manageModalScroll}>
            {habits.length === 0 ? (
              <View style={styles.emptyManage}>
                <Ionicons name="list-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyManageText}>No habits to manage</Text>
              </View>
            ) : (
              habits.map(habit => {
                const style = HABIT_STYLES[habit.style % HABIT_STYLES.length];
                return (
                  <View key={habit.id} style={styles.manageHabitCard}>
                    <View style={[styles.manageHabitIcon, { backgroundColor: style.color + '20' }]}>
                      <Ionicons name={style.icon} size={24} color={style.color} />
                    </View>
                    <View style={styles.manageHabitContent}>
                      <Text style={styles.manageHabitName}>{habit.name}</Text>
                      <Text style={styles.manageHabitStreak}>
                        🔥 {habit.streak} day streak
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => confirmDeleteHabit(habit)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
            
            <TouchableOpacity 
              style={styles.addMoreButton}
              onPress={() => { setManageModalVisible(false); setAddModalVisible(true); }}
            >
              <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
              <Text style={styles.addMoreText}>Add New Habit</Text>
            </TouchableOpacity>
            
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>

      {/* Day Detail Modal */}
      <Modal visible={dayDetailModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.dayDetailContent}>
            {selectedDay && (
              <>
                <View style={styles.dayDetailHeader}>
                  <Text style={styles.dayDetailTitle}>
                    {selectedDay.date.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Text>
                  <TouchableOpacity onPress={() => setDayDetailModal(false)}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>

                {/* Mood Section */}
                {selectedDay.moodEntry ? (() => {
                  const moodData = MOODS.find(m => m.id === selectedDay.moodEntry.moodId);
                  if (!moodData) {
                    return (
                      <View style={styles.dayMoodSection}>
                        <Text style={styles.daySectionTitle}>Mood</Text>
                        <Text style={styles.noDataText}>Mood data unavailable</Text>
                      </View>
                    );
                  }
                  return (
                    <View style={styles.dayMoodSection}>
                      <Text style={styles.daySectionTitle}>Mood</Text>
                      <View style={styles.dayMoodCard}>
                        <View style={[styles.dayMoodIcon, { backgroundColor: moodData.color + '20' }]}>
                          <Ionicons 
                            name={moodData.icon} 
                            size={28} 
                            color={moodData.color} 
                          />
                        </View>
                        <View style={styles.dayMoodContent}>
                          <Text style={styles.dayMoodLabel}>{moodData.label}</Text>
                          {selectedDay.moodEntry.note && (
                            <Text style={styles.dayMoodNote}>{selectedDay.moodEntry.note}</Text>
                          )}
                          {selectedDay.moodEntry.tags?.length > 0 && (
                            <View style={styles.dayMoodTags}>
                              {selectedDay.moodEntry.tags.map((tag, i) => (
                                <View key={i} style={styles.dayMoodTag}>
                                  <Text style={styles.dayMoodTagText}>#{tag}</Text>
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })() : (
                  <View style={styles.dayMoodSection}>
                    <Text style={styles.daySectionTitle}>Mood</Text>
                    <Text style={styles.noDataText}>No mood logged this day</Text>
                  </View>
                )}

                {/* Habits Section */}
                <View style={styles.dayHabitsSection}>
                  <Text style={styles.daySectionTitle}>
                    Habits {selectedDay.habitData ? `(${selectedDay.habitData.completed}/${selectedDay.habitData.total})` : ''}
                  </Text>
                  {selectedDay.habitData?.habits ? (
                    selectedDay.habitData.habits.map((habit, index) => {
                      const styleIndex = habit.style !== undefined ? habit.style % HABIT_STYLES.length : 0;
                      const habitStyle = HABIT_STYLES[styleIndex] || HABIT_STYLES[0];
                      return (
                        <View key={index} style={styles.dayHabitItem}>
                          <View style={[styles.dayHabitIcon, { backgroundColor: habitStyle.color + '20' }]}>
                            <Ionicons name={habitStyle.icon} size={18} color={habitStyle.color} />
                          </View>
                          <Text style={[
                            styles.dayHabitName,
                            habit.completed && styles.dayHabitCompleted
                          ]}>
                            {habit.name}
                          </Text>
                          <Ionicons 
                            name={habit.completed ? "checkmark-circle" : "ellipse-outline"} 
                            size={20} 
                            color={habit.completed ? colors.primary : colors.textMuted} 
                          />
                        </View>
                      );
                    })
                  ) : (
                    <Text style={styles.noDataText}>No habit data for this day</Text>
                  )}
                </View>

                <TouchableOpacity 
                  style={styles.dayDetailClose}
                  onPress={() => setDayDetailModal(false)}
                >
                  <Text style={styles.dayDetailCloseText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Tracking Modal for Counter/Duration habits */}
      <Modal visible={trackingModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {trackingHabit && (() => {
            const habitStyle = HABIT_STYLES[trackingHabit.style % HABIT_STYLES.length];
            const goal = trackingHabit.goal || 1;
            const progress = Math.min((trackingValue / goal) * 100, 100);
            const isComplete = trackingValue >= goal;
            
            return (
              <View style={styles.trackingModalContent}>
                {/* Header */}
                <View style={styles.trackingHeader}>
                  <View style={[styles.trackingIcon, { backgroundColor: habitStyle.color + '20' }]}>
                    <Ionicons name={habitStyle.icon} size={32} color={habitStyle.color} />
                  </View>
                  <Text style={styles.trackingTitle}>{trackingHabit.name}</Text>
                  <Text style={styles.trackingSubtitle}>
                    Goal: {goal} {habitStyle.unit}
                  </Text>
                </View>

                {/* Progress Ring */}
                <View style={styles.trackingProgressContainer}>
                  <View style={[styles.trackingProgressRing, { borderColor: colors.border }]}>
                    <View style={[
                      styles.trackingProgressFill,
                      { 
                        backgroundColor: isComplete ? habitStyle.color : colors.cardBackground,
                        borderColor: habitStyle.color,
                      }
                    ]}>
                      <Text style={[
                        styles.trackingProgressValue,
                        isComplete && { color: colors.background }
                      ]}>
                        {trackingValue}
                      </Text>
                      <Text style={[
                        styles.trackingProgressUnit,
                        isComplete && { color: colors.background }
                      ]}>
                        {habitStyle.unit}
                      </Text>
                    </View>
                  </View>
                  {isComplete && (
                    <View style={styles.trackingCompleteBadge}>
                      <Ionicons name="checkmark-circle" size={24} color={habitStyle.color} />
                    </View>
                  )}
                </View>

                {/* Progress Bar */}
                <View style={styles.trackingBarContainer}>
                  <View style={styles.trackingBar}>
                    <View 
                      style={[
                        styles.trackingBarFill, 
                        { width: `${progress}%`, backgroundColor: habitStyle.color }
                      ]} 
                    />
                  </View>
                  <Text style={styles.trackingBarText}>{Math.round(progress)}% complete</Text>
                </View>

                {/* Counter Controls */}
                <View style={styles.trackingControls}>
                  <TouchableOpacity 
                    style={[styles.trackingButton, styles.trackingButtonMinus]}
                    onPress={() => updateTrackingValue(habitStyle.type === 'duration' ? -5 : -1)}
                  >
                    <Ionicons name="remove" size={28} color={colors.textPrimary} />
                  </TouchableOpacity>
                  
                  <View style={styles.trackingQuickButtons}>
                    {habitStyle.type === 'duration' ? (
                      <>
                        <TouchableOpacity 
                          style={styles.trackingQuickButton}
                          onPress={() => updateTrackingValue(5)}
                        >
                          <Text style={styles.trackingQuickText}>+5</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.trackingQuickButton}
                          onPress={() => updateTrackingValue(10)}
                        >
                          <Text style={styles.trackingQuickText}>+10</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.trackingQuickButton}
                          onPress={() => updateTrackingValue(15)}
                        >
                          <Text style={styles.trackingQuickText}>+15</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <>
                        <TouchableOpacity 
                          style={styles.trackingQuickButton}
                          onPress={() => updateTrackingValue(1)}
                        >
                          <Text style={styles.trackingQuickText}>+1</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.trackingQuickButton}
                          onPress={() => updateTrackingValue(2)}
                        >
                          <Text style={styles.trackingQuickText}>+2</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                  
                  <TouchableOpacity 
                    style={[styles.trackingButton, styles.trackingButtonPlus, { backgroundColor: habitStyle.color }]}
                    onPress={() => updateTrackingValue(habitStyle.type === 'duration' ? 5 : 1)}
                  >
                    <Ionicons name="add" size={28} color={colors.background} />
                  </TouchableOpacity>
                </View>

                {/* Action Buttons */}
                <View style={styles.trackingActions}>
                  <TouchableOpacity 
                    style={styles.trackingCancelButton}
                    onPress={() => { setTrackingModal(false); setTrackingHabit(null); }}
                  >
                    <Text style={styles.trackingCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.trackingSaveButton, { backgroundColor: habitStyle.color }]}
                    onPress={saveTracking}
                  >
                    <Text style={styles.trackingSaveText}>Save Progress</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })()}
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors, isDarkMode) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xl,
    paddingBottom: SIZES.md,
  },
  welcomeText: { fontSize: SIZES.fontSm, color: colors.textMuted, fontWeight: '500' },
  title: { fontSize: SIZES.fontXxl, fontWeight: 'bold', color: colors.textPrimary, marginTop: 2 },
  
  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: SIZES.lg, gap: SIZES.md, marginBottom: SIZES.md },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SIZES.sm },
  statLabel: { fontSize: SIZES.fontSm, color: colors.textMuted, fontWeight: '500' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: colors.textPrimary },
  statUnit: { fontSize: SIZES.fontSm, color: colors.textMuted, fontWeight: '500' },
  statDivider: { color: colors.textMuted },
  
  // Weekly Goal
  weeklyGoalSection: { paddingHorizontal: SIZES.lg, marginBottom: SIZES.lg },
  weeklyGoalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SIZES.sm },
  weeklyGoalTitle: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.textPrimary },
  weeklyGoalPercent: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.primary },
  progressBarBg: {
    height: 10,
    backgroundColor: isDarkMode ? '#283933' : '#e2e8f0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 5 },
  
  // Calendar
  calendarSection: { 
    marginHorizontal: SIZES.lg, 
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: SIZES.lg,
  },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.md },
  calendarTitle: { fontSize: SIZES.fontLg, fontWeight: 'bold', color: colors.textPrimary },
  calendarActions: { flexDirection: 'row', alignItems: 'center', gap: SIZES.xs },
  navButton: { padding: 6 },
  expandButton: { 
    padding: 6, 
    backgroundColor: colors.primary + '20', 
    borderRadius: SIZES.radiusSm,
    marginLeft: SIZES.xs,
  },
  dayHeaders: { 
    flexDirection: 'row', 
    marginBottom: SIZES.sm,
  },
  dayHeaderCell: {
    width: '14.28%',
    alignItems: 'center',
  },
  dayHeaderText: { 
    fontSize: SIZES.fontXs, 
    fontWeight: '700', 
    color: colors.textMuted,
  },
  weekRow: { 
    flexDirection: 'row',
  },
  dayColumn: { 
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
  },
  dayCircleToday: { backgroundColor: colors.primary, ...SHADOWS.glow },
  dayNumber: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.textPrimary },
  dayNumberToday: { color: colors.background, fontWeight: 'bold' },
  
  // Full Calendar
  fullCalendarGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap',
  },
  calendarDayCell: {
    width: '14.28%',
    aspectRatio: 1,
    padding: 2,
  },
  calendarDayCellInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  calendarDayToday: { backgroundColor: colors.primary, ...SHADOWS.glow },
  calendarDayText: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.textPrimary },
  moodDot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', bottom: 3 },
  
  // Legend
  legend: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: SIZES.md,
    gap: 6,
  },
  legendLabel: { fontSize: SIZES.fontXs, color: colors.textMuted },
  legendBox: { width: 14, height: 14, borderRadius: 3 },
  legendSpacer: { width: SIZES.md },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  
  // Habits
  habitsSection: { paddingHorizontal: SIZES.lg },
  habitsSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.md },
  habitsSectionTitle: { fontSize: SIZES.fontLg, fontWeight: 'bold', color: colors.textPrimary },
  manageButton: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.primary },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  habitIcon: { width: 48, height: 48, borderRadius: SIZES.radiusMd, justifyContent: 'center', alignItems: 'center' },
  habitContent: { flex: 1, marginLeft: SIZES.md },
  habitName: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.textPrimary },
  habitNameCompleted: { textDecorationLine: 'line-through', opacity: 0.6 },
  habitSubtitle: { fontSize: SIZES.fontSm, color: colors.textMuted, marginTop: 2 },
  habitProgress: { marginTop: 4 },
  habitProgressBar: { 
    height: 6, 
    backgroundColor: colors.border, 
    borderRadius: 3, 
    overflow: 'hidden',
    marginBottom: 4,
  },
  habitProgressFill: { height: '100%', borderRadius: 3 },
  habitProgressText: { fontSize: SIZES.fontXs, color: colors.textMuted },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonCompleted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkButtonText: { fontSize: 20, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', paddingVertical: SIZES.xl * 2 },
  emptyEmoji: { fontSize: 48, marginBottom: SIZES.md },
  emptyText: { fontSize: SIZES.fontXl, color: colors.textPrimary, fontWeight: '600' },
  emptySubtext: { fontSize: SIZES.fontMd, color: colors.textMuted, marginTop: SIZES.xs },
  
  // AI Insight
  aiInsightCard: { paddingHorizontal: SIZES.lg, marginTop: SIZES.lg },
  aiInsightGradient: {
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
  },
  aiInsightGlow: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '15',
  },
  aiInsightHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SIZES.sm },
  aiInsightLabel: { fontSize: SIZES.fontXs, fontWeight: '700', color: colors.primary, letterSpacing: 1 },
  aiInsightTitle: { fontSize: SIZES.fontLg, fontWeight: 'bold', color: colors.textPrimary, marginBottom: SIZES.xs },
  aiInsightText: { fontSize: SIZES.fontSm, color: colors.textSecondary, lineHeight: 20 },
  
  // FAB
  fab: {
    position: 'absolute',
    bottom: 100,
    right: SIZES.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    ...SHADOWS.glow,
  },
  fabGradient: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 28 },
  
  // Add Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: SIZES.lg },
  modalContent: { backgroundColor: colors.cardBackground, borderRadius: SIZES.radiusXl, padding: SIZES.lg, width: '100%', maxWidth: 340 },
  modalTitle: { fontSize: SIZES.fontXl, fontWeight: 'bold', color: colors.textPrimary, marginBottom: SIZES.md },
  input: {
    backgroundColor: colors.background,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    fontSize: SIZES.fontLg,
    color: colors.textPrimary,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  styleLabel: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.textSecondary, marginBottom: SIZES.sm },
  styleScrollView: { marginBottom: SIZES.md },
  styleScrollContent: { paddingRight: SIZES.md, gap: SIZES.sm, flexDirection: 'row' },
  styleOption: { padding: 4, borderRadius: SIZES.radiusMd, borderWidth: 2, borderColor: 'transparent' },
  styleIcon: { width: 44, height: 44, borderRadius: SIZES.radiusSm, justifyContent: 'center', alignItems: 'center' },
  goalInputContainer: { marginBottom: SIZES.md },
  goalInput: {
    backgroundColor: colors.background,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    fontSize: SIZES.fontLg,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
  },
  modalButtons: { flexDirection: 'row', gap: SIZES.sm },
  cancelButton: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  cancelButtonText: { color: colors.textSecondary, fontSize: SIZES.fontMd, fontWeight: '600' },
  saveButton: { flex: 1, borderRadius: SIZES.radiusMd, overflow: 'hidden' },
  saveButtonGradient: { padding: SIZES.md, alignItems: 'center' },
  saveButtonText: { color: colors.background, fontSize: SIZES.fontMd, fontWeight: '600' },
  
  // Manage Modal
  manageModalContainer: { flex: 1 },
  manageModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xl,
    paddingBottom: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  manageModalTitle: { fontSize: SIZES.fontXl, fontWeight: 'bold', color: colors.textPrimary },
  manageModalClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  manageModalScroll: { flex: 1, padding: SIZES.lg },
  emptyManage: { alignItems: 'center', paddingVertical: SIZES.xl * 2 },
  emptyManageText: { fontSize: SIZES.fontMd, color: colors.textMuted, marginTop: SIZES.md },
  manageHabitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  manageHabitIcon: { width: 48, height: 48, borderRadius: SIZES.radiusMd, justifyContent: 'center', alignItems: 'center' },
  manageHabitContent: { flex: 1, marginLeft: SIZES.md },
  manageHabitName: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.textPrimary },
  manageHabitStreak: { fontSize: SIZES.fontSm, color: colors.textMuted, marginTop: 2 },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ef4444' + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    paddingVertical: SIZES.lg,
    marginTop: SIZES.md,
    borderWidth: 2,
    borderColor: colors.primary + '30',
    borderRadius: SIZES.radiusLg,
    borderStyle: 'dashed',
  },
  addMoreText: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.primary },
  
  // Day Detail Modal
  dayDetailContent: {
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusXl,
    padding: SIZES.lg,
    width: '100%',
    maxWidth: 360,
    maxHeight: '80%',
  },
  dayDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  dayDetailTitle: { fontSize: SIZES.fontLg, fontWeight: 'bold', color: colors.textPrimary },
  dayMoodSection: { marginBottom: SIZES.lg },
  daySectionTitle: { fontSize: SIZES.fontSm, fontWeight: '700', color: colors.textMuted, marginBottom: SIZES.sm, letterSpacing: 0.5 },
  dayMoodCard: { flexDirection: 'row', alignItems: 'flex-start' },
  dayMoodIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: SIZES.md },
  dayMoodContent: { flex: 1 },
  dayMoodLabel: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.textPrimary },
  dayMoodNote: { fontSize: SIZES.fontSm, color: colors.textSecondary, marginTop: 4 },
  dayMoodTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SIZES.sm },
  dayMoodTag: { backgroundColor: colors.primary + '15', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  dayMoodTagText: { fontSize: SIZES.fontXs, color: colors.primary, fontWeight: '500' },
  noDataText: { fontSize: SIZES.fontSm, color: colors.textMuted, fontStyle: 'italic' },
  dayHabitsSection: { marginBottom: SIZES.lg },
  dayHabitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayHabitIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: SIZES.sm },
  dayHabitName: { flex: 1, fontSize: SIZES.fontMd, color: colors.textPrimary },
  dayHabitCompleted: { textDecorationLine: 'line-through', color: colors.textMuted },
  dayDetailClose: {
    backgroundColor: colors.primary,
    borderRadius: SIZES.radiusMd,
    paddingVertical: SIZES.md,
    alignItems: 'center',
  },
  dayDetailCloseText: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.background },
  
  // Tracking Modal
  trackingModalContent: {
    backgroundColor: colors.cardBackground,
    borderRadius: SIZES.radiusXl,
    padding: SIZES.xl,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  trackingHeader: { alignItems: 'center', marginBottom: SIZES.lg },
  trackingIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  trackingTitle: { fontSize: SIZES.fontXl, fontWeight: 'bold', color: colors.textPrimary, textAlign: 'center' },
  trackingSubtitle: { fontSize: SIZES.fontSm, color: colors.textMuted, marginTop: 4 },
  trackingProgressContainer: { position: 'relative', marginBottom: SIZES.lg },
  trackingProgressRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackingProgressFill: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackingProgressValue: { fontSize: 36, fontWeight: 'bold', color: colors.textPrimary },
  trackingProgressUnit: { fontSize: SIZES.fontSm, color: colors.textMuted },
  trackingCompleteBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
  },
  trackingBarContainer: { width: '100%', marginBottom: SIZES.lg },
  trackingBar: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: SIZES.xs,
  },
  trackingBarFill: { height: '100%', borderRadius: 4 },
  trackingBarText: { fontSize: SIZES.fontXs, color: colors.textMuted, textAlign: 'center' },
  trackingControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: SIZES.lg,
  },
  trackingButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackingButtonMinus: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trackingButtonPlus: {},
  trackingQuickButtons: { flexDirection: 'row', gap: SIZES.sm },
  trackingQuickButton: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    backgroundColor: colors.background,
    borderRadius: SIZES.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trackingQuickText: { fontSize: SIZES.fontSm, fontWeight: '600', color: colors.textPrimary },
  trackingActions: { flexDirection: 'row', gap: SIZES.sm, width: '100%' },
  trackingCancelButton: {
    flex: 1,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  trackingCancelText: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.textSecondary },
  trackingSaveButton: {
    flex: 1,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
  },
  trackingSaveText: { fontSize: SIZES.fontMd, fontWeight: '600', color: colors.background },
});