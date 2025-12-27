// App.js
// Main entry point with professional tab bar icons

import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

// Import screens
import HomeScreen from "./src/screens/HomeScreen";
import HabitsScreen from "./src/screens/HabitsScreen";
import CalendarScreen from "./src/screens/Calendarscreen";
import MoodScreen from "./src/screens/MoodScreen";
import SettingsScreen from "./src/screens/SettingsScreen";

// Import theme
import { COLORS } from "./src/utils/theme";

const Tab = createBottomTabNavigator();

// Icon mapping for each tab
const TAB_ICONS = {
  Home: {
    focused: "home",
    unfocused: "home-outline",
  },
  Habits: {
    focused: "checkmark-circle",
    unfocused: "checkmark-circle-outline",
  },
  Calendar: {
    focused: "calendar",
    unfocused: "calendar-outline",
  },
  Mood: {
    focused: "happy",
    unfocused: "happy-outline",
  },
  Sounds: {
    focused: "musical-notes",
    unfocused: "musical-notes-outline",
  },
  Settings: {
    focused: "settings",
    unfocused: "settings-outline",
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              const iconName = focused
                ? TAB_ICONS[route.name].focused
                : TAB_ICONS[route.name].unfocused;

              return <Ionicons name={iconName} size={22} color={color} />;
            },
            tabBarStyle: {
              backgroundColor: COLORS.cardBackground,
              borderTopColor: COLORS.border,
              borderTopWidth: 1,
              height: 85,
              paddingTop: 8,
              paddingBottom: 28,
            },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
            tabBarLabelStyle: {
              fontSize: 10,
              fontWeight: "500",
              marginTop: 2,
            },
            headerShown: false,
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} />

          <Tab.Screen name="Habits" component={HabitsScreen} />

          <Tab.Screen name="Calendar" component={CalendarScreen} />

          <Tab.Screen name="Mood" component={MoodScreen} />

          <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
