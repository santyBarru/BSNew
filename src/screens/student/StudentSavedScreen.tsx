import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useJobs, Job } from '../../context/JobsContext';
import Colors from '../../utils/colors';

export default function StudentSavedScreen({ navigation }: any) {
  const { savedJobs, toggleSaveJob } = useJobs();
  const [selectedJob, setSelectedJob] = React.useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = React.useState(false);

  const handleViewDetails = (job: Job) => {
    setSelectedJob(job);
    setShowJobModal(true);
  };

  const renderJobCard = ({ item }: { item: Job }) => (
    <TouchableOpacity style={styles.jobCard} onPress={() => handleViewDetails(item)}>
      <View style={styles.jobCardHeader}>
        <View style={styles.companyLogo}>
          <Text style={styles.companyLogoText}>{item.company[0]}</Text>
        </View>
        <View style={styles.jobCardInfo}>
          <Text style={styles.jobTitle}>{item.title}</Text>
          <Text style={styles.companyName}>{item.company}</Text>
          <View style={styles.jobTags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.type}</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.category}</Text>
            </View>
            <View style={[styles.tag, styles.tagRemote]}>
              <Text style={[styles.tagText, { color: Colors.surface }]}>{item.location}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={() => toggleSaveJob(item.id)}
        >
          <Text style={styles.saveIcon}>🔖</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.jobCardDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailIcon}>📍</Text>
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailIcon}>💵</Text>
          <Text style={styles.detailText}>{item.salary}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailIcon}>⏰</Text>
          <Text style={styles.detailText}>{item.hours}</Text>
        </View>
      </View>

      <Text style={styles.jobDescription} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.jobCardFooter}>
        <Text style={styles.postedText}>Posted {item.postedDays === 0 ? 'today' : `${item.postedDays} day${item.postedDays > 1 ? 's' : ''} ago`}</Text>
        <TouchableOpacity style={styles.viewDetailsButton}>
          <Text style={styles.viewDetailsText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>Student Job Finder</Text>
          <Text style={styles.subtitle}>Your saved opportunities</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.userEmail}>kkk@gmail.com</Text>
          <Text style={styles.userType}>Student</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.logoutLink}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('BrowseJobs')}>
          <Text style={styles.tabText}>💼 Browse Jobs</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabActive}>
          <Text style={styles.tabActiveText}>📑 Saved ({savedJobs.length})</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {savedJobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📑</Text>
            <Text style={styles.emptyTitle}>No saved jobs yet</Text>
            <Text style={styles.emptyText}>
              Start browsing and save jobs you're interested in
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation.navigate('BrowseJobs')}
            >
              <Text style={styles.browseButtonText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.resultsText}>{savedJobs.length} saved jobs</Text>
            <FlatList
              data={savedJobs}
              renderItem={renderJobCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.jobList}
            />
          </>
        )}
      </View>

      {/* Job Details Modal */}
      {selectedJob && (
        <Modal
          visible={showJobModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowJobModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <TouchableOpacity 
                style={styles.closeModal}
                onPress={() => setShowJobModal(false)}
              >
                <Text style={styles.closeModalText}>✕</Text>
              </TouchableOpacity>

              <ScrollView>
                <View style={styles.modalHeader}>
                  <View style={styles.modalCompanyLogo}>
                    <Text style={styles.modalCompanyLogoText}>{selectedJob.company[0]}</Text>
                  </View>
                  <View>
                    <Text style={styles.modalJobTitle}>{selectedJob.title}</Text>
                    <Text style={styles.modalCompanyName}>{selectedJob.company}</Text>
                    <View style={styles.modalTags}>
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{selectedJob.type}</Text>
                      </View>
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{selectedJob.category}</Text>
                      </View>
                      <View style={[styles.tag, styles.tagRemote]}>
                        <Text style={[styles.tagText, { color: Colors.surface }]}>{selectedJob.location}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.modalDetails}>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>📍 Location</Text>
                    <Text style={styles.modalDetailValue}>{selectedJob.location}</Text>
                  </View>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>💵 Salary</Text>
                    <Text style={styles.modalDetailValue}>{selectedJob.salary}</Text>
                  </View>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>⏰ Hours</Text>
                    <Text style={styles.modalDetailValue}>{selectedJob.hours}</Text>
                  </View>
                  <View style={styles.modalDetailRow}>
                    <Text style={styles.modalDetailLabel}>📅 Posted</Text>
                    <Text style={styles.modalDetailValue}>{selectedJob.postedDays === 0 ? 'Today' : `${selectedJob.postedDays} days ago`}</Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Job Description</Text>
                  <Text style={styles.modalText}>{selectedJob.description}</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Requirements</Text>
                  {selectedJob.requirements.map((req, index) => (
                    <Text key={index} style={styles.requirementItem}>• {req}</Text>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.applyButton}
                  onPress={() => setShowJobModal(false)}
                >
                  <Text style={styles.applyButtonText}>Apply Now</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalSaveButton, styles.modalSaveButtonActive]}
                  onPress={() => toggleSaveJob(selectedJob.id)}
                >
                  <Text style={[styles.modalSaveButtonText, styles.modalSaveButtonTextActive]}>
                    🔖 Saved
                  </Text>
                </TouchableOpacity>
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
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  userEmail: {
    fontSize: 12,
    color: Colors.textPrimary,
  },
  userType: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  logoutLink: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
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
    color: Colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
  },
  browseButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 8,
  },
  browseButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  resultsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  jobList: {
    paddingBottom: 20,
  },
  jobCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobCardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  companyLogo: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  companyLogoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  jobCardInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  companyName: {
    fontSize: 14,
    color: Colors.primary,
    marginBottom: 6,
  },
  jobTags: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagRemote: {
    backgroundColor: Colors.primary,
  },
  tagText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  saveButton: {
    padding: 4,
  },
  saveIcon: {
    fontSize: 20,
  },
  jobCardDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailIcon: {
    fontSize: 12,
  },
  detailText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  jobDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  jobCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    paddingTop: 12,
  },
  postedText: {
    fontSize: 12,
    color: Colors.gray400,
  },
  viewDetailsButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  viewDetailsText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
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
    flexDirection: 'row',
    marginBottom: 20,
    marginTop: 20,
  },
  modalCompanyLogo: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modalCompanyLogoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  modalJobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  modalCompanyName: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 8,
  },
  modalTags: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  modalDetails: {
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  modalDetailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  modalDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Colors.textPrimary,
  },
  modalText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  requirementItem: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  applyButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  modalSaveButton: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modalSaveButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  modalSaveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  modalSaveButtonTextActive: {
    color: Colors.surface,
  },
});
