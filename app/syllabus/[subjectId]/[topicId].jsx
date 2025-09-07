// app/syllabus/[subjectId]/[topicId].jsx - Topic Detail Screen with Notes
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
import { 
  getTopicById, 
  getNotesForTopic, 
  createNote, 
  updateNote, 
  deleteNote 
} from '../../../utils/syllabus';

export default function TopicDetailScreen() {
  const { subjectId, topicId } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  const { data: topic, isLoading: topicLoading } = useAppwrite(
    () => getTopicById(topicId),
    [topicId]
  );
  
  const { data: rawNotes, refetch: refetchNotes } = useAppwrite(
    () => getNotesForTopic(topicId, userId),
    [topicId, userId]
  );

  // Safety check for notes
  const notes = React.useMemo(() => {
    if (!rawNotes) return [];
    if (Array.isArray(rawNotes)) return rawNotes.filter(note => note && note.$id);
    if (rawNotes.documents && Array.isArray(rawNotes.documents)) {
      return rawNotes.documents.filter(note => note && note.$id);
    }
    return [];
  }, [rawNotes]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteForm, setNoteForm] = useState({
    title: '',
    content: ''
  });
  const [isCreating, setIsCreating] = useState(false);

  const styles = getStyles(isDark);

  const handleAddNote = () => {
    setEditingNote(null);
    setNoteForm({ title: '', content: '' });
    setModalVisible(true);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNoteForm({ title: note.title, content: note.content });
    setModalVisible(true);
  };

  const handleSaveNote = async () => {
    if (!noteForm.title.trim() || !noteForm.content.trim()) {
      Alert.alert('Error', 'Please fill in both title and content.');
      return;
    }
    
    setIsCreating(true);
    try {
      if (editingNote) {
        await updateNote(editingNote.$id, noteForm.title.trim(), noteForm.content.trim());
        Alert.alert('Success', 'Note updated successfully!');
      } else {
        await createNote(noteForm.title.trim(), noteForm.content.trim(), topicId, userId);
        Alert.alert('Success', 'Note created successfully!');
      }
      
      setModalVisible(false);
      setNoteForm({ title: '', content: '' });
      setEditingNote(null);
      refetchNotes();
    } catch (error) {
      console.error('Failed to save note:', error);
      Alert.alert('Error', `Failed to save note: ${error.message || 'Unknown error'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteNote = async (noteId, noteTitle) => {
    Alert.alert(
      "Delete Note",
      `Are you sure you want to delete "${noteTitle}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteNote(noteId);
              Alert.alert('Success', 'Note deleted successfully!');
              refetchNotes();
            } catch (error) {
              console.error('Failed to delete note:', error);
              Alert.alert('Error', `Failed to delete note: ${error.message || 'Unknown error'}`);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  if (topicLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading topic...</Text>
      </View>
    );
  }

  if (!topic) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Topic not found</Text>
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
        <Text style={styles.title}>{topic.name}</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddNote}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Notes List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notes ({notes.length})</Text>
        
        {notes.length > 0 ? (
          <View style={styles.notesContainer}>
            {notes.map((note) => (
              <View key={note.$id} style={styles.noteCard}>
                <TouchableOpacity
                  style={styles.noteContent}
                  onPress={() => handleEditNote(note)}
                >
                  <Text style={styles.noteTitle}>{note.title}</Text>
                  <Text style={styles.notePreview} numberOfLines={3}>
                    {note.content}
                  </Text>
                  <Text style={styles.noteDate}>
                    Last updated: {formatDate(note.updatedAt)}
                  </Text>
                </TouchableOpacity>
                <View style={styles.noteActions}>
                  <TouchableOpacity
                    style={styles.editNoteButton}
                    onPress={() => handleEditNote(note)}
                  >
                    <Ionicons name="pencil" size={16} color="#007AFF" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteNoteButton}
                    onPress={() => handleDeleteNote(note.$id, note.title)}
                  >
                    <Ionicons name="trash" size={16} color="#FF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={48} color={isDark ? '#666666' : '#CCCCCC'} />
            <Text style={styles.emptyStateText}>No notes yet</Text>
            <Text style={styles.emptyStateSubtext}>Create your first note for this topic</Text>
            <TouchableOpacity 
              style={styles.emptyStateButton}
              onPress={handleAddNote}
            >
              <Text style={styles.emptyStateButtonText}>Add Note</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Add/Edit Note Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingNote ? 'Edit Note' : 'Add New Note'}
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title:</Text>
              <TextInput
                style={styles.formInput}
                value={noteForm.title}
                onChangeText={(text) => setNoteForm(prev => ({ ...prev, title: text }))}
                placeholder="Enter note title"
                placeholderTextColor={isDark ? '#666666' : '#999999'}
                editable={!isCreating}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Content:</Text>
              <TextInput
                style={[styles.formInput, styles.contentInput]}
                value={noteForm.content}
                onChangeText={(text) => setNoteForm(prev => ({ ...prev, content: text }))}
                placeholder="Enter your notes here..."
                placeholderTextColor={isDark ? '#666666' : '#999999'}
                multiline
                numberOfLines={10}
                textAlignVertical="top"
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
                onPress={handleSaveNote}
                disabled={isCreating}
              >
                <Text style={styles.saveButtonText}>
                  {isCreating ? 'Saving...' : (editingNote ? 'Update' : 'Create')}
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
    backgroundColor: '#FF9500',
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
  notesContainer: {
    gap: 12,
  },
  noteCard: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  noteContent: {
    padding: 16,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#000000',
    marginBottom: 8,
  },
  notePreview: {
    fontSize: 14,
    color: isDark ? '#AEAEB2' : '#8E8E93',
    lineHeight: 20,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 12,
    color: isDark ? '#666666' : '#999999',
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 12,
    backgroundColor: isDark ? '#2C2C2E' : '#F8F8F8',
    borderTopWidth: 1,
    borderTopColor: isDark ? '#48484A' : '#E5E5EA',
  },
  editNoteButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteNoteButton: {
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
    backgroundColor: '#FF9500',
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
    width: '95%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: isDark ? '#FFFFFF' : '#000000',
  },
  formGroup: {
    marginBottom: 15,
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
  contentInput: {
    height: 150,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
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
    backgroundColor: '#FF9500',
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