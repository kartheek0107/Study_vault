// app/syllabus/[subjectId].jsx - Subject Detail Screen
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Modal,
  TextInput,
  useColorScheme 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser } from '../../utils/auth';
import { getSubjectById, getUnitsForSubject, createUnit, deleteUnit } from '../../utils/syllabus';

export default function SubjectDetailScreen() {
  const { subjectId } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  const { data: subject, isLoading: subjectLoading } = useAppwrite(
    () => getSubjectById(subjectId),
    [subjectId]
  );
  
  const { data: rawUnits, refetch: refetchUnits } = useAppwrite(
    () => getUnitsForSubject(subjectId, userId),
    [subjectId, userId]
  );

  // Safety check for units
  const units = React.useMemo(() => {
    if (!rawUnits) return [];
    if (Array.isArray(rawUnits)) return rawUnits.filter(unit => unit && unit.$id);
    if (rawUnits.documents && Array.isArray(rawUnits.documents)) {
      return rawUnits.documents.filter(unit => unit && unit.$id);
    }
    return [];
  }, [rawUnits]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const styles = getStyles(isDark);

  const handleAddUnit = async () => {
    if (!newUnitName.trim()) {
      Alert.alert('Error', 'Please enter a unit name.');
      return;
    }
    
    setIsCreating(true);
    try {
      await createUnit(newUnitName.trim(), subjectId, userId);
      Alert.alert('Success', 'Unit added successfully!');
      setNewUnitName('');
      setModalVisible(false);
      refetchUnits();
    } catch (error) {
      console.error('Failed to create unit:', error);
      Alert.alert('Error', `Failed to add unit: ${error.message || 'Unknown error'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteUnit = async (unitId, unitName) => {
    Alert.alert(
      "Delete Unit",
      `Are you sure you want to delete "${unitName}"? This will also delete all related topics and notes.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteUnit(unitId);
              Alert.alert('Success', 'Unit deleted successfully!');
              refetchUnits();
            } catch (error) {
              console.error('Failed to delete unit:', error);
              Alert.alert('Error', `Failed to delete unit: ${error.message || 'Unknown error'}`);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const navigateToUnit = (unit) => {
    router.push(`/syllabus/${subjectId}/${unit.$id}`);
  };

  if (subjectLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading subject...</Text>
      </View>
    );
  }

  if (!subject) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Subject not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={isDark ? '#FFFFFF' : '#000000'} />
        </TouchableOpacity>
        <Text style={styles.title}>{subject.name}</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Units List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Units ({units.length})</Text>
        
        {units.length > 0 ? (
          <View style={styles.unitsContainer}>
            {units.map((unit, index) => (
              <TouchableOpacity
                key={unit.$id}
                style={styles.unitCard}
                onPress={() => navigateToUnit(unit)}
              >
                <View style={styles.unitCardContent}>
                  <View style={styles.unitInfo}>
                    <Text style={styles.unitNumber}>Unit {index + 1}</Text>
                    <Text style={styles.unitName}>{unit.name}</Text>
                  </View>
                  <View style={styles.unitActions}>
                    <TouchableOpacity
                      style={styles.deleteUnitButton}
                      onPress={() => handleDeleteUnit(unit.$id, unit.name)}
                    >
                      <Ionicons name="trash" size={16} color="#FF4444" />
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={20} color={isDark ? '#AEAEB2' : '#8E8E93'} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={48} color={isDark ? '#666666' : '#CCCCCC'} />
            <Text style={styles.emptyStateText}>No units yet</Text>
            <Text style={styles.emptyStateSubtext}>Add your first unit to organize your study material</Text>
            <TouchableOpacity 
              style={styles.emptyStateButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.emptyStateButtonText}>Add Unit</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Add Unit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Unit</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Unit Name:</Text>
              <TextInput
                style={styles.formInput}
                value={newUnitName}
                onChangeText={setNewUnitName}
                placeholder="Enter unit name (e.g., Introduction, Chapter 1)"
                placeholderTextColor={isDark ? '#666666' : '#999999'}
                editable={!isCreating}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
                disabled={isCreating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, isCreating && styles.disabledButton]}
                onPress={handleAddUnit}
                disabled={isCreating}
              >
                <Text style={styles.saveButtonText}>
                  {isCreating ? 'Adding...' : 'Add Unit'}
                </Text>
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
    backgroundColor: isDark ? '#000000' : '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? '#000000' : '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? '#000000' : '#FFFFFF',
    padding: 20,
  },
  loadingText: {
    color: isDark ? '#FFFFFF' : '#000000',
    fontSize: 16,
  },
  errorText: {
    color: isDark ? '#FF453A' : '#FF3B30',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? '#48484A' : '#F2F2F7',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#000000',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#000000',
    marginBottom: 15,
  },
  unitsContainer: {
    gap: 12,
  },
  unitCard: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unitCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  unitInfo: {
    flex: 1,
  },
  unitNumber: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  unitName: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
    marginTop: 4,
  },
  unitActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteUnitButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: isDark ? '#AEAEB2' : '#8E8E93',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyStateButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: isDark ? '#FFFFFF' : '#000000',
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: isDark ? '#FFFFFF' : '#000000',
    fontWeight: '600',
  },
  formInput: {
    borderWidth: 1,
    borderColor: isDark ? '#444444' : '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: isDark ? '#2C2C2E' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: isDark ? '#48484A' : '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
  },
  saveButtonText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});