// SoundsScreen.js
// Ambient sounds player with real audio playback

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Audio } from "expo-av";
import { COLORS, SIZES } from "../utils/theme";

// Import sound files
// Make sure these files exist in src/assets/sounds/
// Supports both .mp3 and .wav formats
const SOUND_FILES = {
  rain: require("../assets/sounds/rain.mp3"),
  ocean: require("../assets/sounds/ocean.wav"),
  forest: require("../assets/sounds/forest.mp3"),
  fire: require("../assets/sounds/fire.mp3"),
  wind: require("../assets/sounds/wind.mp3"),
  thunder: require("../assets/sounds/thunder.mp3"),
};

// Define available sounds
const SOUNDS = [
  {
    id: "rain",
    name: "Rain",
    emoji: "🌧️",
    description: "Gentle rainfall",
  },
  {
    id: "ocean",
    name: "Ocean Waves",
    emoji: "🌊",
    description: "Calming sea waves",
  },
  {
    id: "forest",
    name: "Forest",
    emoji: "🌲",
    description: "Birds and nature",
  },
  {
    id: "fire",
    name: "Fireplace",
    emoji: "🔥",
    description: "Cozy crackling fire",
  },
  {
    id: "wind",
    name: "Wind",
    emoji: "💨",
    description: "Soft breeze",
  },
  {
    id: "thunder",
    name: "Thunderstorm",
    emoji: "⛈️",
    description: "Distant thunder",
  },
];

// Sleep timer options (in minutes)
const TIMER_OPTIONS = [
  { label: "Off", minutes: 0 },
  { label: "15 min", minutes: 15 },
  { label: "30 min", minutes: 30 },
  { label: "1 hour", minutes: 60 },
];

