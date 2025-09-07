// components/TimetableSlot.js
import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';

export default function TimetableSlot({ slot, onEdit, onDelete }) {
  return (
    <View style={styles.container}>
      <View style={styles.infoContainer}>
        <Text style={styles.slotNumber}>Slot {slot.slot}</Text>
        <Text style={styles.time}>{slot.time}</Text>
        <Text style={styles.subject}>{slot.subject}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Edit" onPress={() => onEdit(slot)} />
        <Button title="Delete" onPress={() => onDelete(slot.$id)} color="red" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f0f8ff',
    marginVertical: 5,
    borderRadius: 8,
    elevation: 1,
  },
  infoContainer: { flex: 1 },
  slotNumber: { fontWeight: 'bold', fontSize: 16 },
  time: { fontSize: 14, color: '#555' },
  subject: { fontSize: 16, marginTop: 2 },
  buttonContainer: { flexDirection: 'row', gap: 10 },
});