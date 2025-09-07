// app/(tabs)/_layout.tsx - GEN Z REDESIGN
import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const isDark = colorScheme === 'dark';

  // Gen Z color palette
  const colors = {
    primary: isDark ? '#FF6B6B' : '#4ECDC4',
    secondary: isDark ? '#4ECDC4' : '#FF6B6B',
    background: isDark ? '#0A0A0A' : '#FAFAFA',
    surface: isDark ? '#1A1A1A' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1A1A1A',
    textSecondary: isDark ? '#B0B0B0' : '#666666',
    accent: isDark ? '#A855F7' : '#8B5CF6',
    inactive: isDark ? '#4A4A4A' : '#CCCCCC',
  };

  return (
    <Tabs
      screenOptions={{
        // FIXED: Modern tab bar styling
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          height: 60 + (Platform.OS === 'ios' ? insets.bottom : 0),
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 8,
          paddingTop: 8,
          // Modern blur effect (iOS style)
          ...(Platform.OS === 'ios' && {
            position: 'absolute',
            backgroundColor: isDark ? 'rgba(26, 26, 26, 0.9)' : 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
          }),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginBottom: -2,
        },
        headerShown: false,
        // Smooth animations
        animation: 'shift',
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              name={focused ? "home" : "home-outline"} 
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="subjects"
        options={{
          title: 'Subjects',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              name={focused ? "book" : "book-outline"} 
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="timetable"
        options={{
          title: 'Schedule',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              name={focused ? "calendar" : "calendar-outline"} 
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              name={focused ? "check-circle" : "check-circle-outline"} 
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              name={focused ? "account-circle" : "account-circle-outline"} 
              color={color}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

interface TabBarIconProps {
  name: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: string;
  focused: boolean;
}

function TabBarIcon({ name, color, focused }: TabBarIconProps) {
  return (
    <MaterialCommunityIcons 
      name={name} 
      size={focused ? 26 : 24} 
      color={color}
      style={{
        // Subtle animation effect
        transform: [{ scale: focused ? 1.1 : 1 }],
      }}
    />
  );
}