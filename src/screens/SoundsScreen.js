// SoundsScreen.js
// This screen provides ambient sounds for relaxation and sleep
// Features:
// - Multiple sound options (rain, ocean, forest, etc.)
// - Play/pause functionality
// - Volume control
// - Sleep timer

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

// Define available sounds
// Note: In production, you'd download actual sound files
// For now, we'll use placeholder URLs - you'll need to add real sound files
const SOUNDS = [
  {
    id: "rain",
    name: "Rain",
    emoji: "🌧️",
    description: "Gentle rainfall",
    // You'll replace this with actual sound file path
    // e.g., require('../assets/sounds/rain.mp3')
    isPlaceholder: true,
  },
  {
    id: "ocean",
    name: "Ocean Waves",
    emoji: "🌊",
    description: "Calming sea waves",
    isPlaceholder: true,
  },
  {
    id: "forest",
    name: "Forest",
    emoji: "🌲",
    description: "Birds and nature",
    isPlaceholder: true,
  },
  {
    id: "fire",
    name: "Fireplace",
    emoji: "🔥",
    description: "Cozy crackling fire",
    isPlaceholder: true,
  },
  {
    id: "wind",
    name: "Wind",
    emoji: "💨",
    description: "Soft breeze",
    isPlaceholder: true,
  },
  {
    id: "thunder",
    name: "Thunderstorm",
    emoji: "⛈️",
    description: "Distant thunder",
    isPlaceholder: true,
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

  const [playingSound, setPlayingSound] = useState(null); // ID of currently playing sound
  const [selectedTimer, setSelectedTimer] = useState(0); // Selected timer in minutes
  const [timeRemaining, setTimeRemaining] = useState(null); // Countdown in seconds

  // useRef keeps a value that persists between renders without causing re-render
  const soundRef = useRef(null); // Reference to the sound object
  const timerRef = useRef(null); // Reference to the timer interval

  // ============================================
  // CLEANUP ON UNMOUNT
  // ============================================

  useEffect(() => {
    // This runs when leaving the screen
    return () => {
      stopSound();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // ============================================
  // TIMER EFFECT
  // ============================================

  useEffect(() => {
    if (timeRemaining === 0) {
      // Timer finished - stop sound
      stopSound();
      setTimeRemaining(null);
      Alert.alert("Timer Complete", "Sleep timer has ended");
    }
  }, [timeRemaining]);

  // ============================================
  // SOUND FUNCTIONS
  // ============================================

  const playSound = async (soundId) => {
    try {
      // If same sound is playing, pause it
      if (playingSound === soundId) {
        stopSound();
        return;
      }

      // Stop any currently playing sound
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      // For now, show a message since we don't have actual sound files
      // In production, you'd load the actual sound file here
      const sound = SOUNDS.find((s) => s.id === soundId);

      if (sound.isPlaceholder) {
        // Placeholder behavior - just set the state
        setPlayingSound(soundId);

        // Start timer if selected
        if (selectedTimer > 0) {
          startTimer(selectedTimer);
        }

        // Show tip about adding real sounds
        Alert.alert(
          "🎵 Sound Player",
          `Playing: ${sound.name}\n\nNote: Add real sound files to src/assets/sounds/ for actual audio playback.`,
          [{ text: "OK" }]
        );
        return;
      }

      // This is how you'd load a real sound file:
      /*
      const { sound: audioSound } = await Audio.Sound.createAsync(
        sound.file, // e.g., require('../assets/sounds/rain.mp3')
        { 
          isLooping: true,
          volume: 0.8,
        }
      );
      
      soundRef.current = audioSound;
      await audioSound.playAsync();
      setPlayingSound(soundId);
      
      // Start timer if selected
      if (selectedTimer > 0) {
        startTimer(selectedTimer);
      }
      */
    } catch (error) {
      console.log("Error playing sound:", error);
      Alert.alert("Error", "Could not play sound");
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
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Set initial time
    setTimeRemaining(minutes * 60);

    // Start countdown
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

    // If sound is already playing, start the new timer
    if (playingSound && minutes > 0) {
      startTimer(minutes);
    } else if (minutes === 0) {
      // Clear timer if "Off" selected
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setTimeRemaining(null);
    }
  };

  // Format seconds to MM:SS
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

        {/* Now Playing (if any) */}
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
              >
                <Text style={styles.soundEmoji}>{sound.emoji}</Text>
                <Text style={styles.soundName}>{sound.name}</Text>
                <Text style={styles.soundDescription}>{sound.description}</Text>

                {/* Play/Pause indicator */}
                <View
                  style={[
                    styles.playIndicator,
                    playingSound === sound.id && styles.playIndicatorActive,
                  ]}
                >
                  <Text style={styles.playIcon}>
                    {playingSound === sound.id ? "⏸️" : "▶️"}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tip */}
        <View style={styles.tipContainer}>
          <Text style={styles.tipText}>
            💡 Tip: To add real sounds, download royalty-free audio files from
            freesound.org and place them in src/assets/sounds/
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

  // Tip
  tipContainer: {
    margin: SIZES.lg,
    padding: SIZES.md,
    backgroundColor: COLORS.cardBackground,
    borderRadius: SIZES.radiusMd,
  },
  tipText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
