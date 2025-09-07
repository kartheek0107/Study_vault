// components/SubjectCard.js - ENHANCED VERSION WITH DARK MODE
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SubjectCard({ subject, onPress, isDark = false }) {
  // Safety check for subject object
  if (!subject || !subject.name) {
    return null;
  }

  const styles = getStyles(isDark);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <View style={styles.iconContainer}>
          <Ionicons 
            name="book" 
            size={24} 
            color={isDark ? '#007AFF' : '#0D47A1'} 
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.cardText} numberOfLines={2}>
            {subject.name}
          </Text>
          <Text style={styles.subText}>
            Tap to view details
          </Text>
        </View>
        <View style={styles.arrowContainer}>
          <Ionicons 
            name="chevron-forward" 
            size={20} 
            color={isDark ? '#AEAEB2' : '#8E8E93'} 
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const getStyles = (isDark) => StyleSheet.create({
  card: { 
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    marginVertical: 6,
    marginHorizontal: 10,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#2C2C2E' : 'transparent',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: isDark ? 'rgba(0, 122, 255, 0.1)' : 'rgba(13, 71, 161, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  cardText: { 
    fontSize: 17,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
    lineHeight: 22,
  },
  subText: {
    fontSize: 14,
    color: isDark ? '#AEAEB2' : '#8E8E93',
    marginTop: 2,
  },
  arrowContainer: {
    marginLeft: 8,
  },
});