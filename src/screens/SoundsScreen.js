// SoundsScreen.js
// Beautiful sleep sounds screen matching prototype design with functional audio

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../utils/ThemeContext";
import { SIZES, SHADOWS } from "../utils/theme";

const FAVORITES_KEY = "@mindflow_sound_favorites";

// Sound categories
const CATEGORIES = ["All", "Nature", "White Noise", "Instrumental"];

// Featured sound
const FEATURED = {
  id: "featured",
  name: "Deep Space Drift",
  description:
    "Ambient synthesizer pads mixed with low frequency hums for deep REM sleep.",
  duration: "8hr Mix",
  image: "🌌",
  url: "https://www.soundjay.com/ambient/sounds/ambient-wave-11.mp3",
};

// Sound files with real URLs
const SOUNDS = [
  {
    id: "rain",
    name: "Heavy Rain",
    category: "Nature",
    duration: "Infinite Loop",
    image: "🌧️",
    url: "https://www.soundjay.com/nature/sounds/rain-01.mp3",
  },
  {
    id: "ocean",
    name: "Ocean Waves",
    category: "Nature",
    duration: "45 min",
    image: "🌊",
    url: "https://www.soundjay.com/nature/sounds/ocean-wave-2.mp3",
  },
  {
    id: "forest",
    name: "Forest Breeze",
    category: "Nature",
    duration: "Infinite Loop",
    image: "🌲",
    url: "https://cdn.pixabay.com/audio/2022/03/09/audio_c610232c26.mp3",
  },
  {
    id: "fire",
    name: "Crackling Fire",
    category: "White Noise",
    duration: "60 min",
    image: "🔥",
    url: "https://www.soundjay.com/nature/sounds/campfire-1.mp3",
  },
  {
    id: "wind",
    name: "Wind",
    category: "White Noise",
    duration: "Infinite Loop",
    image: "💨",
    url: "https://www.soundjay.com/nature/sounds/wind-howl-1.mp3",
  },
  {
    id: "thunder",
    name: "Thunderstorm",
    category: "Nature",
    duration: "45 min",
    image: "⛈️",
    url: "https://www.soundjay.com/nature/sounds/thunder-3.mp3",
  },
  {
    id: "piano",
    name: "Soft Piano",
    category: "Instrumental",
    duration: "30 min",
    image: "🎹",
    url: "https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3",
  },
  {
    id: "guitar",
    name: "Acoustic Guitar",
    category: "Instrumental",
    duration: "45 min",
    image: "🎸",
    url: "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
  },
];

// Binaural beats
const BINAURAL = [
  {
    id: "lucid",
    name: "Lucid Dreaming 432Hz",
    type: "Theta Waves",
    duration: "30 min",
    image: "🌙",
    url: "https://www.soundjay.com/ambient/sounds/ambient-wave-11.mp3",
  },
  {
    id: "anxiety",
    name: "Anxiety Relief",
    type: "Alpha Waves",
    duration: "25 min",
    image: "🧘",
    url: "https://www.soundjay.com/ambient/sounds/ambient-wave-15.mp3",
  },
  {
    id: "focus",
    name: "Deep Focus",
    type: "Beta Waves",
    duration: "45 min",
    image: "🎯",
    url: "https://www.soundjay.com/ambient/sounds/ambient-wave-6.mp3",
  },
];

