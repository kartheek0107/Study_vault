// app/(tabs)/attendance.jsx - GEN Z REDESIGN
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  Modal, 
  TouchableOpacity, 
  useColorScheme,
  Dimensions 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Calendar } from 'react-native-calendars';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getCurrentUser } from '../../utils/auth';
import { getSubjects } from '../../utils/syllabus';
import { getAttendanceForSubject, markAttendance, calculateAttendance, projectAttendance } from '../../utils/attendance';

const ATTENDANCE_OPTIONS = [
  { label: 'Present', value: 'present', color: '#10B981', icon: 'check-circle' },
  { label: 'Absent', value: 'absent', color: '#EF4444', icon: 'close-circle' },
  { label: 'No Class', value: 'no_class', color: '#6B7280', icon: 'minus-circle' }
];

export default function AttendanceScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { data: user } = useAppwrite(getCurrentUser);
  const userId = user?.$id || 'default_user';
  const { data: subjects = [], isLoading: subjectsLoading } = useAppwrite(getSubjects);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const { data: attendanceRecords = {}, refetch: refetchAttendance, isLoading: attendanceLoading } = useAppwrite(
    selectedSubjectId ? () => getAttendanceForSubject(selectedSubjectId, userId) : null,
    [selectedSubjectId, userId]
  );

  // Gen Z color palette
  const colors = {
    primary: isDark ? '#FF6B6B' : '#4ECDC4',
    secondary: isDark ? '#4ECDC4' : '#FF6B6B',
    background: isDark ? '#0A0A0A' : '#FAFAFA',
    surface: isDark ? '#1A1A1A' : '#FFFFFF',
    surfaceVariant: isDark ? '#2A2A2A' : '#F5F5F5',
    text: isDark ? '#FFFFFF' : '#1A1A1A',
    textSecondary: isDark ? '#B0B0B0' : '#666666',
    accent: isDark ? '#A855F7' : '#8B5CF6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  };

  // Calculate stats excluding 'no_class' entries
  const stats = selectedSubjectId && attendanceRecords ? (() => {
    const relevantRecords = {};
    Object.keys(attendanceRecords).forEach(date => {
      if (attendanceRecords[date] !== 'no_class') {
        relevantRecords[date] = attendanceRecords[date];
      }
    });
    return {
      percent: calculateAttendance(relevantRecords) || 0,
      ...projectAttendance(relevantRecords)
    };
  })() : { percent: 0, required: 0, maxSkip: 0 };

  const handleDayPress = (day) => {
    if (!selectedSubjectId) {
      Alert.alert('Hold up! 🤔', 'Please select a subject first.');
      return;
    }
    setSelectedDate(day.dateString);
    setModalVisible(true);
  };

  const handleAttendanceSelect = async (status) => {
    try {
      await markAttendance(selectedDate, selectedSubjectId, status, userId);
      refetchAttendance();
      setModalVisible(false);
    } catch (error) {
      console.error("Error marking attendance:", error);
      Alert.alert('Oops! 😞', 'Failed to update attendance.');
    }
  };

  // Create marked dates with different colors
  const markedDates = {};
  if (attendanceRecords && typeof attendanceRecords === 'object') {
    Object.keys(attendanceRecords).forEach(date => {
      const status = attendanceRecords[date];
      let color = '#6B7280'; // default for no_class
      if (status === 'present') color = '#10B981';
      else if (status === 'absent') color = '#EF4444';
      markedDates[date] = {
        selected: true,
        selectedColor: color,
        selectedTextColor: 'white',
      };
    });
  };

  const getAttendanceColor = (percent) => {
    if (percent >= 85) return colors.success;
    if (percent >= 75) return colors.warning;
    return colors.danger;
  };

  const getAttendanceIcon = (percent) => {
    if (percent >= 85) return 'trending-up';
    if (percent >= 75) return 'trending-neutral';
    return 'trending-down';
  };

  const styles = getStyles(isDark, colors, insets);

  if (subjectsLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Attendance</Text>
        </View>
        <View style={styles.loadingContainer}>
          <MaterialCommunityIcons name="loading" size={48} color={colors.primary} />
          <Text style={styles.loadingText}>Loading subjects...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Attendance</Text>
        <Text style={styles.headerSubtitle}>Track your class attendance</Text>
      </View>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Subject Picker */}
        <View style={styles.pickerSection}>
          <Text style={styles.sectionTitle}>Select Subject</Text>
          <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
            <MaterialCommunityIcons name="book-outline" size={20} color={colors.textSecondary} />
            <Picker
              selectedValue={selectedSubjectId}
              style={[styles.picker, { color: colors.text }]}
              onValueChange={(itemValue) => setSelectedSubjectId(itemValue)}
              dropdownIconColor={colors.textSecondary}
            >
              <Picker.Item label="Choose a subject..." value="" />
              {Array.isArray(subjects) && subjects.map(subject => (
                <Picker.Item key={subject.$id} label={subject.name} value={subject.$id} />
              ))}
            </Picker>
          </View>
        </View>
        {selectedSubjectId ? (
          <>
            {/* Stats Cards */}
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Your Stats</Text>
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
                  <LinearGradient
                    colors={[getAttendanceColor(stats.percent), getAttendanceColor(stats.percent) + '80']}
                    style={styles.statIcon}
                  >
                    <MaterialCommunityIcons 
                      name={getAttendanceIcon(stats.percent)} 
                      size={24} 
                      color="#FFFFFF" 
                    />
                  </LinearGradient>
                  <Text style={styles.statValue}>{stats.percent.toFixed(1)}%</Text>
                  <Text style={styles.statLabel}>Attendance</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
                  <LinearGradient
                    colors={[colors.primary, colors.primary + '80']}
                    style={styles.statIcon}
                  >
                    <MaterialCommunityIcons name="target" size={24} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={styles.statValue}>{stats.required || 0}</Text>
                  <Text style={styles.statLabel}>Need for 75%</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
                  <LinearGradient
                    colors={[colors.accent, colors.accent + '80']}
                    style={styles.statIcon}
                  >
                    <MaterialCommunityIcons name="skip-next" size={24} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={styles.statValue}>{stats.maxSkip || 0}</Text>
                  <Text style={styles.statLabel}>Can Skip</Text>
                </View>
              </View>
            </View>
            {/* Calendar */}
            <View style={styles.calendarSection}>
              <Text style={styles.sectionTitle}>Mark Attendance</Text>
              <View style={[styles.calendarContainer, { backgroundColor: colors.surface }]}>
                <Calendar
                  onDayPress={handleDayPress}
                  markedDates={markedDates}
                  markingType={'simple'}
                  theme={{
                    backgroundColor: colors.surface,
                    calendarBackground: colors.surface,
                    textSectionTitleColor: colors.text,
                    dayTextColor: colors.text,
                    todayTextColor: colors.primary,
                    selectedDayTextColor: '#FFFFFF',
                    monthTextColor: colors.text,
                    arrowColor: colors.primary,
                    textDisabledColor: colors.textSecondary,
                    textDayFontFamily: 'System',
                    textMonthFontFamily: 'System',
                    textDayHeaderFontFamily: 'System',
                    textDayFontSize: 16,
                    textMonthFontSize: 18,
                    textDayFontWeight: '500',
                    textMonthFontWeight: '600',
                    textDayHeaderFontSize: 14,
                    textDayHeaderFontWeight: '600',
                  }}
                />
              </View>
            </View>
            {/* Legend */}
            <View style={styles.legendSection}>
              <Text style={styles.sectionTitle}>Legend</Text>
              <View style={[styles.legendContainer, { backgroundColor: colors.surface }]}>
                {ATTENDANCE_OPTIONS.map((option) => (
                  <View key={option.value} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: option.color }]} />
                    <MaterialCommunityIcons name={option.icon} size={20} color={option.color} />
                    <Text style={styles.legendText}>{option.label}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.legendHint}>
                💡 Tap any date on the calendar to mark your attendance
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '20' }]}>
              <MaterialCommunityIcons name="calendar-check" size={64} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Ready to track? 📊</Text>
            <Text style={styles.emptyText}>
              Select a subject above to start tracking your attendance and stay on top of your academic goals!
            </Text>
          </View>
        )}
      </ScrollView>
      {/* Attendance Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mark Attendance</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <MaterialCommunityIcons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalDate}>
              📅 {new Date(selectedDate).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
            <View style={styles.optionsContainer}>
              {ATTENDANCE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.optionButton, { backgroundColor: colors.surfaceVariant }]}
                  onPress={() => handleAttendanceSelect(option.value)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.optionIcon, { backgroundColor: option.color }]}>
                    <MaterialCommunityIcons name={option.icon} size={24} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.optionText, { color: colors.text }]}>{option.label}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const getStyles = (isDark, colors, insets) => StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: insets.top + 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: colors.background,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  pickerSection: {
    marginBottom: 32,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  picker: { 
    flex: 1,
    height: 50,
  },
  statsSection: {
    marginBottom: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  calendarSection: {
    marginBottom: 32,
  },
  calendarContainer: {
    borderRadius: 20,
    padding: 16,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  legendSection: {
    marginBottom: 32,
  },
  legendContainer: {
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
  legendHint: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: { 
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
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
  modalDate: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  optionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
});