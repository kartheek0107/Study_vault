// app/(tabs)/timetable.jsx - FIXED VERSION WITHOUT NOTIFICATIONS
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  Modal, 
  TextInput, 
  TouchableOpacity,
  useColorScheme
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser } from '../../utils/auth';
import { getSubjects } from '../../utils/syllabus';
import { getTimetableForDay, saveTimetableSlot, deleteTimetableSlot } from '../../utils/timetable';

const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function TimetableScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  // SAFETY CHECK: Ensure subjects is always an array
  const { data: rawSubjects } = useAppwrite(getSubjects);
  const subjects = React.useMemo(() => {
    if (!rawSubjects) return [];
    if (Array.isArray(rawSubjects)) return rawSubjects.filter(s => s && s.$id);
    if (rawSubjects.documents && Array.isArray(rawSubjects.documents)) {
      return rawSubjects.documents.filter(s => s && s.$id);
    }
    return [];
  }, [rawSubjects]);

  const [selectedDay, setSelectedDay] = useState(DAYS_OF_WEEK[0]);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Form state for adding/editing slots
  const [slotForm, setSlotForm] = useState({
    slot: '',
    time: '',
    subject: '',
  });

  const { data: rawSlotsData, isLoading, refetch } = useAppwrite(
    () => getTimetableForDay(selectedDay, userId),
    [selectedDay, userId]
  );

  // SAFETY CHECK: Ensure slots is always an array
  const slots = React.useMemo(() => {
    if (!rawSlotsData) return [];
    if (Array.isArray(rawSlotsData)) return rawSlotsData.filter(slot => slot && slot.$id);
    if (rawSlotsData.documents && Array.isArray(rawSlotsData.documents)) {
      return rawSlotsData.documents.filter(slot => slot && slot.$id);
    }
    return [];
  }, [rawSlotsData]);

  const styles = getStyles(isDark);

  const handleSaveSlot = async () => {
    if (!slotForm.slot || !slotForm.time || !slotForm.subject) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      await saveTimetableSlot(selectedDay, slotForm.slot, slotForm.time, slotForm.subject, userId);
      Alert.alert('Success', 'Timetable slot saved.');
      setModalVisible(false);
      resetForm();
      refetch();
    } catch (error) {
      console.error("Error saving slot:", error);
      Alert.alert('Error', 'Failed to save timetable slot.');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    Alert.alert(
      "Delete Slot",
      "Are you sure you want to delete this timetable slot?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteTimetableSlot(slotId);
              Alert.alert('Success', 'Timetable slot deleted.');
              refetch();
            } catch (error) {
              console.error("Error deleting slot:", error);
              Alert.alert('Error', 'Failed to delete timetable slot.');
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const resetForm = () => {
    setSlotForm({
      slot: '',
      time: '',
      subject: '',
    });
  };

  const handleAddSlot = () => {
    const maxSlot = slots.reduce((max, s) => {
      const slotNum = parseInt(s.slot) || 0;
      return slotNum > max ? slotNum : max;
    }, 0);
    setSlotForm(prev => ({ ...prev, slot: (maxSlot + 1).toString() }));
    setModalVisible(true);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Timetable</Text>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Timetable</Text>
      
      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Select Day:</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedDay}
            style={[styles.picker, { color: isDark ? '#FFFFFF' : '#000000' }]}
            onValueChange={(itemValue) => setSelectedDay(itemValue)}
            dropdownIconColor={isDark ? '#FFFFFF' : '#000000'}
          >
            {DAYS_OF_WEEK.map(day => (
              <Picker.Item 
                key={day} 
                label={day.charAt(0).toUpperCase() + day.slice(1)} 
                value={day} 
              />
            ))}
          </Picker>
        </View>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={handleAddSlot}>
        <Text style={styles.addButtonText}>Add New Slot</Text>
      </TouchableOpacity>

      {slots.map((slot) => {
        const subject = subjects.find(s => s.$id === slot.subjectId);
        return (
          <View key={slot.$id} style={styles.slotContainer}>
            <View style={styles.slotInfo}>
              <Text style={styles.slotTitle}>Slot {slot.slot}</Text>
              <Text style={styles.slotTime}>{slot.time}</Text>
              <Text style={styles.slotSubject}>{subject?.name || 'Unknown Subject'}</Text>
            </View>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteSlot(slot.$id)}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        );
      })}

      {slots.length === 0 && !isLoading && (
        <Text style={styles.emptyText}>No timetable slots for {selectedDay}.</Text>
      )}

      {/* Add/Edit Slot Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Timetable Slot</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Slot Number:</Text>
              <TextInput
                style={styles.formInput}
                value={slotForm.slot}
                onChangeText={(text) => setSlotForm(prev => ({ ...prev, slot: text }))}
                placeholder="1, 2, 3..."
                placeholderTextColor={isDark ? '#666666' : '#999999'}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Time (HH:MM):</Text>
              <TextInput
                style={styles.formInput}
                value={slotForm.time}
                onChangeText={(text) => setSlotForm(prev => ({ ...prev, time: text }))}
                placeholder="09:00"
                placeholderTextColor={isDark ? '#666666' : '#999999'}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Subject:</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={slotForm.subject}
                  style={[styles.picker, { color: isDark ? '#FFFFFF' : '#000000' }]}
                  onValueChange={(itemValue) => setSlotForm(prev => ({ ...prev, subject: itemValue }))}
                >
                  <Picker.Item label="Select Subject" value="" />
                  {subjects.map(subject => (
                    <Picker.Item key={subject.$id} label={subject.name} value={subject.$id} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveSlot}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const getStyles = (isDark) => StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 15, 
    backgroundColor: isDark ? '#000000' : '#FFFFFF' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    textAlign: 'center',
    color: isDark ? '#FFFFFF' : '#000000'
  },
  pickerContainer: { marginBottom: 20 },
  pickerLabel: { 
    fontSize: 16, 
    marginBottom: 5,
    color: isDark ? '#FFFFFF' : '#000000'
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: isDark ? '#444444' : '#CCCCCC',
    borderRadius: 8,
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF'
  },
  picker: { height: 50, width: '100%' },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20
  },
  addButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600'
  },
  slotContainer: {
    flexDirection: 'row',
    backgroundColor: isDark ? '#1C1C1E' : '#F8F8F8',
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden'
  },
  slotInfo: {
    flex: 1,
    padding: 15
  },
  slotTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#000000'
  },
  slotTime: {
    fontSize: 14,
    color: '#007AFF',
    marginTop: 2
  },
  slotSubject: {
    fontSize: 14,
    color: isDark ? '#CCCCCC' : '#666666',
    marginTop: 2
  },
  deleteButton: {
    backgroundColor: '#FF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: '600'
  },
  emptyText: { 
    textAlign: 'center', 
    marginTop: 20, 
    color: isDark ? '#CCCCCC' : '#888888'
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: isDark ? '#CCCCCC' : '#888888'
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: isDark ? '#FFFFFF' : '#000000'
  },
  formGroup: {
    marginBottom: 15
  },
  formLabel: {
    fontSize: 16,
    marginBottom: 5,
    color: isDark ? '#FFFFFF' : '#000000'
  },
  formInput: {
    borderWidth: 1,
    borderColor: isDark ? '#444444' : '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: isDark ? '#2C2C2E' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000'
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 5
  },
  cancelButton: {
    backgroundColor: isDark ? '#48484A' : '#E0E0E0'
  },
  saveButton: {
    backgroundColor: '#007AFF'
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000'
  },
  saveButtonText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF'
  }
});