// BannerAd.js
// Styled banner ad component matching prototype design

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { useTheme } from "../utils/ThemeContext";
import { SIZES } from "../utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function AdBanner() {
  const { colors, isDarkMode } = useTheme();
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    checkPremiumStatus();
  }, []);

  const checkPremiumStatus = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const settings = JSON.parse(saved);
        setIsPremium(settings.isPremium || false);
      }
    } catch (error) {
      console.log("Error checking premium status:", error);
    }
  };

  // Don't show ads for premium users
  if (isPremium) {
    return null;
  }

  // For development, show a placeholder
  // In production, replace with actual AdMob banner
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDarkMode ? colors.cardBackground : "#f8fafc",
          borderTopColor: colors.border,
        },
      ]}
    >
      <View style={[styles.adPlaceholder, { backgroundColor: colors.surface }]}>
        <Text style={[styles.adText, { color: colors.textMuted }]}>
          Ad Space
        </Text>
        <Text style={[styles.adSubtext, { color: colors.textMuted }]}>
          Upgrade to Premium to remove ads
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 80, // Above tab bar
    left: 0,
    right: 0,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderTopWidth: 1,
  },
  adPlaceholder: {
    height: 50,
    borderRadius: SIZES.radiusMd,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    borderStyle: "dashed",
  },
  adText: {
    fontSize: SIZES.fontSm,
    fontWeight: "600",
  },
  adSubtext: {
    fontSize: SIZES.fontXs,
    marginTop: 2,
  },
});
