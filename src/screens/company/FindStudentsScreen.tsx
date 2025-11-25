import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import ContactButton from '../../components/ContactButton';
import * as profileService from '../../services/profileService';
import ScreenHeader from '../../components/ScreenHeader';
import Colors from '../../utils/colors';

interface Student {
  id: string;
  name: string;
  email: string;
  university?: string;
  major?: string;
  semester?: number;
  graduation_year?: number;
  gpa?: string;
  skills?: string[];
  languages?: string[];
  availability?: string;
  bio?: string;
  avatar_url?: string;
  soft_skills?: string[];
  hard_skills?: string[];
  language_levels?: any;
  portfolio_url?: string;
  linkedin_url?: string;
  github_url?: string;
  salary_expectation?: string;
  weekly_hours?: string;
}

export default function FindStudentsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await profileService.getAllStudents();
      if (error) {
        console.error('Error loading students:', error);
        Alert.alert('Error', 'Failed to load students');
        return;
      }
      
      if (data) {
        // Transform data to match Student interface
        const transformedStudents: Student[] = data.map((profile: any) => ({
          id: profile.id,
          name: profile.name || profile.email,
          email: profile.email,
          university: profile.university,
          major: profile.major,
          semester: profile.semester,
          graduation_year: profile.graduation_year,
          gpa: profile.gpa,
          skills: [...(profile.soft_skills || []), ...(profile.hard_skills || [])],
          languages: profile.languages,
          availability: profile.availability || profile.weekly_hours || 'Not specified',
          bio: profile.bio,
          avatar_url: profile.avatar_url,
          soft_skills: profile.soft_skills,
          hard_skills: profile.hard_skills,
          language_levels: profile.language_levels,
          portfolio_url: profile.portfolio_url,
          linkedin_url: profile.linkedin_url,
          github_url: profile.github_url,
          salary_expectation: profile.salary_expectation,
          weekly_hours: profile.weekly_hours,
        }));
        setStudents(transformedStudents);
      }
    } catch (error) {
      console.error('Error in loadStudents:', error);
      Alert.alert('Error', 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    const query = searchQuery.toLowerCase();
    return searchQuery === '' ||
      student.name.toLowerCase().includes(query) ||
      (student.major?.toLowerCase() || '').includes(query) ||
      (student.university?.toLowerCase() || '').includes(query) ||
      (student.skills || []).some(skill => skill.toLowerCase().includes(query));
  });

  const handleViewProfile = (student: Student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const renderStudentCard = ({ item }: { item: Student }) => (
    <View style={styles.studentCard}>
      <TouchableOpacity onPress={() => handleViewProfile(item)}>
        <View style={styles.studentHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name[0]}</Text>
          </View>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.name}</Text>
            <Text style={styles.studentMajor}>{item.major || 'Student'}</Text>
            <Text style={styles.studentUniversity}>{item.university || 'University'}</Text>
            <View style={styles.studentMeta}>
              {item.semester && <Text style={styles.metaText}>📚 Semester {item.semester}</Text>}
              {item.graduation_year && <Text style={styles.metaText}>🎓 Grad {item.graduation_year}</Text>}
              {item.gpa && <Text style={styles.metaText}>⭐ GPA {item.gpa}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.skillsContainer}>
          {(item.skills || []).slice(0, 4).map((skill, index) => (
            <View key={index} style={styles.skillChip}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
          {(item.skills || []).length > 4 && (
            <Text style={styles.moreSkills}>+{(item.skills || []).length - 4} more</Text>
          )}
        </View>

        <View style={styles.studentFooter}>
          <Text style={styles.availability}>⏰ {item.availability}</Text>
          <View style={styles.viewButton}>
            <Text style={styles.viewButtonText}>View Profile</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader 
        title="Find Talent" 
        navigation={navigation}
        showBack={false}
        showProfile={true}
      />

      <View style={styles.content}>
        <View style={styles.titleSection}>
          <Text style={styles.pageTitle}>Find Students</Text>
          <Text style={styles.pageSubtitle}>Browse and connect with students that match your job requirements</Text>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, major, skills..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={Colors.gray400}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading students...</Text>
          </View>
        ) : filteredStudents.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎓</Text>
            <Text style={styles.emptyTitle}>No Students Found</Text>
            <Text style={styles.emptyText}>
              {students.length === 0 
                ? 'No students registered yet' 
                : 'Try adjusting your search criteria'}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultsText}>{filteredStudents.length} students found</Text>
            <FlatList
              data={filteredStudents}
              renderItem={renderStudentCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.studentList}
            />
          </>
        )}
      </View>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <Modal
          visible={showModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <TouchableOpacity 
                style={styles.closeModal}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.closeModalText}>✕</Text>
              </TouchableOpacity>

              <ScrollView>
                <View style={styles.modalHeader}>
                  <View style={styles.modalAvatar}>
                    <Text style={styles.modalAvatarText}>{selectedStudent.name[0]}</Text>
                  </View>
                  <Text style={styles.modalStudentName}>{selectedStudent.name}</Text>
                  <Text style={styles.modalEmail}>{selectedStudent.email}</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.sectionTitle}>Education</Text>
                  {selectedStudent.university && <Text style={styles.infoText}>🎓 {selectedStudent.university}</Text>}
                  {selectedStudent.major && <Text style={styles.infoText}>📚 {selectedStudent.major}</Text>}
                  {(selectedStudent.semester || selectedStudent.graduation_year) && (
                    <Text style={styles.infoText}>
                      {selectedStudent.semester && `📅 Semester ${selectedStudent.semester}`}
                      {selectedStudent.semester && selectedStudent.graduation_year && ' • '}
                      {selectedStudent.graduation_year && `Graduating ${selectedStudent.graduation_year}`}
                    </Text>
                  )}
                  {selectedStudent.gpa && <Text style={styles.infoText}>⭐ GPA: {selectedStudent.gpa}</Text>}
                </View>

                {selectedStudent.bio && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.bioText}>{selectedStudent.bio}</Text>
                  </View>
                )}

                {(selectedStudent.skills && selectedStudent.skills.length > 0) && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>Skills</Text>
                    <View style={styles.skillsContainer}>
                      {selectedStudent.skills.map((skill, index) => (
                        <View key={index} style={styles.skillChip}>
                          <Text style={styles.skillText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {(selectedStudent.languages && selectedStudent.languages.length > 0) && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>Languages</Text>
                    <View style={styles.skillsContainer}>
                      {selectedStudent.languages.map((lang, index) => (
                        <View key={index} style={styles.skillChip}>
                          <Text style={styles.skillText}>{lang}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {selectedStudent.availability && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>Availability</Text>
                    <Text style={styles.infoText}>⏰ {selectedStudent.availability}</Text>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalActions}>
                <ContactButton
                  currentUserId={user?.id || ''}
                  targetUserId={selectedStudent.id}
                  targetUserName={selectedStudent.name}
                  navigation={navigation}
                  label="Contactar Estudiante"
                  style={styles.contactButton}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerAvatarText: {
    fontSize: 20,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonText: {
    fontSize: 20,
  },
  companyName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: Colors.primary,
    fontSize: 14,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 10,
  },
  tabActive: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 10,
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  tabActiveText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  titleSection: {
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
  resultsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  studentList: {
    paddingBottom: 20,
  },
  studentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  studentHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  studentMajor: {
    fontSize: 14,
    color: Colors.primary,
    marginBottom: 2,
  },
  studentUniversity: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  studentMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  skillChip: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 12,
    color: Colors.textPrimary,
  },
  moreSkills: {
    fontSize: 12,
    color: Colors.primary,
    paddingVertical: 6,
  },
  studentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    paddingTop: 12,
  },
  availability: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  viewButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  viewButtonText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    width: '100%',
    maxHeight: '90%',
    padding: 20,
  },
  closeModal: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 8,
  },
  closeModalText: {
    fontSize: 24,
    color: Colors.textSecondary,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalAvatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  modalStudentName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  modalEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  modalSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  bioText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  contactButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  contactButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