export default function SoundsScreen() {
  // ============================================
  // STATE
  // ============================================

  const [playingSound, setPlayingSound] = useState(null);
  const [selectedTimer, setSelectedTimer] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const soundRef = useRef(null);
  const timerRef = useRef(null);

  // ============================================
  // SETUP AUDIO MODE
  // ============================================

  useEffect(() => {
    setupAudio();
    return () => {
      stopSound();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true, // Keep playing when app is in background
        playsInSilentModeIOS: true, // Play even in silent mode
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.log("Error setting up audio:", error);
    }
  };

  // ============================================
  // TIMER EFFECT
  // ============================================

  useEffect(() => {
    if (timeRemaining === 0) {
      stopSound();
      setTimeRemaining(null);
      Alert.alert("Timer Complete", "Sleep timer has ended. Sweet dreams! 🌙");
    }
  }, [timeRemaining]);

  // ============================================
  // SOUND FUNCTIONS
  // ============================================

  const playSound = async (soundId) => {
    try {
      // If same sound is playing, pause it
      if (playingSound === soundId) {
        await stopSound();
        return;
      }

      setIsLoading(true);

      // Stop any currently playing sound
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      // Check if sound file exists
      const soundFile = SOUND_FILES[soundId];
      if (!soundFile) {
        Alert.alert(
          "Sound Not Found",
          "Please add the sound file to assets/sounds/"
        );
        setIsLoading(false);
        return;
      }

      // Load and play the sound
      const { sound } = await Audio.Sound.createAsync(soundFile, {
        isLooping: true,
        volume: 0.8,
        shouldPlay: true,
      });

      soundRef.current = sound;
      setPlayingSound(soundId);

      // Start timer if selected
      if (selectedTimer > 0) {
        startTimer(selectedTimer);
      }

      // Handle playback status updates
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish && !status.isLooping) {
          setPlayingSound(null);
        }
      });
    } catch (error) {
      console.log("Error playing sound:", error);
      Alert.alert(
        "Error Playing Sound",
        "Make sure the sound file exists in src/assets/sounds/\n\nError: " +
          error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  const stopSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      setPlayingSound(null);

      // Clear timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setTimeRemaining(null);
    } catch (error) {
      console.log("Error stopping sound:", error);
    }
  };

  // ============================================
  // TIMER FUNCTIONS
  // ============================================

  const startTimer = (minutes) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setTimeRemaining(minutes * 60);

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const selectTimer = (minutes) => {
    setSelectedTimer(minutes);

    if (playingSound && minutes > 0) {
      startTimer(minutes);
    } else if (minutes === 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setTimeRemaining(null);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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
          <Text style={styles.title}>Sleep Sounds</Text>
          <Text style={styles.subtitle}>Relax and unwind</Text>
        </View>

        {/* Now Playing */}
        {playingSound && (
          <View style={styles.nowPlaying}>
            <Text style={styles.nowPlayingLabel}>Now Playing</Text>
            <View style={styles.nowPlayingContent}>
              <Text style={styles.nowPlayingEmoji}>
                {SOUNDS.find((s) => s.id === playingSound)?.emoji}
              </Text>
              <View style={styles.nowPlayingInfo}>
                <Text style={styles.nowPlayingName}>
                  {SOUNDS.find((s) => s.id === playingSound)?.name}
                </Text>
                {timeRemaining && (
                  <Text style={styles.timerText}>
                    ⏱️ {formatTime(timeRemaining)} remaining
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.stopButton} onPress={stopSound}>
                <Text style={styles.stopButtonText}>⏹️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Sleep Timer */}
        <View style={styles.timerSection}>
          <Text style={styles.sectionTitle}>Sleep Timer</Text>
          <View style={styles.timerOptions}>
            {TIMER_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.minutes}
                style={[
                  styles.timerButton,
                  selectedTimer === option.minutes && styles.timerButtonActive,
                ]}
                onPress={() => selectTimer(option.minutes)}
              >
                <Text
                  style={[
                    styles.timerButtonText,
                    selectedTimer === option.minutes &&
                      styles.timerButtonTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Sounds Grid */}
        <View style={styles.soundsSection}>
          <Text style={styles.sectionTitle}>Choose a Sound</Text>
          <View style={styles.soundsGrid}>
            {SOUNDS.map((sound) => (
              <TouchableOpacity
                key={sound.id}
                style={[
                  styles.soundCard,
                  playingSound === sound.id && styles.soundCardActive,
                ]}
                onPress={() => playSound(sound.id)}
                disabled={isLoading}
              >
                <Text style={styles.soundEmoji}>{sound.emoji}</Text>
                <Text style={styles.soundName}>{sound.name}</Text>
                <Text style={styles.soundDescription}>{sound.description}</Text>

                <View
                  style={[
                    styles.playIndicator,
                    playingSound === sound.id && styles.playIndicatorActive,
                  ]}
                >
                  <Text style={styles.playIcon}>
                    {isLoading ? "⏳" : playingSound === sound.id ? "⏸️" : "▶️"}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipContainer}>
          <Text style={styles.tipTitle}>💡 Tips</Text>
          <Text style={styles.tipText}>
            • Sounds will continue playing in the background{"\n"}• Set a sleep
            timer to automatically stop{"\n"}• Works even when your phone is on
            silent
          </Text>
        </View>
      </ScrollView>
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
    paddingBottom: 100,
  },

  // Header
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.xl,
    alignItems: "center",
  },
  title: {
    fontSize: SIZES.fontTitle,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
  },

  // Now Playing
  nowPlaying: {
    margin: SIZES.lg,
    backgroundColor: COLORS.primary + "30",
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
  },
  nowPlayingLabel: {
    fontSize: SIZES.fontSm,
    color: COLORS.primaryLight,
    marginBottom: SIZES.sm,
  },
  nowPlayingContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  nowPlayingEmoji: {
    fontSize: 32,
    marginRight: SIZES.md,
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingName: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  timerText: {
    fontSize: SIZES.fontSm,
    color: COLORS.primaryLight,
    marginTop: 2,
  },
  stopButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardBackground,
    justifyContent: "center",
    alignItems: "center",
  },
  stopButtonText: {
    fontSize: 20,
  },

  // Timer Section
  timerSection: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.md,
  },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: SIZES.sm,
  },
  timerOptions: {
    flexDirection: "row",
    gap: SIZES.sm,
  },
  timerButton: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusMd,
    alignItems: "center",
  },
  timerButtonActive: {
    backgroundColor: COLORS.primary,
  },
  timerButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMd,
  },
  timerButtonTextActive: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },

  // Sounds Grid
  soundsSection: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
  },
  soundsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SIZES.md,
  },
  soundCard: {
    width: "47%",
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusLg,
    padding: SIZES.md,
    alignItems: "center",
    position: "relative",
  },
  soundCardActive: {
    backgroundColor: COLORS.primary + "30",
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  soundEmoji: {
    fontSize: 40,
    marginBottom: SIZES.sm,
  },
  soundName: {
    fontSize: SIZES.fontMd,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  soundDescription: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  playIndicator: {
    position: "absolute",
    top: SIZES.sm,
    right: SIZES.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  playIndicatorActive: {
    backgroundColor: COLORS.primary,
  },
  playIcon: {
    fontSize: 14,
  },

  // Tips
  tipContainer: {
    margin: SIZES.lg,
    padding: SIZES.md,
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
  },
  tipTitle: {
    fontSize: SIZES.fontMd,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: SIZES.sm,
  },
  tipText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
