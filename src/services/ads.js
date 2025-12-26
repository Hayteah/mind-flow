// ads.js
// This service manages all AdMob advertisements in the app
// It handles banner ads and interstitial (full-screen) ads

import { Platform } from 'react-native';
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// ============================================
// AD UNIT IDS
// ============================================
// Replace these with your actual AdMob ad unit IDs from admob.google.com
// For testing, we use Google's test IDs (they show test ads, no real revenue)

// Test IDs (use these while developing)
const TEST_BANNER_ID = TestIds.BANNER;
const TEST_INTERSTITIAL_ID = TestIds.INTERSTITIAL;

// Your real Ad Unit IDs (replace these when going to production)
// Format: ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN
const PRODUCTION_IDS = {
  ios: {
    banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN', // Replace with your iOS banner ID
    interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN', // Replace with your iOS interstitial ID
  },
  android: {
    banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN', // Replace with your Android banner ID
    interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN', // Replace with your Android interstitial ID
  },
};

// Set to true when you're ready to show real ads
const USE_PRODUCTION_ADS = false;

// ============================================
// GET AD UNIT IDS
// ============================================

export function getBannerAdUnitId() {
  if (!USE_PRODUCTION_ADS) {
    return TEST_BANNER_ID;
  }
  
  return Platform.select({
    ios: PRODUCTION_IDS.ios.banner,
    android: PRODUCTION_IDS.android.banner,
  });
}

export function getInterstitialAdUnitId() {
  if (!USE_PRODUCTION_ADS) {
    return TEST_INTERSTITIAL_ID;
  }
  
  return Platform.select({
    ios: PRODUCTION_IDS.ios.interstitial,
    android: PRODUCTION_IDS.android.interstitial,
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
 * Call this early so the ad is ready when you need it
 */
export function loadInterstitialAd() {
  if (isInterstitialLoading || isInterstitialLoaded) {
    return;
  }

  isInterstitialLoading = true;

  const adUnitId = getInterstitialAdUnitId();
  interstitialAd = InterstitialAd.createForAdRequest(adUnitId, {
    requestNonPersonalizedAdsOnly: true, // GDPR compliance
  });

  // Listen for ad events
  interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
    console.log('Interstitial ad loaded');
    isInterstitialLoaded = true;
    isInterstitialLoading = false;
  });

  interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
    console.log('Interstitial ad error:', error);
    isInterstitialLoaded = false;
    isInterstitialLoading = false;
  });

  interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
    console.log('Interstitial ad closed');
    isInterstitialLoaded = false;
    // Pre-load the next ad
    loadInterstitialAd();
  });

  // Start loading
  interstitialAd.load();
}

/**
 * Show the interstitial ad if it's loaded
 * @returns {boolean} - Whether the ad was shown
 */
export function showInterstitialAd() {
  if (isInterstitialLoaded && interstitialAd) {
    interstitialAd.show();
    return true;
  } else {
    console.log('Interstitial ad not ready yet');
    // Try to load one for next time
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
// Controls how often we show interstitial ads

let actionCount = 0;
const ACTIONS_BEFORE_AD = 3; // Show ad every 3 affirmations

/**
 * Call this after each "action" (like getting a new affirmation)
 * Returns true if it's time to show an ad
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
 * Reset the action counter (e.g., when user goes premium)
 */
export function resetActionCount() {
  actionCount = 0;
}