// import { StatusBar } from 'expo-status-bar';
// import { StyleSheet, Text, View } from 'react-native';

// export default function App() {
//   return (
//     <View style={styles.container}>
//       <Text>Open up App.js to start working on your app!</Text>
//       <StatusBar style="auto" />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });
// App.js
// This is the main entry point of your app
// It sets up the navigation structure with bottom tabs

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import our screens
import HomeScreen from './src/screens/HomeScreen';
import HabitsScreen from './src/screens/HabitsScreen';
import MoodScreen from './src/screens/MoodScreen';
import SoundsScreen from './src/screens/SoundsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Import theme colors
import { COLORS } from './src/utils/theme';

// Create the bottom tab navigator
// This is what creates the tab bar at the bottom of the screen
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    // SafeAreaProvider handles the notch/status bar on different phones
    <SafeAreaProvider>
      {/* StatusBar controls the top bar of the phone (time, battery, etc.) */}
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      
      {/* NavigationContainer is required - it manages the navigation state */}
      <NavigationContainer>
        {/* Tab.Navigator creates the bottom tab bar */}
        <Tab.Navigator
          // screenOptions applies settings to all screens
          screenOptions={{
            // Style the tab bar
            tabBarStyle: {
              backgroundColor: COLORS.cardBackground,
              borderTopColor: COLORS.border,
              borderTopWidth: 1,
              height: 85,
              paddingTop: 10,
              paddingBottom: 25,
            },
            // Active tab color
            tabBarActiveTintColor: COLORS.primary,
            // Inactive tab color
            tabBarInactiveTintColor: COLORS.textMuted,
            // Label style
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '500',
            },
            // Hide the header (we'll make our own in each screen)
            headerShown: false,
          }}
        >
          {/* Each Tab.Screen is a tab in the bottom bar */}
          
          <Tab.Screen 
            name="Home" 
            component={HomeScreen}
            options={{
              // tabBarIcon receives { focused, color, size } and returns an icon
              tabBarIcon: ({ focused }) => (
                // We're using emojis as icons for simplicity
                // In production, you'd use a proper icon library
                <TabIcon emoji="🏠" focused={focused} />
              ),
            }}
          />
          
          <Tab.Screen 
            name="Habits" 
            component={HabitsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="✅" focused={focused} />
              ),
            }}
          />
          
          <Tab.Screen 
            name="Mood" 
            component={MoodScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="😊" focused={focused} />
              ),
            }}
          />
          
          <Tab.Screen 
            name="Sounds" 
            component={SoundsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="🎵" focused={focused} />
              ),
            }}
          />
          
          <Tab.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon emoji="⚙️" focused={focused} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// Simple component for tab icons using emojis
// In a real app, you'd use @expo/vector-icons or similar
import { View, Text } from 'react-native';

function TabIcon({ emoji, focused }) {
  return (
    <View style={{ 
      opacity: focused ? 1 : 0.5,
      transform: [{ scale: focused ? 1.1 : 1 }],
    }}>
      <Text style={{ fontSize: 24 }}>{emoji}</Text>
    </View>
  );
}