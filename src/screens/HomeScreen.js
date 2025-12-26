// HomeScreen.js
// Main screen with AI affirmations and AdMob ads integration

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { COLORS, SIZES } from "../utils/theme";
import { generateAffirmation, isApiKeyConfigured } from "../services/openai";
import {
  loadInterstitialAd,
  showInterstitialAd,
  shouldShowInterstitial,
} from "../services/ads";
import AdBanner from "../components/BannerAd";

// Storage keys
const HABITS_STORAGE_KEY = "@mindflow_habits";
const AFFIRMATION_STORAGE_KEY = "@mindflow_daily_affirmation";
const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function HomeScreen({ navigation }) {
  // ============================================
  // STATE VARIABLES
  // ============================================

  const [greeting, setGreeting] = useState("");
  const [affirmation, setAffirmation] = useState("");
  const [isLoadingAffirmation, setIsLoadingAffirmation] = useState(true);
  const [habitsCompleted, setHabitsCompleted] = useState(0);
  const [totalHabits, setTotalHabits] = useState(0);
  const [affirmationCount, setAffirmationCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);

  // Free users get 3 affirmations per day
  const FREE_AFFIRMATION_LIMIT = 3;

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting("Good Morning");
    } else if (hour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }

    // Load data
    loadTodaysAffirmation();
    loadHabitsProgress();
    loadPremiumStatus();

    // Pre-load interstitial ad
    loadInterstitialAd();
  }, []);

  // Reload habits and premium status when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadHabitsProgress();
      loadPremiumStatus();
    });
    return unsubscribe;
  }, [navigation]);

  // ============================================
  // DATA LOADING FUNCTIONS
  // ============================================

  const loadPremiumStatus = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const settings = JSON.parse(saved);
        setIsPremium(settings.isPremium || false);
      }
    } catch (error) {
      console.log("Error loading premium status:", error);
    }
  };

  const loadTodaysAffirmation = async () => {
    try {
      const saved = await AsyncStorage.getItem(AFFIRMATION_STORAGE_KEY);
      const today = new Date().toDateString();

      if (saved) {
        const data = JSON.parse(saved);

        if (data.date === today) {
          setAffirmation(data.affirmation);
          setAffirmationCount(data.count || 0);
          setIsLoadingAffirmation(false);
          return;
        }
      }

      // New day - generate fresh affirmation
      await getNewAffirmation(true);
    } catch (error) {
      console.log("Error loading affirmation:", error);
      setIsLoadingAffirmation(false);
    }
  };

  const loadHabitsProgress = async () => {
    try {
      const saved = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (saved) {
        const habits = JSON.parse(saved);
        const today = new Date().toDateString();

        const completed = habits.filter(
          (h) => h.completed && h.lastCompleted === today
        ).length;

        setHabitsCompleted(completed);
        setTotalHabits(habits.length);
      }
    } catch (error) {
      console.log("Error loading habits:", error);
    }
  };

  // ============================================
  // AFFIRMATION FUNCTIONS
  // ============================================

  const getNewAffirmation = async (isInitialLoad = false) => {
    // Check limit for free users
    if (
      !isInitialLoad &&
      !isPremium &&
      affirmationCount >= FREE_AFFIRMATION_LIMIT
    ) {
      navigation.navigate("Settings");
      return;
    }

    setIsLoadingAffirmation(true);

    try {
      const newAffirmation = await generateAffirmation();
      const newCount = isInitialLoad ? 1 : affirmationCount + 1;

      // Save to storage
      const today = new Date().toDateString();
      await AsyncStorage.setItem(
        AFFIRMATION_STORAGE_KEY,
        JSON.stringify({
          date: today,
          affirmation: newAffirmation,
          count: newCount,
        })
      );

      setAffirmation(newAffirmation);
      setAffirmationCount(newCount);

      // Show interstitial ad every 3 affirmations (only for free users)
      if (!isInitialLoad && !isPremium && shouldShowInterstitial()) {
        showInterstitialAd();
      }
    } catch (error) {
      console.log("Error getting affirmation:", error);
    } finally {
      setIsLoadingAffirmation(false);
    }
  };

  const remainingAffirmations = isPremium
    ? "∞"
    : Math.max(0, FREE_AFFIRMATION_LIMIT - affirmationCount);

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
        {/* Header with Greeting */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting} 👋</Text>
          <Text style={styles.subtitle}>Let's make today amazing</Text>
        </View>

        {/* Affirmation Card */}
        <View style={styles.affirmationCard}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryDark]}
            style={styles.gradientCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.affirmationHeader}>
              <Text style={styles.affirmationLabel}>
                ✨ Today's Affirmation
              </Text>
              {!isPremium && (
                <Text style={styles.affirmationCounter}>
                  {remainingAffirmations} left today
                </Text>
              )}
            </View>

            {isLoadingAffirmation ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator color="#fff" size="large" />
                <Text style={styles.loaderText}>
                  Generating your affirmation...
                </Text>
              </View>
            ) : (
              <Text style={styles.affirmationText}>{affirmation}</Text>
            )}

            <TouchableOpacity
              style={[
                styles.newAffirmationBtn,
                !isPremium &&
                  affirmationCount >= FREE_AFFIRMATION_LIMIT &&
                  styles.btnDisabled,
              ]}
              onPress={() => getNewAffirmation(false)}
              disabled={isLoadingAffirmation}
            >
              <Text style={styles.newAffirmationBtnText}>
                {isLoadingAffirmation
                  ? "Loading..."
                  : !isPremium && affirmationCount >= FREE_AFFIRMATION_LIMIT
                  ? "🔒 Upgrade for More"
                  : "🔄 New Affirmation"}
              </Text>
            </TouchableOpacity>

            {!isApiKeyConfigured() && (
              <Text style={styles.apiWarning}>
                ⚠️ Add your OpenAI API key in services/openai.js
              </Text>
            )}
          </LinearGradient>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate("Habits")}
          >
            <View
              style={[
                styles.progressCircle,
                habitsCompleted === totalHabits &&
                  totalHabits > 0 &&
                  styles.progressComplete,
              ]}
            >
              <Text style={styles.progressText}>
                {totalHabits > 0 ? `${habitsCompleted}/${totalHabits}` : "0"}
              </Text>
            </View>
            <Text style={styles.statLabel}>Habits Done</Text>
            <Text style={styles.statSubLabel}>
              {habitsCompleted === totalHabits && totalHabits > 0
                ? "🎉 All done!"
                : "Tap to view all"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => navigation.navigate("Mood")}
          >
            <Text style={styles.moodEmoji}>😊</Text>
            <Text style={styles.statLabel}>How are you?</Text>
            <Text style={styles.statSubLabel}>Log your mood</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate("Sounds")}
          >
            <Text style={styles.actionEmoji}>🎵</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Sleep Sounds</Text>
              <Text style={styles.actionSubtitle}>
                Relax with ambient sounds
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate("Habits")}
          >
            <Text style={styles.actionEmoji}>✅</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Complete a Habit</Text>
              <Text style={styles.actionSubtitle}>Keep your streak going</Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Motivational Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            "Small steps every day lead to big changes."
          </Text>
        </View>
      </ScrollView>

      {/* Banner Ad at bottom (hidden for premium users) */}
      <AdBanner />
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
    paddingBottom: 150, // Extra space for banner ad
  },

  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xl,
    paddingBottom: SIZES.md,
  },
  greeting: {
    fontSize: SIZES.fontTitle,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: SIZES.fontLg,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  affirmationCard: {
    marginHorizontal: SIZES.lg,
    marginVertical: SIZES.md,
    borderRadius: SIZES.radiusLg,
    overflow: "hidden",
  },
  gradientCard: {
    padding: SIZES.lg,
  },
  affirmationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  affirmationLabel: {
    fontSize: SIZES.fontMd,
    color: "rgba(255,255,255,0.8)",
  },
  affirmationCounter: {
    fontSize: SIZES.fontSm,
    color: "rgba(255,255,255,0.6)",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: SIZES.sm,
    paddingVertical: 2,
    borderRadius: SIZES.radiusSm,
  },
  affirmationText: {
    fontSize: SIZES.fontXl,
    color: COLORS.textPrimary,
    lineHeight: 28,
    fontWeight: "500",
    minHeight: 60,
  },
  loaderContainer: {
    alignItems: "center",
    paddingVertical: SIZES.lg,
  },
  loaderText: {
    color: "rgba(255,255,255,0.8)",
    marginTop: SIZES.sm,
    fontSize: SIZES.fontSm,
  },
  newAffirmationBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignSelf: "flex-start",
    marginTop: SIZES.md,
  },
  btnDisabled: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  newAffirmationBtnText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMd,
    fontWeight: "600",
  },
  apiWarning: {
    color: COLORS.warning,
    fontSize: SIZES.fontSm,
    marginTop: SIZES.md,
    textAlign: "center",
  },

  statsRow: {
    flexDirection: "row",
    paddingHorizontal: SIZES.lg,
    gap: SIZES.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    alignItems: "center",
  },
  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  progressComplete: {
    backgroundColor: COLORS.success,
  },
  progressText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: "bold",
  },
  moodEmoji: {
    fontSize: 40,
    marginBottom: SIZES.sm,
  },
  statLabel: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMd,
    fontWeight: "600",
  },
  statSubLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSm,
    marginTop: SIZES.xs,
  },

  quickActions: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.lg,
  },
  sectionTitle: {
    fontSize: SIZES.fontXl,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: SIZES.md,
  },
  actionCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  actionEmoji: {
    fontSize: 28,
    marginRight: SIZES.md,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: "600",
  },
  actionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSm,
    marginTop: 2,
  },
  actionArrow: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontXl,
  },

  footer: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.xl,
    alignItems: "center",
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontSm,
    fontStyle: "italic",
  },
});
