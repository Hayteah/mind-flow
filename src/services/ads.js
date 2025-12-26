// ads.js
// This service manages AdMob advertisements

import { Platform } from "react-native";
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from "react-native-google-mobile-ads";
import CONFIG from "../config";

// Set to true for production (real ads)
const USE_PRODUCTION_ADS = false;

export function getBannerAdUnitId() {
  if (!USE_PRODUCTION_ADS) {
    return TestIds.BANNER;
  }
  return Platform.select({
    ios: CONFIG.ADMOB_IOS_BANNER_ID,
    android: CONFIG.ADMOB_ANDROID_BANNER_ID,
  });
}

export function getInterstitialAdUnitId() {
  if (!USE_PRODUCTION_ADS) {
    return TestIds.INTERSTITIAL;
  }
  return Platform.select({
    ios: CONFIG.ADMOB_IOS_INTERSTITIAL_ID,
    android: CONFIG.ADMOB_ANDROID_INTERSTITIAL_ID,
  });
}

let interstitialAd = null;
let isInterstitialLoaded = false;
let isInterstitialLoading = false;

export function loadInterstitialAd() {
  if (isInterstitialLoading || isInterstitialLoaded) return;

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

export function showInterstitialAd() {
  if (isInterstitialLoaded && interstitialAd) {
    interstitialAd.show();
    return true;
  }
  loadInterstitialAd();
  return false;
}

export function isInterstitialReady() {
  return isInterstitialLoaded;
}

let actionCount = 0;
const ACTIONS_BEFORE_AD = 3;

export function shouldShowInterstitial() {
  actionCount += 1;
  if (actionCount >= ACTIONS_BEFORE_AD) {
    actionCount = 0;
    return true;
  }
  return false;
}

export function resetActionCount() {
  actionCount = 0;
}
