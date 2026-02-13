// ThemeContext.js
// Global theme context for dark/light mode switching

import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LIGHT_COLORS, DARK_COLORS, SIZES } from "./theme";

const THEME_STORAGE_KEY = "@mindflow_theme";

// Create the context
const ThemeContext = createContext();

// Theme Provider component
export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved !== null) {
        setIsDarkMode(saved === "dark");
      } else {
        // If no preference saved, use system preference
        setIsDarkMode(systemColorScheme === "dark");
      }
    } catch (error) {
      console.log("Error loading theme:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const toggleTheme = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);

    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode ? "dark" : "light");
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const setTheme = async (mode) => {
    const dark = mode === "dark";
    setIsDarkMode(dark);

    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  // Get current colors based on theme
  const colors = isDarkMode ? DARK_COLORS : LIGHT_COLORS;

  const value = {
    isDarkMode,
    colors,
    sizes: SIZES,
    toggleTheme,
    setTheme,
    isLoaded,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Custom hook to use theme
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

export default ThemeContext;
