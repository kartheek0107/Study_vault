// components/TopicCard.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function TopicCard({ topic, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.cardText}>{topic.name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { padding: 15, backgroundColor: '#e8f5e9', marginVertical: 5, borderRadius: 8, elevation: 2 },
  cardText: { fontSize: 18, color: '#1b5e20' },
});