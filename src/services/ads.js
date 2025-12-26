// ads.js
// This service manages all AdMob advertisements in the app
// Ad unit IDs are loaded from environment variables for security

import { Platform } from "react-native";
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from "react-native-google-mobile-ads";

import {
  ADMOB_IOS_BANNER_ID,
  ADMOB_IOS_INTERSTITIAL_ID,
  ADMOB_ANDROID_BANNER_ID,
  ADMOB_ANDROID_INTERSTITIAL_ID,
} from "@env";

// ============================================
// CONFIGURATION
// ============================================

// Set to true when you're ready to show real ads (for production)
const USE_PRODUCTION_ADS = false;

// ============================================
// GET AD UNIT IDS
// ============================================

export function getBannerAdUnitId() {
  // Use test ads during development
  if (!USE_PRODUCTION_ADS) {
    return TestIds.BANNER;
  }

  // Use real ads in production
  return Platform.select({
    ios: ADMOB_IOS_BANNER_ID || TestIds.BANNER,
    android: ADMOB_ANDROID_BANNER_ID || TestIds.BANNER,
  });
}

export function getInterstitialAdUnitId() {
  if (!USE_PRODUCTION_ADS) {
    return TestIds.INTERSTITIAL;
  }

  return Platform.select({
    ios: ADMOB_IOS_INTERSTITIAL_ID || TestIds.INTERSTITIAL,
    android: ADMOB_ANDROID_INTERSTITIAL_ID || TestIds.INTERSTITIAL,
  });
}

// ============================================
// INTERSTITIAL AD MANAGER
// ============================================

let interstitialAd = null;
let isInterstitialLoaded = false;
let isInterstitialLoading = false;

/**
 * Load an interstitial ad
 */
export function loadInterstitialAd() {
  if (isInterstitialLoading || isInterstitialLoaded) {
    return;
  }

  isInterstitialLoading = true;

  const adUnitId = getInterstitialAdUnitId();
  interstitialAd = InterstitialAd.createForAdRequest(adUnitId, {
    requestNonPersonalizedAdsOnly: true,
  });

  interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
    console.log("Interstitial ad loaded");
    isInterstitialLoaded = true;
    isInterstitialLoading = false;
  });

  interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
    console.log("Interstitial ad error:", error);
    isInterstitialLoaded = false;
    isInterstitialLoading = false;
  });

  interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
    console.log("Interstitial ad closed");
    isInterstitialLoaded = false;
    loadInterstitialAd();
  });

  interstitialAd.load();
}

/**
 * Show the interstitial ad if loaded
 * @returns {boolean}
 */
export function showInterstitialAd() {
  if (isInterstitialLoaded && interstitialAd) {
    interstitialAd.show();
    return true;
  } else {
    console.log("Interstitial ad not ready yet");
    loadInterstitialAd();
    return false;
  }
}

/**
 * Check if interstitial is ready
 * @returns {boolean}
 */
export function isInterstitialReady() {
  return isInterstitialLoaded;
}

// ============================================
// AD FREQUENCY MANAGER
// ============================================

let actionCount = 0;
const ACTIONS_BEFORE_AD = 3;

/**
 * Call after each action to determine if ad should show
 * @returns {boolean}
 */
export function shouldShowInterstitial() {
  actionCount += 1;

  if (actionCount >= ACTIONS_BEFORE_AD) {
    actionCount = 0;
    return true;
  }

  return false;
}

/**
 * Reset action counter
 */
export function resetActionCount() {
  actionCount = 0;
}
