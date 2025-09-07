// app/(tabs)/profile.jsx - FIXED VERSION
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser, logout } from '../../utils/auth';

export default function ProfileScreen() {
  console.log("ProfileScreen: Component rendered");
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { data: user, refetch: refetchUser } = useAppwrite(getCurrentUser);

  const styles = getStyles(isDark);

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          onPress: async () => {
            try {
              console.log("ProfileScreen: Logout initiated");
              await logout();
              console.log("ProfileScreen: Logout successful, triggering refetch");
              refetchUser();
            } catch (error) {
              console.error("ProfileScreen: Logout failed:", error);
              Alert.alert('Logout Error', 'Could not log out. Please try again.');
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const handleExport = () => {
    console.log("ProfileScreen: Export button pressed (feature disabled)");
    Alert.alert(
      'Export Not Available',
      'The export feature is currently disabled.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      <View style={styles.userInfo}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person-circle" size={80} color={isDark ? '#666666' : '#CCCCCC'} />
        </View>
        
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Name</Text>
          <Text style={styles.infoValue}>{user?.name || 'N/A'}</Text>
        </View>
        
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email || 'N/A'}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
          <Ionicons name="download-outline" size={20} color="#007AFF" />
          <Text style={styles.exportButtonText}>Export Data</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const getStyles = (isDark) => StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: isDark ? '#000000' : '#FFFFFF' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 30, 
    textAlign: 'center',
    color: isDark ? '#FFFFFF' : '#000000'
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarContainer: {
    marginBottom: 20,
  },
  infoCard: { 
    padding: 15, 
    backgroundColor: isDark ? '#1C1C1E' : '#F8F8F8', 
    borderRadius: 8, 
    marginBottom: 15,
    width: '100%',
  },
  infoLabel: { 
    fontWeight: 'bold', 
    fontSize: 16,
    color: isDark ? '#FFFFFF' : '#000000',
    marginBottom: 5,
  },
  infoValue: { 
    fontSize: 16,
    color: isDark ? '#CCCCCC' : '#666666',
  },
  buttonContainer: { 
    gap: 15,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDark ? '#1C1C1E' : '#F8F8F8',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  exportButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 10,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});