export default function SoundsScreen() {
  const { colors, isDarkMode } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [playingSound, setPlayingSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [favorites, setFavorites] = useState(["rain", "fire"]);
  const [showAllSoundsModal, setShowAllSoundsModal] = useState(false);
  const [showAllBinauralModal, setShowAllBinauralModal] = useState(false);

  const soundRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setupAudio();
    loadFavorites();
    return () => {
      cleanupSound();
    };
  }, []);

  // Timer effect
  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0 && isPlaying) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopSound();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [isPlaying]);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.log("Error setting up audio:", error);
    }
  };

  const loadFavorites = async () => {
    try {
      const saved = await AsyncStorage.getItem(FAVORITES_KEY);
      if (saved) setFavorites(JSON.parse(saved));
    } catch (error) {
      console.log("Error loading favorites:", error);
    }
  };

  const saveFavorites = async (newFavorites) => {
    try {
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.log("Error saving favorites:", error);
    }
  };

  const cleanupSound = async () => {
    // Clear timer first
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Stop and unload the sound
    const currentSound = soundRef.current;
    if (currentSound) {
      soundRef.current = null; // Clear ref immediately to prevent race conditions
      try {
        const status = await currentSound.getStatusAsync();
        if (status.isLoaded) {
          await currentSound.stopAsync();
          await currentSound.unloadAsync();
        }
      } catch (e) {
        console.log("Cleanup error (safe to ignore):", e);
      }
    }
  };

  const playSound = async (soundData) => {
    // If same sound, toggle pause/play
    if (playingSound?.id === soundData.id && soundRef.current) {
      try {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
          } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
          }
        }
      } catch (error) {
        console.log("Error toggling playback:", error);
      }
      return;
    }

    // Different sound - cleanup current sound first
    await cleanupSound();

    // Reset states
    setPlayingSound(null);
    setIsPlaying(false);

    try {
      console.log("Loading sound:", soundData.name);

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: soundData.url },
        {
          shouldPlay: true,
          isLooping: true,
          volume: 1.0,
        },
        // Status update callback
        (status) => {
          if (status.isLoaded) {
            setIsPlaying(status.isPlaying);
          }
        }
      );

      // Store the new sound reference
      soundRef.current = newSound;
      setPlayingSound(soundData);
      setIsPlaying(true);
      setTimeRemaining(300); // 5 minutes default
      setIsMuted(false);

      console.log("Sound playing:", soundData.name);
    } catch (error) {
      console.log("Error playing sound:", error);
      soundRef.current = null;
      setPlayingSound(null);
      setIsPlaying(false);
    }
  };

  const stopSound = async () => {
    await cleanupSound();
    setPlayingSound(null);
    setIsPlaying(false);
    setTimeRemaining(null);
    setIsMuted(false);
  };

  const togglePlayPause = async () => {
    if (!soundRef.current || !playingSound) return;

    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isLoaded) {
        if (status.isPlaying) {
          await soundRef.current.pauseAsync();
          setIsPlaying(false);
        } else {
          await soundRef.current.playAsync();
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.log("Error toggling play/pause:", error);
    }
  };

  const toggleMute = async () => {
    if (soundRef.current) {
      try {
        const newMutedState = !isMuted;
        await soundRef.current.setVolumeAsync(newMutedState ? 0 : 1.0);
        setIsMuted(newMutedState);
      } catch (error) {
        console.log("Error toggling mute:", error);
      }
    }
  };

  const toggleFavorite = (soundId) => {
    let newFavorites;
    if (favorites.includes(soundId)) {
      newFavorites = favorites.filter((f) => f !== soundId);
    } else {
      newFavorites = [...favorites, soundId];
    }
    setFavorites(newFavorites);
    saveFavorites(newFavorites);
  };

  const formatTime = (seconds) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const filteredSounds =
    selectedCategory === "All"
      ? SOUNDS
      : SOUNDS.filter((s) => s.category === selectedCategory);

  const styles = createStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Sleep Sounds</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="options" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryPill,
                selectedCategory === cat && styles.categoryPillActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Featured Card */}
        <TouchableOpacity
          style={styles.featuredCard}
          onPress={() => playSound(FEATURED)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={["#1a3a2f", "#0f1f1a"]}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>FEATURED</Text>
            </View>
            <View style={styles.featuredInfo}>
              <View style={styles.featuredDuration}>
                <Ionicons name="headset" size={14} color={colors.textMuted} />
                <Text style={styles.featuredDurationText}>
                  {FEATURED.duration}
                </Text>
              </View>
            </View>
            <Text style={styles.featuredTitle}>{FEATURED.name}</Text>
            <Text style={styles.featuredDesc}>{FEATURED.description}</Text>
            <TouchableOpacity
              style={[
                styles.featuredPlayButton,
                playingSound?.id === FEATURED.id &&
                  styles.featuredPlayButtonActive,
              ]}
              onPress={() => playSound(FEATURED)}
            >
              <Ionicons
                name={
                  playingSound?.id === FEATURED.id && isPlaying
                    ? "pause"
                    : "play"
                }
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
          </LinearGradient>
        </TouchableOpacity>

        {/* Quick Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Selection</Text>
            <TouchableOpacity onPress={() => setShowAllSoundsModal(true)}>
              <Text style={styles.seeAllButton}>SEE ALL</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.soundsGrid}>
            {filteredSounds.slice(0, 4).map((sound) => (
              <TouchableOpacity
                key={sound.id}
                style={[
                  styles.soundCard,
                  playingSound?.id === sound.id && styles.soundCardPlaying,
                ]}
                onPress={() => playSound(sound)}
                activeOpacity={0.8}
              >
                <View style={styles.soundImageContainer}>
                  <Text style={styles.soundEmoji}>{sound.image}</Text>
                  {playingSound?.id === sound.id && isPlaying && (
                    <View style={styles.playingOverlay}>
                      <Ionicons name="pause" size={24} color="#fff" />
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => toggleFavorite(sound.id)}
                  >
                    <Ionicons
                      name={
                        favorites.includes(sound.id) ? "heart" : "heart-outline"
                      }
                      size={18}
                      color={
                        favorites.includes(sound.id)
                          ? colors.primary
                          : colors.textMuted
                      }
                    />
                  </TouchableOpacity>
                </View>
                <Text style={styles.soundName}>{sound.name}</Text>
                <View style={styles.soundMeta}>
                  <Ionicons
                    name="infinite"
                    size={12}
                    color={colors.textMuted}
                  />
                  <Text style={styles.soundDuration}>{sound.duration}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Binaural Beats */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Binaural Beats</Text>
            <TouchableOpacity onPress={() => setShowAllBinauralModal(true)}>
              <Text style={styles.seeAllButton}>SEE ALL</Text>
            </TouchableOpacity>
          </View>

          {BINAURAL.slice(0, 2).map((beat) => (
            <TouchableOpacity
              key={beat.id}
              style={[
                styles.binauralCard,
                playingSound?.id === beat.id && styles.binauralCardPlaying,
              ]}
              onPress={() => playSound(beat)}
            >
              <View style={styles.binauralIcon}>
                <LinearGradient
                  colors={[colors.primary + "40", colors.primary + "20"]}
                  style={styles.binauralIconGradient}
                >
                  <Ionicons name="pulse" size={20} color={colors.primary} />
                </LinearGradient>
              </View>
              <View style={styles.binauralContent}>
                <Text style={styles.binauralName}>{beat.name}</Text>
                <Text style={styles.binauralMeta}>
                  {beat.type} • {beat.duration}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.binauralPlayButton}
                onPress={() => playSound(beat)}
              >
                <Ionicons
                  name={
                    playingSound?.id === beat.id && isPlaying ? "pause" : "play"
                  }
                  size={20}
                  color={
                    playingSound?.id === beat.id
                      ? colors.primary
                      : colors.textMuted
                  }
                />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Now Playing Bar */}
      {playingSound && (
        <View style={styles.nowPlayingBar}>
          <LinearGradient
            colors={[colors.cardBackground, colors.background]}
            style={styles.nowPlayingGradient}
          >
            <View style={styles.nowPlayingInfo}>
              <View style={styles.nowPlayingIcon}>
                <Text style={styles.nowPlayingEmoji}>
                  {playingSound.image || "🎵"}
                </Text>
              </View>
              <View>
                <Text style={styles.nowPlayingTitle}>{playingSound.name}</Text>
                <Text style={styles.nowPlayingTime}>
                  {isPlaying ? "Playing" : "Paused"} •{" "}
                  {formatTime(timeRemaining)} left
                </Text>
              </View>
            </View>
            <View style={styles.nowPlayingControls}>
              <TouchableOpacity
                style={styles.volumeButton}
                onPress={toggleMute}
              >
                <Ionicons
                  name={isMuted ? "volume-mute" : "volume-medium"}
                  size={20}
                  color={isMuted ? colors.primary : colors.textMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pauseButton}
                onPress={togglePlayPause}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  style={styles.pauseButtonGradient}
                >
                  <Ionicons
                    name={isPlaying ? "pause" : "play"}
                    size={22}
                    color={colors.background}
                  />
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={styles.stopButton} onPress={stopSound}>
                <Ionicons name="stop" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* All Sounds Modal */}
      <Modal
        visible={showAllSoundsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>All Sounds</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowAllSoundsModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalGrid}>
            <View style={styles.soundsGrid}>
              {SOUNDS.map((sound) => (
                <TouchableOpacity
                  key={sound.id}
                  style={[
                    styles.soundCard,
                    playingSound?.id === sound.id && styles.soundCardPlaying,
                  ]}
                  onPress={() => playSound(sound)}
                  activeOpacity={0.8}
                >
                  <View style={styles.soundImageContainer}>
                    <Text style={styles.soundEmoji}>{sound.image}</Text>
                    {playingSound?.id === sound.id && isPlaying && (
                      <View style={styles.playingOverlay}>
                        <Ionicons name="pause" size={24} color="#fff" />
                      </View>
                    )}
                    <TouchableOpacity
                      style={styles.favoriteButton}
                      onPress={() => toggleFavorite(sound.id)}
                    >
                      <Ionicons
                        name={
                          favorites.includes(sound.id)
                            ? "heart"
                            : "heart-outline"
                        }
                        size={18}
                        color={
                          favorites.includes(sound.id)
                            ? colors.primary
                            : colors.textMuted
                        }
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.soundName}>{sound.name}</Text>
                  <View style={styles.soundMeta}>
                    <Ionicons
                      name="infinite"
                      size={12}
                      color={colors.textMuted}
                    />
                    <Text style={styles.soundDuration}>{sound.duration}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Binaural Modal */}
      <Modal
        visible={showAllBinauralModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Binaural Beats</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowAllBinauralModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalList}>
            <Text style={styles.binauralInfo}>
              Binaural beats use two slightly different frequencies to create a
              perceived third tone that can help with relaxation, focus, and
              sleep.
            </Text>
            {BINAURAL.map((beat) => (
              <TouchableOpacity
                key={beat.id}
                style={[
                  styles.binauralCard,
                  playingSound?.id === beat.id && styles.binauralCardPlaying,
                ]}
                onPress={() => playSound(beat)}
              >
                <View style={styles.binauralIcon}>
                  <LinearGradient
                    colors={[colors.primary + "40", colors.primary + "20"]}
                    style={styles.binauralIconGradient}
                  >
                    <Ionicons name="pulse" size={20} color={colors.primary} />
                  </LinearGradient>
                </View>
                <View style={styles.binauralContent}>
                  <Text style={styles.binauralName}>{beat.name}</Text>
                  <Text style={styles.binauralMeta}>
                    {beat.type} • {beat.duration}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.binauralPlayButton}
                  onPress={() => playSound(beat)}
                >
                  <Ionicons
                    name={
                      playingSound?.id === beat.id && isPlaying
                        ? "pause"
                        : "play"
                    }
                    size={20}
                    color={
                      playingSound?.id === beat.id
                        ? colors.primary
                        : colors.textMuted
                    }
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors, isDarkMode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1 },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.lg,
      paddingTop: SIZES.xl,
      paddingBottom: SIZES.md,
    },
    title: {
      fontSize: SIZES.fontXxl,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    filterButton: { padding: SIZES.sm },
    categoriesContainer: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: SIZES.md,
      gap: SIZES.sm,
    },
    categoryPill: {
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusFull,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginRight: SIZES.sm,
    },
    categoryPillActive: { backgroundColor: colors.primary },
    categoryText: {
      fontSize: SIZES.fontSm,
      fontWeight: "500",
      color: colors.textSecondary,
    },
    categoryTextActive: { color: colors.background, fontWeight: "600" },
    featuredCard: {
      marginHorizontal: SIZES.lg,
      marginBottom: SIZES.lg,
      borderRadius: SIZES.radiusXl,
      overflow: "hidden",
    },
    featuredGradient: {
      padding: SIZES.lg,
      minHeight: 180,
      position: "relative",
    },
    featuredBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: 4,
      borderRadius: 4,
      alignSelf: "flex-start",
      marginBottom: SIZES.sm,
    },
    featuredBadgeText: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.background,
    },
    featuredInfo: { marginBottom: SIZES.sm },
    featuredDuration: { flexDirection: "row", alignItems: "center", gap: 4 },
    featuredDurationText: { fontSize: SIZES.fontSm, color: colors.textMuted },
    featuredTitle: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
      marginBottom: 4,
    },
    featuredDesc: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      lineHeight: 20,
      paddingRight: 60,
    },
    featuredPlayButton: {
      position: "absolute",
      right: SIZES.lg,
      bottom: SIZES.lg,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: "rgba(255,255,255,0.15)",
      justifyContent: "center",
      alignItems: "center",
    },
    featuredPlayButtonActive: {
      backgroundColor: colors.primary + "40",
    },
    section: { paddingHorizontal: SIZES.lg, marginBottom: SIZES.lg },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SIZES.md,
    },
    sectionTitle: {
      fontSize: SIZES.fontLg,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    seeAllButton: {
      fontSize: SIZES.fontXs,
      fontWeight: "700",
      color: colors.primary,
      letterSpacing: 0.5,
    },
    soundsGrid: { flexDirection: "row", flexWrap: "wrap", gap: SIZES.md },
    soundCard: {
      width: "47%",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    soundCardPlaying: { borderColor: colors.primary, borderWidth: 2 },
    soundImageContainer: {
      height: 100,
      backgroundColor: colors.surface,
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
    },
    soundEmoji: { fontSize: 48 },
    playingOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.4)",
      justifyContent: "center",
      alignItems: "center",
    },
    favoriteButton: { position: "absolute", top: SIZES.sm, right: SIZES.sm },
    soundName: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.textPrimary,
      paddingHorizontal: SIZES.sm,
      paddingTop: SIZES.sm,
    },
    soundMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: SIZES.sm,
      paddingBottom: SIZES.sm,
      paddingTop: 4,
    },
    soundDuration: { fontSize: SIZES.fontXs, color: colors.textMuted },
    binauralCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.md,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    binauralCardPlaying: { borderColor: colors.primary, borderWidth: 2 },
    binauralIcon: { marginRight: SIZES.md },
    binauralIconGradient: {
      width: 48,
      height: 48,
      borderRadius: SIZES.radiusMd,
      justifyContent: "center",
      alignItems: "center",
    },
    binauralContent: { flex: 1 },
    binauralName: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    binauralMeta: {
      fontSize: SIZES.fontSm,
      color: colors.textMuted,
      marginTop: 2,
    },
    binauralPlayButton: { padding: SIZES.sm },
    nowPlayingBar: {
      position: "absolute",
      bottom: 90,
      left: SIZES.md,
      right: SIZES.md,
      borderRadius: SIZES.radiusLg,
      overflow: "hidden",
      ...SHADOWS.large,
    },
    nowPlayingGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: SIZES.md,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: SIZES.radiusLg,
    },
    nowPlayingInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
    nowPlayingIcon: {
      width: 44,
      height: 44,
      borderRadius: SIZES.radiusSm,
      backgroundColor: colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: SIZES.sm,
    },
    nowPlayingEmoji: { fontSize: 24 },
    nowPlayingTitle: {
      fontSize: SIZES.fontMd,
      fontWeight: "600",
      color: colors.textPrimary,
    },
    nowPlayingTime: {
      fontSize: SIZES.fontXs,
      color: colors.primary,
      marginTop: 2,
    },
    nowPlayingControls: {
      flexDirection: "row",
      alignItems: "center",
      gap: SIZES.sm,
    },
    volumeButton: { padding: SIZES.xs },
    stopButton: { padding: SIZES.xs },
    pauseButton: { borderRadius: 22, overflow: "hidden" },
    pauseButtonGradient: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 22,
    },

    // Modal styles
    modalContainer: { flex: 1 },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SIZES.lg,
      paddingTop: SIZES.xl,
      paddingBottom: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: SIZES.fontXl,
      fontWeight: "bold",
      color: colors.textPrimary,
    },
    modalCloseButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.cardBackground,
      justifyContent: "center",
      alignItems: "center",
    },
    modalGrid: { padding: SIZES.lg },
    modalList: { padding: SIZES.lg },
    binauralInfo: {
      fontSize: SIZES.fontSm,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: SIZES.lg,
      padding: SIZES.md,
      backgroundColor: colors.cardBackground,
      borderRadius: SIZES.radiusMd,
    },
  });
