// WelcomeScreen.js
// Beautiful onboarding screen matching prototype design

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SIZES, SHADOWS } from "../utils/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function WelcomeScreen({ onGetStarted }) {
  const colors = {
    primary: "#13eca4",
    background: "#10221c",
    textPrimary: "#ffffff",
    textSecondary: "#9db9b0",
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Hero Background Image */}
      <View style={styles.heroSection}>
        <ImageBackground
          source={{
            uri: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=800&q=80",
          }}
          style={styles.heroImage}
          resizeMode="cover"
        >
          {/* Gradient Overlay */}
          <LinearGradient
            colors={["transparent", "rgba(16,34,28,0.7)", colors.background]}
            style={styles.heroGradient}
            locations={[0, 0.5, 1]}
          />

          {/* Logo Badge */}
          <View style={styles.logoBadge}>
            <View style={styles.logoContainer}>
              <Ionicons name="leaf" size={20} color={colors.primary} />
              <Text style={styles.logoText}>MindFlow</Text>
            </View>
          </View>
        </ImageBackground>
      </View>

      {/* Content Section */}
      <View style={styles.contentSection}>
        {/* Headlines */}
        <View style={styles.headlines}>
          <Text style={styles.title}>Your Daily</Text>
          <Text style={[styles.title, styles.titleAccent]}>
            Mental Sanctuary.
          </Text>
          <Text style={styles.subtitle}>
            AI-powered affirmations, habit tracking, and sleep sounds tailored
            just for you.
          </Text>
        </View>

        {/* Features List */}
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="sparkles" size={22} color={colors.primary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Personalized Affirmations</Text>
              <Text style={styles.featureSubtitle}>
                Daily boosts for your confidence
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="trending-up" size={22} color={colors.primary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Smart Habit Tracking</Text>
              <Text style={styles.featureSubtitle}>
                Build consistency effortlessly
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="moon" size={22} color={colors.primary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Sleep & Mood</Text>
              <Text style={styles.featureSubtitle}>
                Rest better, feel better
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.getStartedButton}
            onPress={onGetStarted}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[colors.primary, "#0fd693"]}
              style={styles.getStartedGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={colors.background}
              />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.loginPrompt}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={onGetStarted}>
              <Text style={styles.loginLink}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10221c",
  },
  heroSection: {
    height: SCREEN_HEIGHT * 0.45,
    overflow: "hidden",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroImage: {
    flex: 1,
    width: "100%",
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  logoBadge: {
    position: "absolute",
    top: 60,
    alignSelf: "center",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  logoText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  contentSection: {
    flex: 1,
    paddingHorizontal: 24,
    marginTop: -32,
  },
  headlines: {
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 38,
  },
  titleAccent: {
    color: "#13eca4",
  },
  subtitle: {
    fontSize: 16,
    color: "#9db9b0",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 24,
    maxWidth: 300,
  },
  featuresList: {
    gap: 12,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(19,236,164,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 2,
  },
  featureSubtitle: {
    fontSize: 13,
    color: "#6b8f82",
  },
  actionsSection: {
    marginTop: "auto",
    paddingBottom: 40,
  },
  getStartedButton: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#13eca4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  getStartedGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },
  getStartedText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#10221c",
  },
  loginPrompt: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: "#6b8f82",
  },
  loginLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#13eca4",
    textDecorationLine: "underline",
  },
});
