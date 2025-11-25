import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import * as jobService from '../services/jobService';
import ScreenHeader from '../components/ScreenHeader';
import Colors from '../utils/colors';

interface Job {
  id: string;
  user_id: string;
  company_name: string;
  title: string;
  type: string;
  category: string;
  location: string;
  salary: string;
  hours: string;
  description: string;
  responsibilities?: string;
  requirements: string[];
  skills_required?: string[];
  posted_date: string;
  is_active: boolean;
}

export default function BrowseJobsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set());
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);

  useEffect(() => {
    loadJobs();
    if (user) {
      loadAppliedJobs();
      loadSavedJobs();
    }
  }, [user]);

  useEffect(() => {
    filterJobs();
  }, [searchQuery, jobs]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const { data, error } = await jobService.getAllJobs();
      if (error) {
        console.error('Error loading jobs:', error);
        Alert.alert('Error', 'Failed to load jobs');
        return;
      }
      
      if (data) {
        setJobs(data);
        setFilteredJobs(data);
      }
    } catch (error) {
      console.error('Error in loadJobs:', error);
      Alert.alert('Error', 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const loadAppliedJobs = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await jobService.getStudentApplications(user.id);
      if (error) {
        console.error('Error loading applications:', error);
        return;
      }
      
      if (data) {
        const appliedIds = new Set(data.map((app: any) => app.job_id));
        setAppliedJobs(appliedIds);
      }
    } catch (error) {
      console.error('Error in loadAppliedJobs:', error);
    }
  };

  const loadSavedJobs = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await jobService.getSavedJobs(user.id);
      if (error) {
        console.error('Error loading saved jobs:', error);
        return;
      }
      
      if (data) {
        const savedIds = new Set(data.map((saved: any) => saved.job_id));
        setSavedJobs(savedIds);
      }
    } catch (error) {
      console.error('Error in loadSavedJobs:', error);
    }
  };

  const handleToggleSave = async (jobId: string) => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to save jobs');
      return;
    }

    const isSaved = savedJobs.has(jobId);
    
    try {
      if (isSaved) {
        const { error } = await jobService.unsaveJob(user.id, jobId);
        if (error) {
          Alert.alert('Error', 'Failed to remove from saved jobs');
          return;
        }
        setSavedJobs(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
      } else {
        const { data, error } = await jobService.saveJob(user.id, jobId);
        if (error) {
          Alert.alert('Error', 'Failed to save job');
          return;
        }
        setSavedJobs(prev => new Set([...prev, jobId]));
      }
    } catch (error) {
      console.error('Error in handleToggleSave:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  const filterJobs = () => {
    if (!searchQuery.trim()) {
      setFilteredJobs(jobs);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = jobs.filter(job => 
      job.title.toLowerCase().includes(query) ||
      job.company_name.toLowerCase().includes(query) ||
      job.category.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.description.toLowerCase().includes(query)
    );
    setFilteredJobs(filtered);
  };

  const handleApply = async (jobId: string) => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to apply to jobs');
      return;
    }

    setApplyingJobId(jobId);
    try {
      const { data, error } = await jobService.applyToJob(jobId, user.id);
      
      if (error) {
        if (error.includes('duplicate') || error.includes('unique')) {
          Alert.alert('Already Applied', 'You have already applied to this job');
        } else {
          Alert.alert('Error', 'Failed to apply to job. Please try again.');
        }
        return;
      }

      if (data) {
        Alert.alert('Success', 'Application submitted successfully!');
        setAppliedJobs(prev => new Set([...prev, jobId]));
      }
    } catch (error) {
      console.error('Error in handleApply:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleViewDetails = (job: Job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  const getDaysAgo = (postedDate: string) => {
    const posted = new Date(postedDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - posted.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Posted today';
    if (diffDays === 1) return 'Posted yesterday';
    return `Posted ${diffDays} days ago`;
  };

  const renderJobCard = ({ item }: { item: Job }) => {
    const hasApplied = appliedJobs.has(item.id);
    const isSaved = savedJobs.has(item.id);
    const isApplying = applyingJobId === item.id;

    return (
      <View style={styles.jobCard}>
        <TouchableOpacity onPress={() => handleViewDetails(item)}>
          <View style={styles.jobHeader}>
            <View style={styles.companyBadge}>
              <Text style={styles.companyBadgeText}>🏢</Text>
            </View>
            <View style={styles.jobInfo}>
              <Text style={styles.jobTitle}>{item.title}</Text>
              <Text style={styles.companyName}>{item.company_name}</Text>
              <View style={styles.jobTags}>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{item.type}</Text>
                </View>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{item.location}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={(e) => {
                e.stopPropagation();
                handleToggleSave(item.id);
              }}
            >
              <Text style={styles.saveIcon}>{isSaved ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.jobDetails}>
            <Text style={styles.salary}>{item.salary}</Text>
            <Text style={styles.hours}>⏰ {item.hours}</Text>
          </View>

          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.jobFooter}>
            <Text style={styles.posted}>{getDaysAgo(item.posted_date)}</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.detailsButton}
                onPress={() => handleViewDetails(item)}
              >
                <Text style={styles.detailsButtonText}>Details</Text>
              </TouchableOpacity>
              
              {hasApplied ? (
                <View style={styles.appliedButton}>
                  <Text style={styles.appliedButtonText}>✓ Applied</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  style={[styles.applyButton, isApplying && styles.applyButtonDisabled]}
                  onPress={() => handleApply(item.id)}
                  disabled={isApplying}
                >
                  {isApplying ? (
                    <ActivityIndicator size="small" color={Colors.surface} />
                  ) : (
                    <Text style={styles.applyButtonText}>Apply Now</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader 
        title="Find Jobs" 
        navigation={navigation}
        showBack={false}
        showProfile={true}
      />

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search jobs, companies, categories..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={Colors.gray400}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading jobs...</Text>
        </View>
      ) : filteredJobs.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>💼</Text>
          <Text style={styles.emptyTitle}>No Jobs Found</Text>
          <Text style={styles.emptyText}>
            {jobs.length === 0 
              ? 'No jobs posted yet. Check back soon!' 
              : 'Try adjusting your search criteria'}
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.resultsText}>
            {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} available
          </Text>
          <FlatList
            data={filteredJobs}
            renderItem={renderJobCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.jobList}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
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

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderRow}>
                    <View style={styles.modalCompanyBadge}>
                      <Text style={styles.modalCompanyBadgeText}>🏢</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.modalSaveButton}
                      onPress={() => handleToggleSave(selectedJob.id)}
                    >
                      <Text style={styles.modalSaveIcon}>
                        {savedJobs.has(selectedJob.id) ? '❤️' : '🤍'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.modalJobTitle}>{selectedJob.title}</Text>
                  <Text style={styles.modalCompanyName}>{selectedJob.company_name}</Text>
                  
                  <View style={styles.modalTags}>
                    <View style={styles.modalTag}>
                      <Text style={styles.modalTagText}>{selectedJob.type}</Text>
                    </View>
                    <View style={styles.modalTag}>
                      <Text style={styles.modalTagText}>{selectedJob.location}</Text>
                    </View>
                    <View style={styles.modalTag}>
                      <Text style={styles.modalTagText}>{selectedJob.category}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.sectionTitle}>💰 Compensation & Hours</Text>
                  <Text style={styles.infoText}>{selectedJob.salary}</Text>
                  <Text style={styles.infoText}>⏰ {selectedJob.hours}</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.sectionTitle}>📝 Description</Text>
                  <Text style={styles.descriptionText}>{selectedJob.description}</Text>
                </View>

                {selectedJob.responsibilities && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>🎯 Responsibilities</Text>
                    <Text style={styles.descriptionText}>{selectedJob.responsibilities}</Text>
                  </View>
                )}

                {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>✅ Requirements</Text>
                    {selectedJob.requirements.map((req, index) => (
                      <Text key={index} style={styles.requirementText}>• {req}</Text>
                    ))}
                  </View>
                )}

                {selectedJob.skills_required && selectedJob.skills_required.length > 0 && (
                  <View style={styles.modalSection}>
                    <Text style={styles.sectionTitle}>🔧 Skills Required</Text>
                    <View style={styles.skillsContainer}>
                      {selectedJob.skills_required.map((skill, index) => (
                        <View key={index} style={styles.skillChip}>
                          <Text style={styles.skillText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                <View style={styles.modalSection}>
                  <Text style={styles.postedDate}>{getDaysAgo(selectedJob.posted_date)}</Text>
                </View>

                {appliedJobs.has(selectedJob.id) ? (
                  <View style={styles.modalAppliedButton}>
                    <Text style={styles.modalAppliedButtonText}>✓ Already Applied</Text>
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={styles.modalApplyButton}
                    onPress={() => {
                      handleApply(selectedJob.id);
                      setShowModal(false);
                    }}
                  >
                    <Text style={styles.modalApplyButtonText}>Apply Now</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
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
    padding: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  resultsText: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 14,
    color: Colors.textSecondary,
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  jobList: {
    padding: 16,
    paddingTop: 8,
  },
  jobCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  jobHeader: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  companyBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  companyBadgeText: {
    fontSize: 26,
  },
  jobInfo: {
    flex: 1,
  },
  saveButton: {
    padding: 4,
    marginLeft: 8,
  },
  saveIcon: {
    fontSize: 26,
  },
  jobTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 6,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
    lineHeight: 26,
  },
  companyName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  jobTags: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    letterSpacing: 0.3,
  },
  jobDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  salary: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.success,
    letterSpacing: -0.3,
  },
  hours: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  description: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 14,
    letterSpacing: 0.1,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    paddingTop: 12,
  },
  posted: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  detailsButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.3,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  appliedButton: {
    backgroundColor: Colors.success,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  appliedButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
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
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 12,
  },
  modalCompanyBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSaveButton: {
    position: 'absolute',
    right: 0,
    padding: 8,
  },
  modalSaveIcon: {
    fontSize: 32,
  },
  modalCompanyBadgeText: {
    fontSize: 32,
  },
  modalJobTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  modalCompanyName: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 12,
  },
  modalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  modalTag: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modalTagText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  modalSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  requirementText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 4,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  postedDate: {
    fontSize: 12,
    color: Colors.gray400,
    textAlign: 'center',
  },
  modalApplyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalApplyButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalAppliedButton: {
    backgroundColor: Colors.success,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalAppliedButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
