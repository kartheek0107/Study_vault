// app/manage/syllabus.jsx - COMPLETELY FIXED VERSION
import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, TextInput, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser } from '../../utils/auth';
import { getSubjects, createSubject, deleteSubject } from '../../utils/syllabus';

export default function ManageSyllabusScreen() {
  const [newSubjectName, setNewSubjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  
  // Get current user
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  // Get subjects with proper error handling
  const { data: subjects = [], refetch, isLoading } = useAppwrite(getSubjects);

  const handleAddSubject = async () => {
    if (!newSubjectName.trim()) {
      Alert.alert('Error', 'Please enter a subject name.');
      return;
    }
    
    setIsCreating(true);
    try {
      console.log('Creating subject:', newSubjectName.trim(), 'for user:', userId);
      await createSubject(newSubjectName.trim(), userId);
      Alert.alert('Success', 'Subject added successfully!');
      setNewSubjectName('');
      refetch(); // Refresh the subjects list
    } catch (error) {
      console.error('Failed to create subject:', error);
      
      // Show specific error message based on the error
      if (error.message && error.message.includes('Unknown attribute')) {
        Alert.alert(
          'Database Error', 
          'Your Appwrite database needs to be configured. Please check the setup instructions.'
        );
      } else {
        Alert.alert('Error', `Failed to add subject: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSubject = async (subjectId, subjectName) => {
    Alert.alert(
      "Delete Subject",
      `Are you sure you want to delete "${subjectName}"? This will also delete all related units, topics, and notes.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteSubject(subjectId);
              Alert.alert('Success', 'Subject deleted successfully!');
              refetch(); // Refresh the subjects list
            } catch (error) {
              console.error('Failed to delete subject:', error);
              Alert.alert('Error', `Failed to delete subject: ${error.message || 'Unknown error'}`);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const renderSubjectItem = ({ item: subject }) => (
    <View style={styles.subjectItem}>
      <View style={styles.subjectInfo}>
        <Text style={styles.subjectName}>{subject.name}</Text>
        <Text style={styles.subjectMeta}>
          Created: {subject.createdAt ? new Date(subject.createdAt).toLocaleDateString() : 'Unknown'}
        </Text>
      </View>
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => handleDeleteSubject(subject.$id, subject.name)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading subjects...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Manage Syllabus</Text>
      
      {/* Add Subject Section */}
      <View style={styles.addSection}>
        <Text style={styles.sectionTitle}>Add New Subject</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Enter subject name (e.g., Mathematics, Physics)"
            value={newSubjectName}
            onChangeText={setNewSubjectName}
            editable={!isCreating}
          />
          <TouchableOpacity 
            style={[styles.addButton, isCreating && styles.disabledButton]} 
            onPress={handleAddSubject}
            disabled={isCreating}
          >
            <Text style={styles.addButtonText}>
              {isCreating ? 'Adding...' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Subjects List Section */}
      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>Your Subjects ({subjects.length})</Text>
        
        {subjects.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No subjects found.</Text>
            <Text style={styles.emptySubtext}>Add your first subject above to get started!</Text>
          </View>
        ) : (
          <FlatList
            data={subjects}
            renderItem={renderSubjectItem}
            keyExtractor={(item) => item.$id}
            style={styles.subjectsList}
            scrollEnabled={false} // Disable FlatList scroll since we have ScrollView
          />
        )}
      </View>

      {/* Debug Information */}
      {__DEV__ && (
        <View style={styles.debugSection}>
          <Text style={styles.debugTitle}>Debug Info:</Text>
          <Text style={styles.debugText}>User ID: {userId}</Text>
          <Text style={styles.debugText}>Subjects Count: {subjects.length}</Text>
          <Text style={styles.debugText}>Loading: {isLoading.toString()}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  centerContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 30, 
    textAlign: 'center',
    marginTop: 20,
    color: '#333'
  },
  addSection: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 15,
    borderRadius: 10,
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333'
  },
  inputRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10 
  },
  input: { 
    flex: 1, 
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 12, 
    borderRadius: 8,
    backgroundColor: '#fff',
    fontSize: 16
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8
  },
  disabledButton: {
    backgroundColor: '#ccc'
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  listSection: {
    paddingHorizontal: 15
  },
  subjectsList: {
    maxHeight: 400 // Limit height so it doesn't take up entire screen
  },
  subjectItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 15,
    backgroundColor: '#f8f9fa',
    marginBottom: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF'
  },
  subjectInfo: {
    flex: 1
  },
  subjectName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333'
  },
  subjectMeta: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  emptyState: {
    padding: 40,
    alignItems: 'center'
  },
  emptyText: { 
    textAlign: 'center', 
    fontSize: 18,
    color: '#666',
    fontWeight: '500'
  },
  emptySubtext: {
    textAlign: 'center',
    fontSize: 14,
    color: '#999',
    marginTop: 8
  },
  debugSection: {
    margin: 15,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8
  },
  debugTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10
  },
  debugText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  }
});