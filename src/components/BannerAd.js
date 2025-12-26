// BannerAd.js
// A reusable banner ad component that can be placed at the bottom of any screen
// It automatically hides for premium users

import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getBannerAdUnitId } from "../services/ads";
import { COLORS } from "../utils/theme";

const SETTINGS_STORAGE_KEY = "@mindflow_settings";

export default function AdBanner() {
  const [isPremium, setIsPremium] = useState(false);
  const [adError, setAdError] = useState(false);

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

  // Don't show if there was an error loading
  if (adError) {
    return null;
  }

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={getBannerAdUnitId()}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        onAdLoaded={() => {
          console.log("Banner ad loaded");
        }}
        onAdFailedToLoad={(error) => {
          console.log("Banner ad failed to load:", error);
          setAdError(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 85, // Above the tab bar
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
});
