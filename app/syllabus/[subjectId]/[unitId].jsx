// app/syllabus/[subjectId]/[unitId].jsx - Unit Detail Screen  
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
import { useAppwrite } from '../../../hooks/useAppwrite';
import { getCurrentUser } from '../../../utils/auth';
import { getUnitById, getTopicsForUnit, createTopic, deleteTopic } from '../../../utils/syllabus';

export default function UnitDetailScreen() {
  const { subjectId, unitId } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  const { data: unit, isLoading: unitLoading } = useAppwrite(
    () => getUnitById(unitId),
    [unitId]
  );
  
  const { data: rawTopics, refetch: refetchTopics } = useAppwrite(
    () => getTopicsForUnit(unitId, userId),
    [unitId, userId]
  );

  // Safety check for topics
  const topics = React.useMemo(() => {
    if (!rawTopics) return [];
    if (Array.isArray(rawTopics)) return rawTopics.filter(topic => topic && topic.$id);
    if (rawTopics.documents && Array.isArray(rawTopics.documents)) {
      return rawTopics.documents.filter(topic => topic && topic.$id);
    }
    return [];
  }, [rawTopics]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const styles = getStyles(isDark);

  const handleAddTopic = async () => {
    if (!newTopicName.trim()) {
      Alert.alert('Error', 'Please enter a topic name.');
      return;
    }
    
    setIsCreating(true);
    try {
      await createTopic(newTopicName.trim(), unitId, userId);
      Alert.alert('Success', 'Topic added successfully!');
      setNewTopicName('');
      setModalVisible(false);
      refetchTopics();
    } catch (error) {
      console.error('Failed to create topic:', error);
      Alert.alert('Error', `Failed to add topic: ${error.message || 'Unknown error'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteTopic = async (topicId, topicName) => {
    Alert.alert(
      "Delete Topic",
      `Are you sure you want to delete "${topicName}"? This will also delete all related notes.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteTopic(topicId);
              Alert.alert('Success', 'Topic deleted successfully!');
              refetchTopics();
            } catch (error) {
              console.error('Failed to delete topic:', error);
              Alert.alert('Error', `Failed to delete topic: ${error.message || 'Unknown error'}`);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const navigateToTopic = (topic) => {
    router.push(`/syllabus/${subjectId}/${topic.$id}`);
  };

  if (unitLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading unit...</Text>
      </View>
    );
  }

  if (!unit) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unit not found</Text>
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
        <Text style={styles.title}>{unit.name}</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Topics List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Topics ({topics.length})</Text>
        
        {topics.length > 0 ? (
          <View style={styles.topicsContainer}>
            {topics.map((topic, index) => (
              <TouchableOpacity
                key={topic.$id}
                style={styles.topicCard}
                onPress={() => navigateToTopic(topic)}
              >
                <View style={styles.topicCardContent}>
                  <View style={styles.topicInfo}>
                    <Text style={styles.topicNumber}>Topic {index + 1}</Text>
                    <Text style={styles.topicName}>{topic.name}</Text>
                  </View>
                  <View style={styles.topicActions}>
                    <TouchableOpacity
                      style={styles.deleteTopicButton}
                      onPress={() => handleDeleteTopic(topic.$id, topic.name)}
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
            <Ionicons name="document-text-outline" size={48} color={isDark ? '#666666' : '#CCCCCC'} />
            <Text style={styles.emptyStateText}>No topics yet</Text>
            <Text style={styles.emptyStateSubtext}>Add your first topic to start taking notes</Text>
            <TouchableOpacity 
              style={styles.emptyStateButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.emptyStateButtonText}>Add Topic</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Add Topic Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Topic</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Topic Name:</Text>
              <TextInput
                style={styles.formInput}
                value={newTopicName}
                onChangeText={setNewTopicName}
                placeholder="Enter topic name (e.g., Definitions, Examples)"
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
                onPress={handleAddTopic}
                disabled={isCreating}
              >
                <Text style={styles.saveButtonText}>
                  {isCreating ? 'Adding...' : 'Add Topic'}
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
  topicsContainer: {
    gap: 12,
  },
  topicCard: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  topicCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  topicInfo: {
    flex: 1,
  },
  topicNumber: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '600',
  },
  topicName: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
    marginTop: 4,
  },
  topicActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteTopicButton: {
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
    backgroundColor: '#34C759',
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
    backgroundColor: '#34C759',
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