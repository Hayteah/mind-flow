// SettingsScreen.js
// Beautiful settings screen matching prototype design

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../utils/ThemeContext";
import { SIZES, SHADOWS } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function SettingsScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [isPremium, setIsPremium] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const settings = JSON.parse(saved);
        setIsPremium(settings.isPremium || false);
        setNotifications(settings.notifications !== false);
        setSoundEffects(settings.soundEffects !== false);
        setHapticFeedback(settings.hapticFeedback || false);
      }
    } catch (error) {
      console.log("Error loading settings:", error);
    }
  };

  const saveSettings = async (key, value) => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      const settings = saved ? JSON.parse(saved) : {};
      settings[key] = value;
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.log("Error saving settings:", error);
    }
  };

  const handlePurchase = () => {
    Alert.alert(
      "MindFlow Premium",
      "Remove ads, unlock all sounds & track unlimited habits.\n\nPrice: $2.99/month",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Subscribe",
          onPress: async () => {
            setIsLoading(true);
            setTimeout(async () => {
              setIsPremium(true);
              await saveSettings("isPremium", true);
              setIsLoading(false);
              Alert.alert("Success! 🎉", "Welcome to MindFlow Premium!");
            }, 1500);
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will delete all your data. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const keysToRemove = [
                "@mindflow_habits",
                "@mindflow_habits_history",
                "@mindflow_moods",
                "@mindflow_settings",
                "@mindflow_daily_affirmation",
                "@mindflow_theme",
                "@mindflow_onboarding_complete",
              ];
              await AsyncStorage.multiRemove(keysToRemove);
              await AsyncStorage.clear();
              setIsPremium(false);
              setNotifications(true);
              Alert.alert("Done", "All data has been cleared.");
            } catch (error) {
              console.log("Error:", error);
            }
          },
        },
      ]
    );
  };

  const styles = createStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={colors.textMuted} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Premium Banner */}
        {!isPremium && (
          <View style={styles.premiumBanner}>
            <LinearGradient
              colors={
                isDarkMode ? ["#1c2e28", "#0f1513"] : ["#ecfdf5", "#d1fae5"]
              }
              style={styles.premiumGradient}
            >
              <View style={styles.premiumGlow} />
              <View style={styles.premiumContent}>
                <Text style={styles.premiumTitle}>
                  MindFlow{" "}
                  <Text style={{ color: colors.primary }}>Premium</Text>
                </Text>
                <Text style={styles.premiumDesc}>
                  Remove ads, unlock sleep sounds & track unlimited habits.
                </Text>
                <TouchableOpacity
                  style={styles.upgradeButton}
                  onPress={handlePurchase}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.upgradeGradient}
                  >
                    <Text style={styles.upgradeText}>Upgrade Now</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color={colors.background}
                    />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APPEARANCE</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <Ionicons name="moon" size={18} color={colors.primary} />
                </View>
                <Text style={styles.settingLabel}>Dark Mode</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#6b7280" + "20" },
                  ]}
                >
                  <Ionicons name="text" size={18} color="#6b7280" />
                </View>
                <Text style={styles.settingLabel}>Text Size</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.settingValue}>Default</Text>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.textMuted}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>
          <View style={styles.sectionCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#f87171" + "20" },
                  ]}
                >
                  <Ionicons name="notifications" size={18} color="#f87171" />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Daily Reminder</Text>
                  <Text style={styles.settingSubtitle}>08:00 AM</Text>
                </View>
              </View>
              <Switch
                value={notifications}
                onValueChange={(val) => {
                  setNotifications(val);
                  saveSettings("notifications", val);
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#818cf8" + "20" },
                  ]}
                >
                  <Ionicons name="volume-high" size={18} color="#818cf8" />
                </View>
                <Text style={styles.settingLabel}>Sound Effects</Text>
              </View>
              <Switch
                value={soundEffects}
                onValueChange={(val) => {
                  setSoundEffects(val);
                  saveSettings("soundEffects", val);
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#fb923c" + "20" },
                  ]}
                >
                  <Ionicons name="phone-portrait" size={18} color="#fb923c" />
                </View>
                <Text style={styles.settingLabel}>Haptic Feedback</Text>
              </View>
              <Switch
                value={hapticFeedback}
                onValueChange={(val) => {
                  setHapticFeedback(val);
                  saveSettings("hapticFeedback", val);
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>
          <View style={styles.sectionCard}>
            <TouchableOpacity style={styles.linkRow}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#3b82f6" + "20" },
                  ]}
                >
                  <Ionicons name="help-circle" size={18} color="#3b82f6" />
                </View>
                <Text style={styles.settingLabel}>Help Center</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkRow}>
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#14b8a6" + "20" },
                  ]}
                >
                  <Ionicons name="lock-closed" size={18} color="#14b8a6" />
                </View>
                <Text style={styles.settingLabel}>Privacy Policy</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.linkRow, { borderBottomWidth: 0 }]}
            >
              <View style={styles.settingLeft}>
                <View
                  style={[
                    styles.settingIcon,
                    { backgroundColor: "#a855f7" + "20" },
                  ]}
                >
                  <Ionicons name="star" size={18} color="#a855f7" />
                </View>
                <Text style={styles.settingLabel}>Rate MindFlow</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleClearData}
          >
            <Text style={styles.logoutText}>Clear All Data</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>MindFlow v2.4.1 (Build 204)</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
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
      paddingTop: SIZES.lg,
      paddingBottom: SIZES.sm,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: "center",
      alignItems: "center",
    },
    headerTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    profileSection: { alignItems: "center", paddingVertical: SIZES.lg },
    avatarContainer: { position: "relative", marginBottom: SIZES.md },
    avatar: {
      width: 96,
      height: 96,
      borderRadius: 48,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 3,
      borderColor: colors.primary + "30",
    },
    editAvatarButton: {
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 2,
      borderColor: colors.background,
    },
    profileName: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    profileEmail: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginTop: 2,
    },
    planBadge: {
      marginTop: SIZES.sm,
      backgroundColor: colors.cardBackground,
      paddingHorizontal: SIZES.md,
      paddingVertical: 4,
      borderRadius: SIZES.radiusFull,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    planText: {
      fontSize: SIZES.fontXs,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    premiumBanner: {
      marginHorizontal: SIZES.lg,
      marginBottom: SIZES.lg,
      borderRadius: SIZES.radiusXl,
      overflow: "hidden",
    },
    premiumGradient: {
      padding: SIZES.lg,
      position: "relative",
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: SIZES.radiusXl,
    },
    premiumGlow: {
      position: "absolute",
      top: -20,
      right: -20,
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.primary + "15",
    },
    premiumContent: { position: "relative", zIndex: 1 },
    premiumTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: 4,
    },
    premiumDesc: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginBottom: SIZES.md,
    },
    upgradeButton: {
      borderRadius: SIZES.radiusMd,
      overflow: "hidden",
      alignSelf: "flex-start",
    },
    upgradeGradient: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
    },
    upgradeText: {
      fontSize: SIZES.fontSm,
      fontWeight: "bold",
      color: colors.background,
    },
    section: { marginBottom: SIZES.lg },
    sectionTitle: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.textMuted,
      letterSpacing: 1,
      marginBottom: SIZES.sm,
      marginLeft: SIZES.lg,
    },
    sectionCard: {
      marginHorizontal: SIZES.lg,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    linkRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    settingLeft: { flexDirection: "row", alignItems: "center", gap: SIZES.sm },
    settingIcon: {
      width: 32,
      height: 32,
      borderRadius: SIZES.radiusSm,
      justifyContent: "center",
      alignItems: "center",
    },
    settingLabel: {
      fontSize: SIZES.fontMd,
      fontWeight: "500",
      color: colors.textPrimary,
    },
    settingSubtitle: {
      fontSize: SIZES.fontXs,
      color: colors.textMuted,
      marginTop: 1,
    },
    settingRight: { flexDirection: "row", alignItems: "center", gap: 4 },
    settingValue: { fontSize: SIZES.fontSm, color: colors.textMuted },
    actionsSection: { paddingHorizontal: SIZES.lg, alignItems: "center" },
    logoutButton: {
      width: "100%",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      paddingVertical: SIZES.md,
      alignItems: "center",
      marginBottom: SIZES.lg,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    logoutText: { fontSize: SIZES.fontMd, fontWeight: "600", color: "#ef4444" },
    versionText: { fontSize: SIZES.fontXs, color: colors.textMuted },
  });
