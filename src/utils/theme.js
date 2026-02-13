// theme.js
// Theme configuration matching the beautiful MindFlow prototype design

export const LIGHT_COLORS = {
  // Primary accent - mint green
  primary: "#13eca4",
  primaryDark: "#0fd693",
  primaryLight: "#39E079",

  // Background colors
  background: "#f6f8f7",
  cardBackground: "#ffffff",
  surface: "#ffffff",

  // Text colors
  textPrimary: "#1e293b",
  textSecondary: "#64748b",
  textMuted: "#9db9b0",

  // Status colors
  success: "#13eca4",
  warning: "#f59e0b",
  error: "#ef4444",

  // Mood colors
  moodGreat: "#13eca4",
  moodGood: "#39E079",
  moodOkay: "#f59e0b",
  moodBad: "#f97316",
  moodTerrible: "#ef4444",

  // Other
  border: "#e2e8f0",
  overlay: "rgba(0,0,0,0.5)",

  // Tab bar
  tabBarBackground: "#ffffff",
  tabBarBorder: "#e2e8f0",

  // Gradients and special
  surfaceLight: "#ffffff",
  cardBorder: "rgba(0,0,0,0.05)",
};

export const DARK_COLORS = {
  // Primary accent - mint green (same in both modes)
  primary: "#13eca4",
  primaryDark: "#0fd693",
  primaryLight: "#39E079",

  // Background colors - deep dark green/teal
  background: "#10221c",
  cardBackground: "#162e26",
  surface: "#1c2e28",

  // Text colors
  textPrimary: "#ffffff",
  textSecondary: "#9db9b0",
  textMuted: "#6b8f82",

  // Status colors
  success: "#13eca4",
  warning: "#f59e0b",
  error: "#ef4444",

  // Mood colors
  moodGreat: "#13eca4",
  moodGood: "#39E079",
  moodOkay: "#f59e0b",
  moodBad: "#f97316",
  moodTerrible: "#ef4444",

  // Other
  border: "rgba(255,255,255,0.05)",
  overlay: "rgba(0,0,0,0.7)",

  // Tab bar
  tabBarBackground: "rgba(16,34,28,0.95)",
  tabBarBorder: "rgba(255,255,255,0.05)",

  // Gradients and special
  surfaceLight: "#1c2e28",
  cardBorder: "rgba(255,255,255,0.05)",
};

// Default export for backward compatibility
export const COLORS = DARK_COLORS;

export const SIZES = {
  // Padding and margins
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  // Border radius
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 24,
  radiusFull: 9999,

  // Font sizes
  fontXs: 10,
  fontSm: 12,
  fontMd: 14,
  fontLg: 16,
  fontXl: 20,
  fontXxl: 24,
  fontTitle: 28,
  fontHero: 32,
};

// Shadow styles for cards
export const SHADOWS = {
  small: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: "#13eca4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  glow: {
    shadowColor: "#13eca4",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
};
