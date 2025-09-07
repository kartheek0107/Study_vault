// components/UnitCard.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function UnitCard({ unit, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.cardText}>{unit.name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { padding: 15, backgroundColor: '#f3e5f5', marginVertical: 5, borderRadius: 8, elevation: 2 },
  cardText: { fontSize: 18, color: '#4a148c' },
});