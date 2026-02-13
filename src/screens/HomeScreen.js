// HomeScreen.js
// Beautiful home screen with AI affirmations matching prototype design

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Modal,
  Share,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../utils/ThemeContext";
import { SIZES, SHADOWS } from "../utils/theme";
import { generateAffirmation, isApiKeyConfigured } from "../services/openai";
import {
  loadInterstitialAd,
  showInterstitialAd,
  shouldShowInterstitial,
} from "../services/ads";
import AdBanner from "../components/BannerAd";

const HABITS_STORAGE_KEY = "@mindflow_habits";
const HABITS_HISTORY_KEY = "@mindflow_habits_history";
const AFFIRMATION_STORAGE_KEY = "@mindflow_daily_affirmation";
const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function HomeScreen({ navigation }) {
  const { colors, isDarkMode } = useTheme();

  const [greeting, setGreeting] = useState("");
  const [affirmation, setAffirmation] = useState("");
  const [isLoadingAffirmation, setIsLoadingAffirmation] = useState(true);
  const [habitsCompleted, setHabitsCompleted] = useState(0);
  const [totalHabits, setTotalHabits] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [affirmationCount, setAffirmationCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const FREE_AFFIRMATION_LIMIT = 3;

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    loadData();
    loadInterstitialAd();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    await Promise.all([
      loadTodaysAffirmation(),
      loadHabitsProgress(),
      loadPremiumStatus(),
    ]);
  };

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
      await getNewAffirmation(true);
    } catch (error) {
      console.log("Error loading affirmation:", error);
      setIsLoadingAffirmation(false);
    }
  };

  const loadHabitsProgress = async () => {
    try {
      const savedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      const savedHistory = await AsyncStorage.getItem(HABITS_HISTORY_KEY);

      if (savedHabits) {
        const habits = JSON.parse(savedHabits);
        const today = new Date().toDateString();
        const completed = habits.filter(
          (h) => h.completed && h.lastCompleted === today
        ).length;
        setHabitsCompleted(completed);
        setTotalHabits(habits.length);
      }

      // Calculate streak from history
      if (savedHistory) {
        const history = JSON.parse(savedHistory);
        let streak = 0;
        for (let i = 0; i < 90; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toDateString();
          const dayData = history[dateStr];
          if (
            dayData &&
            dayData.completed === dayData.total &&
            dayData.total > 0
          ) {
            streak++;
          } else if (i > 0) {
            break;
          }
        }
        setCurrentStreak(streak);
      }
    } catch (error) {
      console.log("Error loading habits:", error);
    }
  };

  const getNewAffirmation = async (isInitialLoad = false) => {
    if (
      !isInitialLoad &&
      !isPremium &&
      affirmationCount >= FREE_AFFIRMATION_LIMIT
    ) {
      setShowUpgradeModal(true);
      return;
    }

    setIsLoadingAffirmation(true);

    try {
      const newAffirmation = await generateAffirmation();
      const newCount = isInitialLoad ? 1 : affirmationCount + 1;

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

      if (!isInitialLoad && !isPremium && shouldShowInterstitial()) {
        showInterstitialAd();
      }
    } catch (error) {
      console.log("Error getting affirmation:", error);
    } finally {
      setIsLoadingAffirmation(false);
    }
  };

  // Share affirmation
  const handleShare = async () => {
    if (!affirmation) return;

    try {
      await Share.share({
        message: `✨ My Daily Affirmation from MindFlow:\n\n"${affirmation}"\n\n🌱 Start your mindfulness journey today!`,
      });
    } catch (error) {
      console.log("Error sharing:", error);
    }
  };

  // Handle upgrade action
  const handleUpgrade = () => {
    setShowUpgradeModal(false);
    navigation.navigate("Settings");
  };

  const styles = createStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.greeting}>{greeting}</Text>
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
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <Text style={styles.statNumber}>
              {habitsCompleted}
              <Text style={styles.statDivider}>/</Text>
              {totalHabits}
            </Text>
          </View>
        </View>

        {/* Affirmation Card */}
        <View style={styles.affirmationContainer}>
          <LinearGradient
            colors={
              isDarkMode
                ? ["#1c2e28", "#15201d"]
                : [colors.primary + "15", colors.primary + "05"]
            }
            style={styles.affirmationCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Decorative glow */}
            <View style={styles.glowDecoration} />

            <View style={styles.affirmationHeader}>
              <View style={styles.dailyInsightBadge}>
                <Text style={styles.dailyInsightText}>DAILY INSIGHT</Text>
              </View>
              {!isPremium && (
                <Text style={styles.affirmationCounter}>
                  {Math.max(0, FREE_AFFIRMATION_LIMIT - affirmationCount)} left
                </Text>
              )}
            </View>

            {/* Quote marks */}
            <Text style={styles.quoteMarkLeft}>"</Text>

            {isLoadingAffirmation ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator color={colors.primary} size="large" />
                <Text style={styles.loaderText}>
                  Generating your affirmation...
                </Text>
              </View>
            ) : (
              <Text style={styles.affirmationText}>{affirmation}</Text>
            )}

            <Text style={styles.quoteMarkRight}>"</Text>

            {/* Action buttons */}
            <View style={styles.affirmationActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleShare}
              >
                <Ionicons
                  name="share-outline"
                  size={20}
                  color={colors.textSecondary}
                />
                <Text style={styles.actionButtonText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.regenerateButton]}
                onPress={() => getNewAffirmation(false)}
                disabled={isLoadingAffirmation}
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color={colors.textSecondary}
                  style={isLoadingAffirmation && { opacity: 0.5 }}
                />
                <Text style={styles.actionButtonText}>Regenerate</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate("Habits")}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: "#8b5cf6" + "20" },
              ]}
            >
              <Ionicons name="body" size={24} color="#8b5cf6" />
            </View>
            <View style={styles.quickActionContent}>
              <Text style={styles.quickActionTitle}>Complete Habits</Text>
              <Text style={styles.quickActionSubtitle}>
                {totalHabits - habitsCompleted} remaining today
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate("Mood")}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: colors.primary + "20" },
              ]}
            >
              <Ionicons name="happy" size={24} color={colors.primary} />
            </View>
            <View style={styles.quickActionContent}>
              <Text style={styles.quickActionTitle}>Log Your Mood</Text>
              <Text style={styles.quickActionSubtitle}>
                How are you feeling?
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate("Sounds")}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: "#6366f1" + "20" },
              ]}
            >
              <Ionicons name="moon" size={24} color="#6366f1" />
            </View>
            <View style={styles.quickActionContent}>
              <Text style={styles.quickActionTitle}>Sleep Sounds</Text>
              <Text style={styles.quickActionSubtitle}>Relax and unwind</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* AI Insight Card */}
        <View style={styles.aiInsightCard}>
          <LinearGradient
            colors={
              isDarkMode ? ["#1c2e28", "#15201d"] : ["#f0fdf4", "#ecfdf5"]
            }
            style={styles.aiInsightGradient}
          >
            <View style={styles.aiInsightGlow} />
            <View style={styles.aiInsightContent}>
              <View style={styles.aiInsightHeader}>
                <Ionicons name="sparkles" size={14} color={colors.primary} />
                <Text style={styles.aiInsightLabel}>MINDFLOW AI</Text>
              </View>
              <Text style={styles.aiInsightTitle}>
                {currentStreak > 0
                  ? `Great job maintaining your streak!`
                  : "Start building your streak today!"}
              </Text>
              <Text style={styles.aiInsightText}>
                {currentStreak > 0
                  ? `Consistency is key to mindfulness. You're on a ${currentStreak} day streak!`
                  : "Complete all your habits today to start your streak."}
              </Text>
            </View>
          </LinearGradient>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <AdBanner />

      {/* Upgrade Modal */}
      <Modal
        visible={showUpgradeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUpgradeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={
                isDarkMode ? ["#1c2e28", "#162e26"] : ["#ffffff", "#f8fafc"]
              }
              style={styles.modalGradient}
            >
              {/* Close button */}
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowUpgradeModal(false)}
              >
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>

              {/* Icon */}
              <View style={styles.modalIconContainer}>
                <LinearGradient
                  colors={[colors.primary + "40", colors.primary + "20"]}
                  style={styles.modalIcon}
                >
                  <Ionicons name="sparkles" size={40} color={colors.primary} />
                </LinearGradient>
              </View>

              {/* Title */}
              <Text style={styles.modalTitle}>Daily Limit Reached</Text>

              {/* Description */}
              <Text style={styles.modalDescription}>
                You've used all {FREE_AFFIRMATION_LIMIT} free affirmations for
                today. Upgrade to Premium for unlimited daily insights!
              </Text>

              {/* Features */}
              <View style={styles.modalFeatures}>
                <View style={styles.modalFeatureRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.modalFeatureText}>
                    Unlimited daily affirmations
                  </Text>
                </View>
                <View style={styles.modalFeatureRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.modalFeatureText}>Remove all ads</Text>
                </View>
                <View style={styles.modalFeatureRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.modalFeatureText}>
                    Unlock all sleep sounds
                  </Text>
                </View>
              </View>

              {/* Upgrade Button */}
              <TouchableOpacity
                style={styles.modalUpgradeButton}
                onPress={handleUpgrade}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  style={styles.modalUpgradeGradient}
                >
                  <Text style={styles.modalUpgradeText}>
                    Upgrade to Premium
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={colors.background}
                  />
                </LinearGradient>
              </TouchableOpacity>

              {/* Maybe Later */}
              <TouchableOpacity
                style={styles.modalLaterButton}
                onPress={() => setShowUpgradeModal(false)}
              >
                <Text style={styles.modalLaterText}>Maybe Later</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors, isDarkMode) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.lg,
      paddingTop: SIZES.xl,
      paddingBottom: SIZES.md,
    },
    welcomeText: {
      fontSize: SIZES.fontMd,
      color: colors.textMuted,
      fontWeight: "500",
    },
    greeting: {
      fontSize: SIZES.fontXxl,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginTop: 2,
    },
    profileButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      overflow: "hidden",
    },
    profileGradient: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 2,
      borderColor: colors.primary + "30",
      borderRadius: 22,
    },
    statsRow: {
      flexDirection: "row",
      paddingHorizontal: SIZES.lg,
      gap: SIZES.md,
      marginBottom: SIZES.lg,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.lg,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...SHADOWS.small,
    },
    statIconRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: SIZES.sm,
    },
    statLabel: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      fontWeight: "500",
    },
    statNumber: {
      fontSize: 32,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    statUnit: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      fontWeight: "500",
    },
    statDivider: {
      color: colors.textMuted,
    },
    affirmationContainer: {
      paddingHorizontal: SIZES.lg,
      marginBottom: SIZES.lg,
    },
    affirmationCard: {
      borderRadius: SIZES.radiusXl,
      padding: SIZES.lg,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      position: "relative",
    },
    glowDecoration: {
      position: "absolute",
      top: -20,
      right: -20,
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.primary + "10",
    },
    affirmationHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SIZES.md,
    },
    dailyInsightBadge: {
      backgroundColor: colors.primary + "20",
      paddingHorizontal: SIZES.sm,
      paddingVertical: 4,
      borderRadius: SIZES.radiusFull,
      borderWidth: 1,
      borderColor: colors.primary + "30",
    },
    dailyInsightText: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.primary,
      letterSpacing: 1,
    },
    affirmationCounter: {
      fontSize: SIZES.fontXs,
      color: colors.textMuted,
    },
    quoteMarkLeft: {
      fontSize: 48,
      color: colors.primary + "20",
      fontFamily: "serif",
      position: "absolute",
      top: 40,
      left: 10,
    },
    quoteMarkRight: {
      fontSize: 48,
      color: colors.primary + "20",
      fontFamily: "serif",
      position: "absolute",
      bottom: 60,
      right: 10,
    },
    affirmationText: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
      textAlign: "center",
      lineHeight: 30,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.lg,
    },
    loaderContainer: {
      alignItems: "center",
      paddingVertical: SIZES.xl,
    },
    loaderText: {
      color: colors.textMuted,
      marginTop: SIZES.sm,
      fontSize: SIZES.fontSm,
    },
    affirmationActions: {
      flexDirection: "row",
      justifyContent: "center",
      gap: SIZES.md,
      marginTop: SIZES.md,
      paddingTop: SIZES.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.surface,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusMd,
    },
    regenerateButton: {},
    actionButtonText: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      fontWeight: "500",
    },
    quickActionsSection: {
      paddingHorizontal: SIZES.lg,
      marginBottom: SIZES.lg,
    },
    sectionTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: SIZES.md,
    },
    quickActionCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.md,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    quickActionIcon: {
      width: 48,
      height: 48,
      borderRadius: SIZES.radiusMd,
      justifyContent: "center",
      alignItems: "center",
    },
    quickActionContent: {
      flex: 1,
      marginLeft: SIZES.md,
    },
    quickActionTitle: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    quickActionSubtitle: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginTop: 2,
    },
    aiInsightCard: {
      paddingHorizontal: SIZES.lg,
    },
    aiInsightGradient: {
      borderRadius: SIZES.radiusLg,
      padding: SIZES.lg,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      position: "relative",
    },
    aiInsightGlow: {
      position: "absolute",
      top: -30,
      right: -30,
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary + "15",
    },
    aiInsightContent: {
      position: "relative",
      zIndex: 1,
    },
    aiInsightHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: SIZES.sm,
    },
    aiInsightLabel: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.primary,
      letterSpacing: 1,
    },
    aiInsightTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: SIZES.xs,
    },
    aiInsightText: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    // Modal styles
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.7)",
      justifyContent: "center",
      alignItems: "center",
      padding: SIZES.lg,
    },
    modalContent: {
      width: "100%",
      maxWidth: 340,
      borderRadius: SIZES.radiusXl,
      overflow: "hidden",
    },
    modalGradient: {
      padding: SIZES.xl,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: SIZES.radiusXl,
    },
    modalCloseButton: {
      position: "absolute",
      top: SIZES.md,
      right: SIZES.md,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
    },
    modalIconContainer: {
      marginBottom: SIZES.lg,
    },
    modalIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: "center",
      alignItems: "center",
    },
    modalTitle: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: SIZES.sm,
      textAlign: "center",
    },
    modalDescription: {
      fontSize: SIZES.fontMd,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 22,
      marginBottom: SIZES.lg,
    },
    modalFeatures: {
      width: "100%",
      marginBottom: SIZES.lg,
    },
    modalFeatureRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SIZES.sm,
      marginBottom: SIZES.sm,
    },
    modalFeatureText: {
      fontSize: SIZES.fontSm,
      color: colors.textPrimary,
    },
    modalUpgradeButton: {
      width: "100%",
      borderRadius: SIZES.radiusMd,
      overflow: "hidden",
      marginBottom: SIZES.md,
    },
    modalUpgradeGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SIZES.sm,
      paddingVertical: SIZES.md,
    },
    modalUpgradeText: {
      fontSize: SIZES.fontMd,
      fontWeight: "bold",
      color: colors.background,
    },
    modalLaterButton: {
      paddingVertical: SIZES.sm,
    },
    modalLaterText: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
    },
  });
