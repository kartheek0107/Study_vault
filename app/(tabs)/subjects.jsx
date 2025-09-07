// app/(tabs)/subjects.jsx - GEN Z REDESIGN
import React from 'react';
import { 
  View, 
  FlatList, 
  Text, 
  StyleSheet, 
  RefreshControl, 
  useColorScheme,
  TouchableOpacity,
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppwrite } from '../../hooks/useAppwrite';
import { getSubjects } from '../../utils/syllabus';

const { width } = Dimensions.get('window');

export default function SubjectsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  
  const { data: rawSubjects, isLoading, refetch, error } = useAppwrite(getSubjects);
  
  // SAFETY CHECK: Convert to array and filter out any invalid entries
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

  const handleSubjectPress = (subject) => {
    if (subject && subject.$id) {
      router.push(`/syllabus/${subject.$id}`);
    }
  };

  const getSubjectGradient = (index) => {
    const gradients = isDark ? [
      ['#FF6B6B', '#FF8E8E'],
      ['#4ECDC4', '#6FD8D0'],
      ['#A855F7', '#C084FC'],
      ['#10B981', '#34D399'],
      ['#F59E0B', '#FBBF24'],
      ['#EF4444', '#F87171'],
      ['#06B6D4', '#67E8F9'],
      ['#8B5CF6', '#A78BFA'],
    ] : [
      ['#667EEA', '#764BA2'],
      ['#f093fb', '#f5576c'],
      ['#4facfe', '#00f2fe'],
      ['#43e97b', '#38f9d7'],
      ['#fa709a', '#fee140'],
      ['#a8edea', '#fed6e3'],
      ['#ffecd2', '#fcb69f'],
      ['#a18cd1', '#fbc2eb'],
    ];
    return gradients[index % gradients.length];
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
      'dna',
      'function-variant',
    ];
    return icons[index % icons.length];
  };

  const renderSubject = ({ item, index }) => (
    <TouchableOpacity
      style={styles.subjectCard}
      onPress={() => handleSubjectPress(item)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={getSubjectGradient(index)}
        style={styles.subjectGradient}
      >
        <MaterialCommunityIcons 
          name={getSubjectIcon(index)} 
          size={32} 
          color="#FFFFFF" 
        />
      </LinearGradient>
      
      <View style={styles.subjectInfo}>
        <Text style={styles.subjectName} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={styles.subjectMeta}>
          <MaterialCommunityIcons name="book-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.subjectMetaText}>
            Tap to explore
          </Text>
        </View>
      </View>
      
      <MaterialCommunityIcons 
        name="chevron-right" 
        size={24} 
        color={colors.textSecondary} 
      />
    </TouchableOpacity>
  );

  const styles = getStyles(isDark, colors, insets);

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Subjects</Text>
        </View>
        <View style={styles.errorContainer}>
          <View style={[styles.errorIcon, { backgroundColor: colors.danger + '20' }]}>
            <MaterialCommunityIcons name="alert-circle" size={48} color={colors.danger} />
          </View>
          <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
          <Text style={styles.errorText}>
            {error.message || 'Unable to load subjects'}
          </Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={refetch}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.retryButtonGradient}
            >
              <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>Try Again</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Subjects</Text>
        <Text style={styles.headerSubtitle}>
          {subjects.length} subject{subjects.length !== 1 ? 's' : ''} total
        </Text>
      </View>

      <FlatList
        data={subjects}
        renderItem={renderSubject}
        keyExtractor={(item, index) => item?.$id || item?.id || `subject-${index}`}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={refetch}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '20' }]}>
              <MaterialCommunityIcons name="book-plus" size={64} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>
              {isLoading ? 'Loading subjects...' : 'No subjects yet! 📚'}
            </Text>
            <Text style={styles.emptyText}>
              {isLoading 
                ? 'Hang tight while we fetch your subjects...' 
                : 'Add subjects from the Home tab to get started with your learning journey!'
              }
            </Text>
            {!isLoading && (
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => router.push('/(tabs)/home')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[colors.primary, colors.secondary]}
                  style={styles.emptyButtonGradient}
                >
                  <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
                  <Text style={styles.emptyButtonText}>Add Subject</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        }
        contentContainerStyle={[
          styles.listContent,
          subjects.length === 0 && styles.emptyListContent
        ]}
        showsVerticalScrollIndicator={false}
      />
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Extra space for tab bar
  },
  emptyListContent: {
    flexGrow: 1,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: isDark ? '#000' : '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  subjectGradient: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  subjectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subjectMetaText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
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
    marginBottom: 32,
  },
  emptyButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIcon: {
    width: 100,
    height: 100,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  errorText: { 
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  retryButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  retryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});