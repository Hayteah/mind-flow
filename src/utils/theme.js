// theme.js
// This file contains all the colors and styling constants for our app
// Using a theme file means we can easily change colors in one place

export const COLORS = {
  // Primary colors - the main brand colors
  primary: "#6366f1", // Indigo - main accent color
  primaryDark: "#4f46e5", // Darker indigo for pressed states
  primaryLight: "#a5b4fc", // Light indigo for backgrounds

  // Background colors
  background: "#0f0f1a", // Dark navy - main background
  cardBackground: "#1a1a2e", // Slightly lighter for cards

  // Text colors
  textPrimary: "#ffffff", // White - main text
  textSecondary: "#9ca3af", // Gray - secondary text
  textMuted: "#6b7280", // Darker gray - muted text

  // Status colors
  success: "#10b981", // Green - for completed habits
  warning: "#f59e0b", // Orange - for streaks
  error: "#ef4444", // Red - for errors

  // Mood colors - used in mood tracker
  moodGreat: "#10b981", // Green
  moodGood: "#6366f1", // Indigo
  moodOkay: "#f59e0b", // Orange
  moodBad: "#f97316", // Dark orange
  moodTerrible: "#ef4444", // Red

  // Other
  border: "#2d2d44", // Border color
  overlay: "rgba(0,0,0,0.5)", // For modals
};

export const FONTS = {
  regular: "System",
  bold: "System",
};

export const SIZES = {
  // Padding and margins
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,

  // Border radius
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 24,

  // Font sizes
  fontSm: 12,
  fontMd: 14,
  fontLg: 16,
  fontXl: 20,
  fontXxl: 24,
  fontTitle: 32,
};
