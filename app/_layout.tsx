// app/_layout.tsx - COMPLETELY FIXED VERSION
import React from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  console.log("RootLayout: Component rendered or re-rendered");

  // Gen Z color palette
  const theme = {
    colors: {
      primary: colorScheme === 'dark' ? '#FF6B6B' : '#4ECDC4',
      secondary: colorScheme === 'dark' ? '#4ECDC4' : '#FF6B6B',
      background: colorScheme === 'dark' ? '#0A0A0A' : '#FAFAFA',
      surface: colorScheme === 'dark' ? '#1A1A1A' : '#FFFFFF',
      surfaceVariant: colorScheme === 'dark' ? '#2A2A2A' : '#F5F5F5',
      text: colorScheme === 'dark' ? '#FFFFFF' : '#1A1A1A',
      textSecondary: colorScheme === 'dark' ? '#B0B0B0' : '#666666',
      accent: colorScheme === 'dark' ? '#A855F7' : '#8B5CF6',
    },
  };

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        {/* FIXED: Proper StatusBar configuration */}
        <StatusBar 
          style={colorScheme === 'dark' ? 'light' : 'dark'}
          backgroundColor="transparent"
          translucent={true}
        />
        <Stack 
          screenOptions={{ 
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
            // FIXED: Proper screen transitions
            animation: 'slide_from_right',
            gestureEnabled: true,
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="auth" options={{ headerShown: false }} />
          <Stack.Screen 
            name="syllabus/[subjectId]" 
            options={{ 
              headerShown: true,
              headerStyle: { 
                backgroundColor: theme.colors.surface,
              },
              headerTitleStyle: { 
                color: theme.colors.text,
                fontSize: 18,
                fontWeight: '600'
              },
              headerTintColor: theme.colors.primary,
            }} 
          />
          <Stack.Screen 
            name="syllabus/[subjectId]/[unitId]" 
            options={{ 
              headerShown: true,
              headerStyle: { 
                backgroundColor: theme.colors.surface,
              },
              headerTitleStyle: { 
                color: theme.colors.text,
                fontSize: 18,
                fontWeight: '600'
              },
              headerTintColor: theme.colors.primary,
            }} 
          />
          <Stack.Screen 
            name="syllabus/[subjectId]/[topicId]" 
            options={{ 
              headerShown: true,
              headerStyle: { 
                backgroundColor: theme.colors.surface,
              },
              headerTitleStyle: { 
                color: theme.colors.text,
                fontSize: 18,
                fontWeight: '600'
              },
              headerTintColor: theme.colors.primary,
            }} 
          />
          <Stack.Screen 
            name="manage/syllabus" 
            options={{ 
              headerShown: true,
              headerStyle: { 
                backgroundColor: theme.colors.surface,
              },
              headerTitleStyle: { 
                color: theme.colors.text,
                fontSize: 18,
                fontWeight: '600'
              },
              headerTintColor: theme.colors.primary,
            }} 
          />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
  );
}