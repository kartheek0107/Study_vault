// app/(tabs)/home.jsx - Headway-inspired Design
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  TextInput,
  Modal,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser } from '../../utils/auth';
import { getSubjects, createSubject, deleteSubject } from '../../utils/syllabus';
import { Colors } from '../../constants/Colors';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  
  const { data: rawSubjects, refetch: refetchSubjects } = useAppwrite(getSubjects);
  
  // SAFETY CHECK: Ensure subjects is always an array
  const subjects = React.useMemo(() => {
    if (!rawSubjects) return [];
    if (Array.isArray(rawSubjects)) {
      return rawSubjects.filter(subject => subject && subject.$id);
    }
    if (rawSubjects.documents && Array.isArray(rawSubjects.documents)) {
      return rawSubjects.documents.filter(subject => subject && subject.$id);
    }
    if (typeof rawSubjects === 'object' && rawSubjects.$id) {
      return [rawSubjects];
    }
    return [];
  }, [rawSubjects]);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [missionModalVisible, setMissionModalVisible] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Use the new color scheme
  const colors = Colors[colorScheme ?? 'light'];

  const handleAddSubject = async () => {
    if (!newSubjectName.trim()) {
      Alert.alert('Oops! 🤔', 'Please enter a subject name.');
      return;
    }
    
    setIsCreating(true);
    try {
      await createSubject(newSubjectName.trim(), userId);
      Alert.alert('Success! 🎉', 'Subject added successfully!');
      setNewSubjectName('');
      setModalVisible(false);
      refetchSubjects();
    } catch (error) {
      console.error('Failed to create subject:', error);
      Alert.alert('Error 😞', `Failed to add subject: ${error.message || 'Unknown error'}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSubject = async (subjectId, subjectName) => {
    Alert.alert(
      "Delete Subject? 🗑️",
      `Are you sure you want to delete "${subjectName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            try {
              await deleteSubject(subjectId);
              Alert.alert('Deleted! ✅', 'Subject deleted successfully!');
              refetchSubjects();
            } catch (error) {
              console.error('Failed to delete subject:', error);
              Alert.alert('Error 😞', `Failed to delete subject: ${error.message || 'Unknown error'}`);
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  const navigateToSubject = (subject) => {
    router.push(`/syllabus/${subject.$id}`);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const styles = getStyles(isDark, colors, insets);

  return (
    <View style={styles.container}>
      {/* Header with App Logo */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <MaterialCommunityIcons name="book-open-variant" size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.appName}>StudyVault</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="plus" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Growth Statistics Section */}
        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            <View style={styles.streakSection}>
              <Text style={styles.streakLabel}>Streak</Text>
              <View style={styles.streakValue}>
                <MaterialCommunityIcons name="fire" size={16} color={colors.streak} />
                <Text style={[styles.streakNumber, { color: colors.streak }]}>1</Text>
              </View>
              <Text style={styles.streakUnit}>day</Text>
            </View>
            
            <View style={styles.growthSection}>
              <Text style={styles.growthLabel}>Your growth this week</Text>
              <View style={styles.growthStats}>
                <View style={styles.growthStat}>
                  <Text style={[styles.growthNumber, { color: colors.keyPoints }]}>27</Text>
                  <Text style={styles.growthUnit}>key points</Text>
                </View>
                <View style={styles.growthStat}>
                  <Text style={[styles.growthNumber, { color: colors.minutes }]}>44</Text>
                  <Text style={styles.growthUnit}>minutes</Text>
                </View>
                <View style={styles.growthStat}>
                  <Text style={[styles.growthNumber, { color: colors.insights }]}>29</Text>
                  <Text style={styles.growthUnit}>insights</Text>
                </View>
              </View>
            </View>
          </View>
          
          {/* Daily Mission Banner */}
          <TouchableOpacity 
            style={styles.missionBanner}
            onPress={() => setMissionModalVisible(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.missionBannerText}>YOUR DAILY MISSION</Text>
            <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories you're interested in</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            <View style={styles.categoryCard}>
              <MaterialCommunityIcons name="clock-outline" size={24} color={colors.secondary} />
              <Text style={styles.categoryText}>Productivity</Text>
            </View>
            <View style={styles.categoryCard}>
              <MaterialCommunityIcons name="trophy-outline" size={24} color={colors.primary} />
              <Text style={styles.categoryText}>Leadership</Text>
            </View>
            <View style={styles.categoryCard}>
              <MaterialCommunityIcons name="brain" size={24} color={colors.accent} />
              <Text style={styles.categoryText}>Learning</Text>
            </View>
          </ScrollView>
        </View>

        {/* To Get You Started Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>To get you started</Text>
          <Text style={styles.sectionSubtitle}>Popular subjects we picked just for you</Text>
          
          {subjects && subjects.length > 0 ? (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subjectsContainer}
            >
              {subjects.map((subject, index) => (
                <TouchableOpacity
                  key={subject.$id}
                  style={[styles.subjectCard, { backgroundColor: getSubjectCardColor(index) }]}
                  onPress={() => navigateToSubject(subject)}
                  activeOpacity={0.8}
                >
                  <View style={styles.subjectCardContent}>
                    <Text style={styles.subjectCardTitle}>{subject.name}</Text>
                    <Text style={styles.subjectCardSubtitle}>Tap to explore</Text>
                  </View>
                  <View style={styles.subjectCardIcon}>
                    <MaterialCommunityIcons 
                      name={getSubjectIcon(index)} 
                      size={32} 
                      color="#FFFFFF" 
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MaterialCommunityIcons name="book-plus" size={48} color={colors.primary} />
              </View>
              <Text style={styles.emptyStateTitle}>No subjects yet</Text>
              <Text style={styles.emptyStateText}>
                Add your first subject to get started with your learning journey!
              </Text>
              <TouchableOpacity 
                style={styles.emptyStateButton}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
                <Text style={styles.emptyStateButtonText}>Add Subject</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Roll the Dice Feature */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.diceButton} activeOpacity={0.8}>
            <MaterialCommunityIcons name="dice-6" size={24} color={colors.text} />
            <View style={styles.diceButtonText}>
              <Text style={styles.diceButtonTitle}>Roll the dice</Text>
              <Text style={styles.diceButtonSubtitle}>Get a random subject</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Daily Mission Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={missionModalVisible}
        onRequestClose={() => setMissionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.missionModal, { backgroundColor: colors.surface }]}>
            <Text style={styles.missionModalTitle}>Your daily mission</Text>
            
            <View style={styles.missionList}>
              <View style={styles.missionItem}>
                <MaterialCommunityIcons name="fire" size={20} color={colors.streak} />
                <Text style={styles.missionText}>Start a streak</Text>
                <View style={[styles.missionCheck, { backgroundColor: colors.accent }]}>
                  <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                </View>
              </View>
              
              <View style={styles.missionItem}>
                <MaterialCommunityIcons name="book-multiple" size={20} color={colors.primary} />
                <Text style={styles.missionText}>Finish 1 subject</Text>
                <View style={[styles.missionCheck, { backgroundColor: colors.accent }]}>
                  <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                </View>
              </View>
              
              <View style={styles.missionItem}>
                <MaterialCommunityIcons name="clock-outline" size={20} color={colors.secondary} />
                <Text style={styles.missionText}>Learn for 10 min</Text>
                <View style={[styles.missionCheck, { backgroundColor: colors.accent }]}>
                  <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                </View>
              </View>
            </View>
            
            <View style={[styles.missionCompleted, { backgroundColor: colors.accent }]}>
              <Text style={styles.missionCompletedText}>3 DAILY MISSIONS COMPLETED</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.missionGotIt, { backgroundColor: colors.primary }]}
              onPress={() => setMissionModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.missionGotItText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Subject Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Subject</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <MaterialCommunityIcons name="close" size={24} color={colors.icon} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject Name</Text>
                <TextInput
                  style={[styles.formInput, { 
                    backgroundColor: colors.surfaceVariant,
                    color: colors.text 
                  }]}
                  value={newSubjectName}
                  onChangeText={setNewSubjectName}
                  placeholder="e.g., Mathematics, Physics..."
                  placeholderTextColor={colors.icon}
                  editable={!isCreating}
                  autoFocus={true}
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton, { backgroundColor: colors.surfaceVariant }]}
                  onPress={() => setModalVisible(false)}
                  disabled={isCreating}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.primary }]}
                  onPress={handleAddSubject}
                  disabled={isCreating}
                  activeOpacity={0.8}
                >
                  {isCreating ? (
                    <MaterialCommunityIcons name="loading" size={20} color="#FFFFFF" />
                  ) : (
                    <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
                  )}
                  <Text style={styles.saveButtonText}>
                    {isCreating ? 'Adding...' : 'Add Subject'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Helper functions
const getSubjectCardColor = (index) => {
  const colors = [
    '#FFD700', // Yellow
    '#228B22', // Green
    '#87CEEB', // Light Blue
    '#FF6347', // Tomato
    '#9370DB', // Purple
    '#FF69B4', // Hot Pink
  ];
  return colors[index % colors.length];
};

const getSubjectIcon = (index) => {
  const icons = [
    'book-open-variant',
    'calculator',
    'atom',
    'earth',
    'test-tube',
    'brush',
    'music',
    'translate',
    'chart-timeline',
    'laptop',
  ];
  return icons[index % icons.length];
};

const getStyles = (isDark, colors, insets) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: insets.top + 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: colors.background,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  
  // Stats Section
  statsContainer: {
    marginBottom: 30,
  },
  statsCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  streakSection: {
    marginBottom: 20,
  },
  streakLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  streakValue: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginLeft: 8,
  },
  streakUnit: {
    fontSize: 14,
    color: colors.icon,
    fontWeight: '500',
  },
  growthSection: {
    borderTopWidth: 1,
    borderTopColor: colors.surfaceVariant,
    paddingTop: 20,
  },
  growthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  growthStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  growthStat: {
    alignItems: 'center',
  },
  growthNumber: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  growthUnit: {
    fontSize: 12,
    color: colors.icon,
    fontWeight: '500',
  },
  missionBanner: {
    backgroundColor: colors.missionBanner,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  missionBannerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  
  // Categories Section
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.icon,
    marginBottom: 16,
  },
  categoriesContainer: {
    paddingRight: 20,
  },
  categoryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 12,
  },
  
  // Subjects Section
  subjectsContainer: {
    paddingRight: 20,
  },
  subjectCard: {
    width: 200,
    height: 120,
    borderRadius: 16,
    marginRight: 16,
    padding: 16,
    justifyContent: 'space-between',
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  subjectCardContent: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  subjectCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subjectCardSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  subjectCardIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  
  // Dice Button
  diceButton: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  diceButtonText: {
    marginLeft: 16,
  },
  diceButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  diceButtonSubtitle: {
    fontSize: 14,
    color: colors.icon,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: colors.surface,
    borderRadius: 20,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.icon,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyStateButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Mission Modal
  missionModal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: insets.bottom + 20,
    maxHeight: '80%',
  },
  missionModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  missionList: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  missionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceVariant,
  },
  missionText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginLeft: 16,
    flex: 1,
  },
  missionCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  missionCompleted: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
  },
  missionCompletedText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  missionGotIt: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
  },
  missionGotItText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: insets.bottom + 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: colors.text,
    fontWeight: '600',
  },
  formInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    // backgroundColor set inline
  },
  saveButton: {
    // backgroundColor set inline
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});