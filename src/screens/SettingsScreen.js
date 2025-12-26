// SettingsScreen.js
// This screen contains:
// - Remove ads purchase option
// - App preferences
// - About section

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
import { COLORS, SIZES } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function SettingsScreen() {
  // ============================================
  // STATE
  // ============================================

  const [isPremium, setIsPremium] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true); // Always dark for now

  // ============================================
  // LOAD SETTINGS
  // ============================================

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

  // ============================================
  // HANDLERS
  // ============================================

  const handleRemoveAds = () => {
    // In production, this would trigger the actual purchase flow
    // using RevenueCat or react-native-iap

    Alert.alert(
      "Remove Ads - $2.99",
      "This will remove all ads from the app permanently.\n\n(This is a demo - in production, this would connect to the App Store/Play Store)",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Purchase",
          onPress: () => {
            // Simulate purchase success
            setIsPremium(true);
            saveSettings("isPremium", true);
            Alert.alert(
              "Success! 🎉",
              "Ads have been removed. Thank you for your support!"
            );
          },
        },
      ]
    );
  };

  const handleRestorePurchase = () => {
    Alert.alert("Restore Purchase", "Checking for previous purchases...", [
      { text: "OK" },
    ]);
    // In production, this would check with RevenueCat/App Store
  };

  const toggleNotifications = (value) => {
    setNotifications(value);
    saveSettings("notifications", value);
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will delete all your habits, mood history, and settings. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert(
                "Done",
                "All data has been cleared. Please restart the app."
              );
            } catch (error) {
              console.log("Error clearing data:", error);
            }
          },
        },
      ]
    );
  };

  const handleContact = () => {
    Linking.openURL(
      "mailto:support@mindflow.app?subject=MindFlow App Feedback"
    );
  };

  const handleRateApp = () => {
    Alert.alert(
      "Rate MindFlow",
      "If you enjoy the app, please leave a review! It helps us a lot.",
      [
        { text: "Maybe Later", style: "cancel" },
        {
          text: "Rate Now",
          onPress: () => {
            // In production, this would open the app store
            Alert.alert(
              "Thank you! ⭐",
              "This would open the App Store in production."
            );
          },
        },
      ]
    );
  };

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
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Premium Section */}
        {!isPremium ? (
          <View style={styles.premiumCard}>
            <Text style={styles.premiumEmoji}>✨</Text>
            <Text style={styles.premiumTitle}>Remove Ads</Text>
            <Text style={styles.premiumDescription}>
              Enjoy MindFlow without interruptions
            </Text>
            <TouchableOpacity
              style={styles.premiumButton}
              onPress={handleRemoveAds}
            >
              <Text style={styles.premiumButtonText}>Purchase - $2.99</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRestorePurchase}>
              <Text style={styles.restoreText}>Restore Purchase</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.premiumActiveCard}>
            <Text style={styles.premiumActiveEmoji}>🎉</Text>
            <Text style={styles.premiumActiveText}>Ads Removed</Text>
            <Text style={styles.premiumActiveSubtext}>
              Thank you for your support!
            </Text>
          </View>
        )}

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Daily Reminders</Text>
              <Text style={styles.settingDescription}>
                Get notified to log your mood
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={toggleNotifications}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.textPrimary}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>Currently always on</Text>
            </View>
            <Switch
              value={darkMode}
              disabled={true}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.textPrimary}
            />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity style={styles.linkRow} onPress={handleRateApp}>
            <Text style={styles.linkEmoji}>⭐</Text>
            <Text style={styles.linkText}>Rate MindFlow</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkRow} onPress={handleContact}>
            <Text style={styles.linkEmoji}>✉️</Text>
            <Text style={styles.linkText}>Send Feedback</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL("https://mindflow.app/privacy")}
          >
            <Text style={styles.linkEmoji}>🔒</Text>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => Linking.openURL("https://mindflow.app/terms")}
          >
            <Text style={styles.linkEmoji}>📄</Text>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>

          <TouchableOpacity
            style={[styles.linkRow, styles.dangerRow]}
            onPress={handleClearData}
          >
            <Text style={styles.linkEmoji}>🗑️</Text>
            <Text style={[styles.linkText, styles.dangerText]}>
              Clear All Data
            </Text>
            <Text style={styles.linkArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>MindFlow</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appCopyright}>Made with ❤️</Text>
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

  // Premium Card
  premiumCard: {
    margin: SIZES.lg,
    backgroundColor: COLORS.primary + "20",
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  premiumEmoji: {
    fontSize: 40,
    marginBottom: SIZES.sm,
  },
  premiumTitle: {
    fontSize: SIZES.fontXl,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  premiumDescription: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
    marginBottom: SIZES.md,
  },
  premiumButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.xl,
    borderRadius: SIZES.radiusMd,
  },
  premiumButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: "600",
  },
  restoreText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSm,
    marginTop: SIZES.md,
    textDecorationLine: "underline",
  },

  // Premium Active
  premiumActiveCard: {
    margin: SIZES.lg,
    backgroundColor: COLORS.success + "20",
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    alignItems: "center",
  },
  premiumActiveEmoji: {
    fontSize: 32,
    marginBottom: SIZES.xs,
  },
  premiumActiveText: {
    fontSize: SIZES.fontLg,
    fontWeight: "600",
    color: COLORS.success,
  },
  premiumActiveSubtext: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Section
  section: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.lg,
  },
  sectionTitle: {
    fontSize: SIZES.fontSm,
    fontWeight: "600",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: SIZES.sm,
  },

  // Setting Row
  settingRow: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  settingDescription: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Link Row
  linkRow: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  linkEmoji: {
    fontSize: 20,
    marginRight: SIZES.md,
  },
  linkText: {
    flex: 1,
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
  },
  linkArrow: {
    fontSize: SIZES.fontLg,
    color: COLORS.textSecondary,
  },
  dangerRow: {
    backgroundColor: COLORS.error + "10",
  },
  dangerText: {
    color: COLORS.error,
  },

  // App Info
  appInfo: {
    alignItems: "center",
    paddingVertical: SIZES.xl,
    marginTop: SIZES.lg,
  },
  appName: {
    fontSize: SIZES.fontLg,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  appVersion: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },
  appCopyright: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    marginTop: SIZES.xs,
  },
});
