// app/index.tsx - VERSION WITHOUT LINEAR GRADIENT
import React, { useEffect, useState } from 'react';
import { 
  View, 
  ActivityIndicator, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  useColorScheme,
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppwrite } from '../hooks/useAppwrite';
import { getCurrentUser } from '../utils/auth';

const { width, height } = Dimensions.get('window');

// Define error type
interface AppwriteError {
  code?: number;
  message?: string;
}

export default function Index() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const [retryCount, setRetryCount] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  
  const { data: user, isLoading, error, refetch } = useAppwrite(getCurrentUser) as {
    data: any;
    isLoading: boolean;
    error: AppwriteError | null;
    refetch: () => void;
  };

  // Gen Z color palette
  const colors = {
    primary: isDark ? '#FF6B6B' : '#4ECDC4',
    secondary: isDark ? '#4ECDC4' : '#FF6B6B',
    background: isDark ? '#0A0A0A' : '#FAFAFA',
    surface: isDark ? '#1A1A1A' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1A1A1A',
    textSecondary: isDark ? '#B0B0B0' : '#666666',
    accent: isDark ? '#A855F7' : '#8B5CF6',
    success: '#10B981',
    danger: '#EF4444',
  };

  useEffect(() => {
    console.log("Index: Effect triggered", { user, isLoading, error, hasNavigated });
    
    // Prevent multiple navigations
    if (hasNavigated) return;
    
    if (!isLoading) {
      if (user) {
        console.log("Index: User authenticated, navigating to main app");
        setHasNavigated(true);
        // Use replace to prevent back navigation to loading screen
        setTimeout(() => {
          router.replace('/(tabs)/home');
        }, 500); // Small delay for smooth transition
      } else if (!error || error?.code === 401) {
        console.log("Index: No user found, navigating to login");
        setHasNavigated(true);
        setTimeout(() => {
          router.replace('/auth/login');
        }, 500);
      }
    }
  }, [user, isLoading, error, router, hasNavigated]);

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    setHasNavigated(false); // Reset navigation flag
    refetch();
  };

  const styles = getStyles(isDark, colors, insets);

  // Show error state with retry option
  if (error && error?.code !== 401) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? "light" : "dark"} />
        
        <View style={styles.gradient}>
          <View style={styles.errorContainer}>
            <View style={[styles.errorIcon, { backgroundColor: colors.danger + '20' }]}>
              <MaterialCommunityIcons name="wifi-off" size={48} color={colors.danger} />
            </View>
            
            <Text style={styles.errorTitle}>Connection Error</Text>
            
            <Text style={styles.errorText}>
              Unable to connect to the server. Please check your internet connection and try again.
            </Text>
            
            <View style={[styles.errorDetails, { backgroundColor: colors.surface }]}>
              <MaterialCommunityIcons name="information" size={16} color={colors.textSecondary} />
              <Text style={styles.errorDetailsText}>
                {error?.message || 'Unknown error occurred'}
              </Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.retryButton, { backgroundColor: colors.primary }]} 
              onPress={handleRetry}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>
                {retryCount > 0 ? `Retry (${retryCount + 1})` : 'Try Again'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Show loading spinner while checking authentication
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.gradient}>
        <View style={styles.loadingContainer}>
          <View style={[styles.logoContainer, { backgroundColor: colors.primary + '20' }]}>
            <MaterialCommunityIcons name="school" size={64} color={colors.primary} />
          </View>
          
          <Text style={styles.appName}>StudyBuddy</Text>
          
          <View style={styles.loadingIndicator}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>
              {isLoading ? 'Checking authentication...' : 'Getting ready...'}
            </Text>
          </View>
          
          <View style={styles.loadingDots}>
            {[0, 1, 2].map((index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  { backgroundColor: colors.primary },
                ]}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const getStyles = (isDark: boolean, colors: any, insets: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 40,
    textAlign: 'center',
  },
  loadingIndicator: {
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.3,
  },
  errorContainer: {
    alignItems: 'center',
    paddingHorizontal: 40,
    maxWidth: width - 40,
  },
  errorIcon: {
    width: 100,
    height: 100,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  errorDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 32,
    gap: 8,
  },
  errorDetailsText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'monospace',
    flex: 1,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
    borderRadius: 16,
    minWidth: 160,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});