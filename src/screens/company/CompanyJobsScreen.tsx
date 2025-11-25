import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import * as jobService from '../../services/jobService';
import { interviewService } from '../../services/interviewService';
import { format } from 'date-fns';
import ScreenHeader from '../../components/ScreenHeader';
import Colors from '../../utils/colors';

interface Job {
  id: string;
  title: string;
  type: string;
  location: string;
  salary: string;
  description: string;
  postedDays: number;
  company_name?: string;
  posted_date?: string;
}

export default function CompanyJobsScreen({ navigation }: any) {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [showStudentProfileModal, setShowStudentProfileModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [interviewTitle, setInterviewTitle] = useState('');
  const [interviewDescription, setInterviewDescription] = useState('');
  const [interviewLocation, setInterviewLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [schedulingInterview, setSchedulingInterview] = useState(false);
  
  // Form fields
  const [jobTitle, setJobTitle] = useState('');
  const [jobType, setJobType] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [location, setLocation] = useState('');
  const [salaryAmount, setSalaryAmount] = useState('');
  const [salaryPeriod, setSalaryPeriod] = useState('per hour');
  const [hoursPerWeek, setHoursPerWeek] = useState('');
  const [description, setDescription] = useState('');
  const [selectedResponsibilities, setSelectedResponsibilities] = useState<string[]>([]);
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [selectedMajors, setSelectedMajors] = useState<string[]>([]);
  const [selectedSoftSkills, setSelectedSoftSkills] = useState<string[]>([]);
  const [selectedTechSkills, setSelectedTechSkills] = useState<string[]>([]);
  
  // Modals
  const [showSalaryPeriodModal, setShowSalaryPeriodModal] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);

  const types = ['Internship', 'Part-time', 'Full-time'];
  const categories = ['Technology', 'Marketing', 'Finance', 'Education', 'Hospitality', 'Healthcare', 'Design', 'Engineering'];
  const locations = ['Remote', 'On-campus', 'Hybrid', 'Bogotá', 'Medellín', 'Cali', 'Barranquilla'];
  const salaryPeriods = ['per hour', 'per day', 'per week', 'per month'];
  const hoursOptions = ['10-15 hrs/week', '15-20 hrs/week', '20-25 hrs/week', '25-30 hrs/week', '30-40 hrs/week', 'Full-time (40+ hrs)'];
  
  const responsibilitiesOptions = [
    'Develop and maintain software applications',
    'Collaborate with cross-functional teams',
    'Write clean, maintainable code',
    'Participate in code reviews',
    'Debug and troubleshoot issues',
    'Create and maintain documentation',
    'Attend team meetings and standups',
    'Learn and apply new technologies',
    'Support senior developers',
    'Test and deploy applications',
    'Manage social media accounts',
    'Create marketing content',
    'Analyze data and metrics',
    'Assist with customer support',
    'Conduct market research',
  ];

  const requirementsOptions = [
    'Currently enrolled in university',
    'Pursuing Bachelor\'s degree',
    'GPA of 3.5 or higher',
    'Available 20+ hours per week',
    'Good communication skills',
    'Team player with positive attitude',
    'Self-motivated and proactive',
    'Strong problem-solving skills',
    'Attention to detail',
    'Ability to work independently',
    'Fluent in English',
    'Fluent in Spanish',
    'Previous internship experience',
    'Portfolio or project samples',
    'Valid work authorization',
  ];
  
  const majors = ['Computer Science', 'Software Engineering', 'Business Administration', 'Marketing', 'Finance', 'Accounting', 'Industrial Engineering', 'Graphic Design'];
  const softSkills = ['Communication', 'Teamwork', 'Leadership', 'Problem Solving', 'Time Management', 'Adaptability', 'Critical Thinking'];
  const techSkills = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'Excel', 'SQL', 'Figma', 'Adobe Photoshop', 'Git'];

  const toggleSkill = (skill: string, list: string[], setList: (list: string[]) => void) => {
    if (list.includes(skill)) {
      setList(list.filter(s => s !== skill));
    } else {
      setList([...list, skill]);
    }
  };

  const canPostJob = () => {
    return jobTitle.trim() !== '' &&
           jobType !== '' &&
           jobCategory !== '' &&
           location !== '' &&
           salaryAmount.trim() !== '' &&
           salaryPeriod !== '' &&
           hoursPerWeek !== '' &&
           description.trim() !== '' &&
           selectedResponsibilities.length > 0 &&
           selectedRequirements.length > 0 &&
           (selectedMajors.length > 0 || selectedSoftSkills.length > 0 || selectedTechSkills.length > 0);
  };

  // Load jobs from Supabase
  useEffect(() => {
    loadJobs();
  }, [user]);

  const loadJobs = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await jobService.getJobsByCompany(user.id);
      if (error) {
        console.error('Error loading jobs:', error);
        Alert.alert('Error', 'Failed to load jobs');
        return;
      }
      
      if (data) {
        // Transform data to match local Job interface
        const transformedJobs: Job[] = data.map((job: any) => {
          const postedDate = new Date(job.posted_date || job.created_at);
          const now = new Date();
          const diffTime = Math.abs(now.getTime() - postedDate.getTime());
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          
          return {
            id: job.id,
            title: job.title,
            type: job.type,
            location: job.location,
            salary: job.salary,
            description: job.description,
            postedDays: diffDays,
            company_name: job.company_name,
            posted_date: job.posted_date,
          };
        });
        setJobs(transformedJobs);
      }
    } catch (error) {
      console.error('Error in loadJobs:', error);
      Alert.alert('Error', 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async () => {
    if (!canPostJob()) {
      Alert.alert('Missing Information', 'Please fill in all required fields and select at least one skill requirement');
      return;
    }

    if (!user?.id) {
      Alert.alert('Error', 'User not authenticated. Please log in again.');
      console.error('Authentication error: user or user.id is missing', { user });
      return;
    }

    const formattedSalary = `💵 $${salaryAmount} ${salaryPeriod}`;

    const newJobData = {
      user_id: user.id,
      company_name: profile?.name || 'Business Solution',
      title: jobTitle,
      type: jobType,
      category: jobCategory,
      location: location,
      salary: formattedSalary,
      hours: hoursPerWeek,
      description: description,
      responsibilities: selectedResponsibilities.join('\n• '),
      requirements: selectedRequirements,
      skills_required: [...selectedSoftSkills, ...selectedTechSkills],
    };

    try {
      const { data, error } = await jobService.createJob(newJobData);
      
      if (error) {
        console.error('Error creating job:', error);
        Alert.alert('Error', 'Failed to post job. Please try again.');
        return;
      }

      if (data) {
        Alert.alert('Success', 'Job posted successfully!');
        
        // Refresh job list
        await loadJobs();
        
        // Reset form
        setJobTitle('');
        setJobType('');
        setJobCategory('');
        setLocation('');
        setSalaryAmount('');
        setSalaryPeriod('per hour');
        setHoursPerWeek('');
        setDescription('');
        setSelectedResponsibilities([]);
        setSelectedRequirements([]);
        setSelectedMajors([]);
        setSelectedSoftSkills([]);
        setSelectedTechSkills([]);
        setShowPostModal(false);
      }
    } catch (error) {
      console.error('Error in handlePostJob:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  const handleViewApplications = async (job: Job) => {
    setSelectedJob(job);
    setShowApplicationsModal(true);
    setLoadingApplications(true);
    
    try {
      const { data, error } = await jobService.getJobApplications(job.id);
      
      if (error) {
        console.error('Error loading applications:', error);
        Alert.alert('Error', 'Failed to load applications');
        return;
      }
      
      if (data) {
        setApplications(data);
      }
    } catch (error) {
      console.error('Error in handleViewApplications:', error);
      Alert.alert('Error', 'Failed to load applications');
    } finally {
      setLoadingApplications(false);
    }
  };

  const handleViewStudentProfile = (student: any) => {
    console.log('Opening student profile:', student);
    if (student) {
      setSelectedStudent(student);
      // No cerramos el modal de aplicaciones, solo abrimos el perfil
      setShowStudentProfileModal(true);
    } else {
      Alert.alert('Error', 'Student information not available');
    }
  };

  const handleScheduleInterview = (student: any) => {
    setSelectedStudent(student);
    setInterviewTitle(`Entrevista con ${student.name}`);
    setScheduleDate(new Date());
    setShowScheduleModal(true);
  };

  const handleCreateInterview = async () => {
    if (!scheduleDate || !interviewTitle) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setSchedulingInterview(true);

      const { data, error } = await interviewService.createInterview({
        student_id: selectedStudent.id,
        job_id: selectedJob?.id,
        title: interviewTitle,
        description: interviewDescription || undefined,
        scheduled_date: scheduleDate.toISOString(),
        duration_minutes: 60,
        location: interviewLocation || undefined,
        meeting_link: meetingLink || undefined,
      });

      if (error) {
        console.error('Error creating interview:', error);
        Alert.alert('Error', 'No se pudo agendar la entrevista');
        return;
      }

      Alert.alert(
        'Éxito',
        `Entrevista agendada con ${selectedStudent.name} para el ${format(scheduleDate, 'dd/MM/yyyy HH:mm')}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowScheduleModal(false);
              setShowStudentProfileModal(false);
              // Limpiar campos
              setScheduleDate(new Date());
              setInterviewTitle('');
              setInterviewDescription('');
              setInterviewLocation('');
              setMeetingLink('');
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleCreateInterview:', error);
      Alert.alert('Error', 'Ocurrió un error al agendar la entrevista');
    } finally {
      setSchedulingInterview(false);
    }
  };

  const handleUpdateApplicationStatus = async (applicationId: string, status: 'pending' | 'reviewed' | 'accepted' | 'rejected') => {
    try {
      const { error } = await jobService.updateApplicationStatus(applicationId, status);
      
      if (error) {
        Alert.alert('Error', 'Failed to update application status');
        return;
      }
      
      // Update local state
      setApplications(prev => 
        prev.map(app => 
          app.id === applicationId ? { ...app, status } : app
        )
      );
      
      Alert.alert('Success', `Application ${status} successfully`);
    } catch (error) {
      console.error('Error updating application:', error);
      Alert.alert('Error', 'Failed to update application status');
    }
  };

  const renderJobCard = ({ item }: { item: Job }) => (
    <View style={styles.jobCard}>
      <View style={styles.jobHeader}>
        <View>
          <Text style={styles.jobTitle}>{item.title}</Text>
          <View style={styles.jobTags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.type}</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.location}</Text>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.jobDetails}>
        <Text style={styles.salary}>{item.salary}</Text>
        <Text style={styles.posted}>Posted {item.postedDays === 0 ? 'today' : `${item.postedDays} days ago`}</Text>
      </View>
      <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      <View style={styles.jobActions}>
        <TouchableOpacity 
          style={styles.viewButton}
          onPress={() => handleViewApplications(item)}
        >
          <Text style={styles.viewButtonText}>View Applications</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader 
        title="My Jobs" 
        navigation={navigation}
        showBack={false}
        showProfile={true}
      />

      <View style={styles.content}>
        <View style={styles.titleSection}>
          <View style={styles.titleContent}>
            <Text style={styles.pageTitle}>Your Job Postings</Text>
            <Text style={styles.pageSubtitle}>{jobs.length} active position{jobs.length !== 1 ? 's' : ''}</Text>
          </View>
          <TouchableOpacity style={styles.postButton} onPress={() => setShowPostModal(true)}>
            <Text style={styles.postButtonText}>+ Post Job</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading jobs...</Text>
          </View>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💼</Text>
            <Text style={styles.emptyTitle}>No Job Postings Yet</Text>
            <Text style={styles.emptyText}>Start by posting your first job to connect with talented students</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => setShowPostModal(true)}>
              <Text style={styles.emptyButtonText}>Post Your First Job</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={jobs}
            renderItem={renderJobCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.jobList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Post New Job Modal */}
      <Modal
        visible={showPostModal}
        animationType="slide"
        onRequestClose={() => setShowPostModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Post New Job</Text>
            <TouchableOpacity onPress={() => setShowPostModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Job Title */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Job Title *</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>💼</Text>
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="e.g., Frontend Developer Intern"
                  value={jobTitle}
                  onChangeText={setJobTitle}
                  placeholderTextColor={Colors.textSecondary}
                />
              </View>
            </View>

            {/* Job Type */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Job Type *</Text>
              <View style={styles.chipsContainer}>
                {types.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.chip, jobType === type && styles.chipSelected]}
                    onPress={() => setJobType(type)}
                  >
                    <Text style={[styles.chipText, jobType === type && styles.chipTextSelected]}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Category */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.chipsContainer}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, jobCategory === cat && styles.chipSelected]}
                    onPress={() => setJobCategory(cat)}
                  >
                    <Text style={[styles.chipText, jobCategory === cat && styles.chipTextSelected]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Location */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Location *</Text>
              <View style={styles.chipsContainer}>
                {locations.map((loc) => (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.chip, location === loc && styles.chipSelected]}
                    onPress={() => setLocation(loc)}
                  >
                    <Text style={[styles.chipText, location === loc && styles.chipTextSelected]}>{loc}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Salary */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Salary *</Text>
              <View style={styles.salaryRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.inputIcon}>💵</Text>
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="15,000 - 25,000"
                    value={salaryAmount}
                    onChangeText={setSalaryAmount}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textSecondary}
                  />
                </View>
                <TouchableOpacity 
                  style={styles.periodSelector}
                  onPress={() => setShowSalaryPeriodModal(true)}
                >
                  <Text style={styles.periodText}>{salaryPeriod}</Text>
                  <Text style={styles.arrow}>▼</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>Enter salary range or fixed amount</Text>
            </View>

            {/* Hours per Week */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Hours per Week *</Text>
              <TouchableOpacity 
                style={styles.selectInput}
                onPress={() => setShowHoursModal(true)}
              >
                <Text style={styles.inputIcon}>⏰</Text>
                <Text style={[styles.selectText, !hoursPerWeek && styles.placeholderText]}>
                  {hoursPerWeek || 'Select work hours'}
                </Text>
                <Text style={styles.arrow}>▼</Text>
              </TouchableOpacity>
            </View>

            {/* Job Description */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Job Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the position, company culture, and what makes this opportunity great..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={5}
                placeholderTextColor={Colors.textSecondary}
              />
              <Text style={styles.charCounter}>{description.length} characters</Text>
            </View>

            {/* Key Responsibilities */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Key Responsibilities *</Text>
              <Text style={styles.helperText}>Select responsibilities for this position</Text>
              <View style={styles.chipsContainer}>
                {responsibilitiesOptions.map((resp) => (
                  <TouchableOpacity
                    key={resp}
                    style={[styles.chip, selectedResponsibilities.includes(resp) && styles.chipSelected]}
                    onPress={() => toggleSkill(resp, selectedResponsibilities, setSelectedResponsibilities)}
                  >
                    <Text style={[styles.chipText, selectedResponsibilities.includes(resp) && styles.chipTextSelected]}>
                      {resp}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Requirements */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Requirements *</Text>
              <Text style={styles.helperText}>Select requirements for applicants</Text>
              <View style={styles.chipsContainer}>
                {requirementsOptions.map((req) => (
                  <TouchableOpacity
                    key={req}
                    style={[styles.chip, selectedRequirements.includes(req) && styles.chipSelected]}
                    onPress={() => toggleSkill(req, selectedRequirements, setSelectedRequirements)}
                  >
                    <Text style={[styles.chipText, selectedRequirements.includes(req) && styles.chipTextSelected]}>
                      {req}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Preferred Majors */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Preferred Majors *</Text>
              <Text style={styles.helperText}>Select at least one</Text>
              <View style={styles.chipsContainer}>
                {majors.map((major) => (
                  <TouchableOpacity
                    key={major}
                    style={[styles.chip, selectedMajors.includes(major) && styles.chipSelected]}
                    onPress={() => toggleSkill(major, selectedMajors, setSelectedMajors)}
                  >
                    <Text style={[styles.chipText, selectedMajors.includes(major) && styles.chipTextSelected]}>
                      {major}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Soft Skills */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Required Soft Skills *</Text>
              <Text style={styles.helperText}>Select at least one</Text>
              <View style={styles.chipsContainer}>
                {softSkills.map((skill) => (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.chip, selectedSoftSkills.includes(skill) && styles.chipSelected]}
                    onPress={() => toggleSkill(skill, selectedSoftSkills, setSelectedSoftSkills)}
                  >
                    <Text style={[styles.chipText, selectedSoftSkills.includes(skill) && styles.chipTextSelected]}>
                      {skill}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Technical Skills */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Required Technical Skills *</Text>
              <Text style={styles.helperText}>Select at least one</Text>
              <View style={styles.chipsContainer}>
                {techSkills.map((skill) => (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.chip, selectedTechSkills.includes(skill) && styles.chipSelected]}
                    onPress={() => toggleSkill(skill, selectedTechSkills, setSelectedTechSkills)}
                  >
                    <Text style={[styles.chipText, selectedTechSkills.includes(skill) && styles.chipTextSelected]}>
                      {skill}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowPostModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.submitButton, !canPostJob() && styles.submitButtonDisabled]} 
                onPress={handlePostJob}
                disabled={!canPostJob()}
              >
                <Text style={styles.submitButtonText}>📝 Post Job</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Salary Period Modal */}
          <Modal
            visible={showSalaryPeriodModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowSalaryPeriodModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>Select Salary Period</Text>
                  <TouchableOpacity onPress={() => setShowSalaryPeriodModal(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>
                {salaryPeriods.map((period) => (
                  <TouchableOpacity
                    key={period}
                    style={styles.pickerItem}
                    onPress={() => {
                      setSalaryPeriod(period);
                      setShowSalaryPeriodModal(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>{period}</Text>
                    {salaryPeriod === period && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>

          {/* Hours Modal */}
          <Modal
            visible={showHoursModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowHoursModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>Select Weekly Hours</Text>
                  <TouchableOpacity onPress={() => setShowHoursModal(false)}>
                    <Text style={styles.closeButton}>✕</Text>
                  </TouchableOpacity>
                </View>
                {hoursOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.pickerItem}
                    onPress={() => {
                      setHoursPerWeek(option);
                      setShowHoursModal(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>{option}</Text>
                    {hoursPerWeek === option && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Modal>
        </View>
      </Modal>

      {/* Applications Modal */}
      <Modal
        visible={showApplicationsModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowApplicationsModal(false)}
      >
        <SafeAreaView style={styles.applicationsModalContainer} edges={['top', 'bottom']}>
          <View style={styles.applicationsHeader}>
            <TouchableOpacity 
              onPress={() => setShowApplicationsModal(false)}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.applicationsTitle}>
              Applications
            </Text>
            <View style={{ width: 60 }} />
          </View>

          {selectedJob && (
            <View style={styles.jobInfoBanner}>
              <Text style={styles.jobInfoTitle}>{selectedJob.title}</Text>
              <Text style={styles.jobInfoCompany}>{selectedJob.company_name || 'Your Company'}</Text>
            </View>
          )}

          {loadingApplications ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>Loading applications...</Text>
            </View>
          ) : applications.length === 0 ? (
            <View style={styles.emptyApplications}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>No Applications Yet</Text>
              <Text style={styles.emptyText}>
                Students haven't applied to this position yet
              </Text>
            </View>
          ) : (
            <ScrollView 
              style={styles.applicationsScroll}
              contentContainerStyle={styles.applicationsScrollContent}
            >
              {applications.map((app) => (
                <View key={app.id} style={styles.applicationCard}>
                  <TouchableOpacity 
                    onPress={() => handleViewStudentProfile(app.student)}
                    activeOpacity={0.7}
                    style={styles.cardTouchable}
                  >
                    <View style={styles.applicantHeader}>
                    <View style={styles.applicantAvatar}>
                      <Text style={styles.applicantAvatarText}>
                        {app.student?.name?.[0] || '?'}
                      </Text>
                    </View>
                    <View style={styles.applicantInfo}>
                      <Text style={styles.applicantName}>
                        {app.student?.name || 'Unknown'}
                      </Text>
                      <Text style={styles.applicantEmail}>
                        {app.student?.email}
                      </Text>
                      {app.student?.university && (
                        <Text style={styles.applicantUniversity}>
                          🎓 {app.student.university}
                        </Text>
                      )}
                      {app.student?.major && (
                        <Text style={styles.applicantMajor}>
                          📚 {app.student.major}
                        </Text>
                      )}
                      {app.student?.gpa && (
                        <Text style={styles.applicantGpa}>
                          GPA: {app.student.gpa}
                        </Text>
                      )}
                    </View>
                  </View>

                  {app.student?.soft_skills && app.student.soft_skills.length > 0 && (
                    <View style={styles.skillsSection}>
                      <Text style={styles.skillsTitle}>Skills:</Text>
                      <View style={styles.skillsContainer}>
                        {app.student.soft_skills.slice(0, 5).map((skill: string, index: number) => (
                          <View key={index} style={styles.skillChip}>
                            <Text style={styles.skillText}>{skill}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  <View style={styles.applicationMeta}>
                    <Text style={styles.appliedDate}>
                      Applied: {new Date(app.applied_at).toLocaleDateString()}
                    </Text>
                    <View style={[
                      styles.statusBadge,
                      app.status === 'accepted' && styles.statusAccepted,
                      app.status === 'rejected' && styles.statusRejected,
                      app.status === 'reviewed' && styles.statusReviewed,
                    ]}>
                      <Text style={styles.statusText}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.viewProfileIndicator}>
                    <Text style={styles.viewProfileText}>👆 Tap to view full profile</Text>
                  </View>
                  </TouchableOpacity>

                  <View style={styles.applicationActions}>
                    {app.status === 'pending' && (
                      <TouchableOpacity
                        style={styles.reviewButton}
                        onPress={() => handleUpdateApplicationStatus(app.id, 'reviewed')}
                      >
                        <Text style={styles.reviewButtonText}>Mark as Reviewed</Text>
                      </TouchableOpacity>
                    )}
                    
                    {app.status !== 'accepted' && (
                      <TouchableOpacity
                        style={styles.acceptButton}
                        onPress={() => handleUpdateApplicationStatus(app.id, 'accepted')}
                      >
                        <Text style={styles.acceptButtonText}>✓ Accept</Text>
                      </TouchableOpacity>
                    )}
                    
                    {app.status !== 'rejected' && (
                      <TouchableOpacity
                        style={styles.rejectButton}
                        onPress={() => handleUpdateApplicationStatus(app.id, 'rejected')}
                      >
                        <Text style={styles.rejectButtonText}>✕ Reject</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Student Profile Detail Modal */}
      <Modal
        visible={showStudentProfileModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowStudentProfileModal(false)}
      >
        <SafeAreaView style={styles.profileModalContainer} edges={['top', 'bottom']}>
          <View style={styles.profileHeader}>
            <TouchableOpacity 
              onPress={() => setShowStudentProfileModal(false)}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.profileHeaderTitle}>Student Profile</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.profileScroll} contentContainerStyle={styles.profileScrollContent}>
            {selectedStudent && (
              <>
                {/* Profile Header */}
                <View style={styles.profileTopSection}>
                  <View style={styles.profileAvatarLarge}>
                    <Text style={styles.profileAvatarTextLarge}>
                      {selectedStudent.name?.[0] || '?'}
                    </Text>
                  </View>
                  <Text style={styles.profileName}>{selectedStudent.name || 'Unknown'}</Text>
                  <Text style={styles.profileEmail}>{selectedStudent.email}</Text>
                </View>

                {/* Bio Section */}
                {selectedStudent.bio && (
                  <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>📝 About</Text>
                    <Text style={styles.bioText}>{selectedStudent.bio}</Text>
                  </View>
                )}

                {/* Education Section */}
                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>🎓 Education</Text>
                  {selectedStudent.university && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>University:</Text>
                      <Text style={styles.infoValue}>{selectedStudent.university}</Text>
                    </View>
                  )}
                  {selectedStudent.major && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Major:</Text>
                      <Text style={styles.infoValue}>{selectedStudent.major}</Text>
                    </View>
                  )}
                  {selectedStudent.gpa && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>GPA:</Text>
                      <Text style={styles.infoValue}>{selectedStudent.gpa}</Text>
                    </View>
                  )}
                </View>

                {/* Work Preferences */}
                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>💼 Work Preferences</Text>
                  {selectedStudent.salary_expectation && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Salary Expectation:</Text>
                      <Text style={styles.infoValue}>${selectedStudent.salary_expectation}/hour</Text>
                    </View>
                  )}
                  {selectedStudent.weekly_hours && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Available Hours:</Text>
                      <Text style={styles.infoValue}>{selectedStudent.weekly_hours} hrs/week</Text>
                    </View>
                  )}
                </View>

                {/* Soft Skills */}
                {selectedStudent.soft_skills && selectedStudent.soft_skills.length > 0 && (
                  <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>✨ Soft Skills</Text>
                    <View style={styles.skillsGrid}>
                      {selectedStudent.soft_skills.map((skill: string, index: number) => (
                        <View key={index} style={styles.skillBadge}>
                          <Text style={styles.skillBadgeText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Hard Skills */}
                {selectedStudent.hard_skills && selectedStudent.hard_skills.length > 0 && (
                  <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>⚙️ Technical Skills</Text>
                    <View style={styles.skillsGrid}>
                      {selectedStudent.hard_skills.map((skill: string, index: number) => (
                        <View key={index} style={styles.skillBadgeTech}>
                          <Text style={styles.skillBadgeTextTech}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Languages */}
                {selectedStudent.language_levels && selectedStudent.language_levels.length > 0 && (
                  <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>🌐 Languages</Text>
                    {selectedStudent.language_levels.map((lang: any, index: number) => (
                      <View key={index} style={styles.languageRow}>
                        <Text style={styles.languageName}>{lang.language}</Text>
                        <Text style={styles.languageLevel}>{lang.level}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Links Section */}
                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>🔗 Links</Text>
                  {selectedStudent.portfolio_url && (
                    <TouchableOpacity style={styles.linkButton}>
                      <Text style={styles.linkIcon}>🌐</Text>
                      <Text style={styles.linkText}>Portfolio: {selectedStudent.portfolio_url}</Text>
                    </TouchableOpacity>
                  )}
                  {selectedStudent.linkedin_url && (
                    <TouchableOpacity style={styles.linkButton}>
                      <Text style={styles.linkIcon}>💼</Text>
                      <Text style={styles.linkText}>LinkedIn: {selectedStudent.linkedin_url}</Text>
                    </TouchableOpacity>
                  )}
                  {selectedStudent.github_url && (
                    <TouchableOpacity style={styles.linkButton}>
                      <Text style={styles.linkIcon}>💻</Text>
                      <Text style={styles.linkText}>GitHub: {selectedStudent.github_url}</Text>
                    </TouchableOpacity>
                  )}
                  {!selectedStudent.portfolio_url && !selectedStudent.linkedin_url && !selectedStudent.github_url && (
                    <Text style={styles.noLinksText}>No links provided</Text>
                  )}
                </View>

                {/* Contact Actions */}
                <View style={styles.contactActionsSection}>
                  <TouchableOpacity style={styles.primaryActionButton}>
                    <Text style={styles.primaryActionText}>📧 Send Message</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.secondaryActionButton}
                    onPress={() => handleScheduleInterview(selectedStudent)}
                  >
                    <Text style={styles.secondaryActionText}>📞 Schedule Interview</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        visible={showScheduleModal}
        animationType="slide"
        onRequestClose={() => setShowScheduleModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowScheduleModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Agendar Entrevista</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            {selectedStudent && (
              <View style={styles.studentCardSmall}>
                <View style={styles.studentAvatarSmall}>
                  <Text style={styles.avatarTextSmall}>
                    {selectedStudent.name?.charAt(0) || '?'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.studentNameSmall}>{selectedStudent.name}</Text>
                  <Text style={styles.studentMetaSmall}>
                    {selectedStudent.university} • {selectedStudent.major}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.label}>Título de la Entrevista *</Text>
              <TextInput
                style={styles.input}
                value={interviewTitle}
                onChangeText={setInterviewTitle}
                placeholder="Ej: Entrevista técnica para..."
                placeholderTextColor={Colors.gray400}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Fecha y Hora *</Text>
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.datePickerText}>
                  📅 {format(scheduleDate, 'dd/MM/yyyy HH:mm')}
                </Text>
                <Text style={styles.datePickerSubtext}>Tap para cambiar</Text>
              </TouchableOpacity>
              
              {showDatePicker && (
                <DateTimePicker
                  value={scheduleDate}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) {
                      setScheduleDate(selectedDate);
                      // Mostrar selector de hora después de seleccionar fecha
                      setTimeout(() => setShowTimePicker(true), 500);
                    }
                  }}
                />
              )}
              
              {showTimePicker && (
                <DateTimePicker
                  value={scheduleDate}
                  mode="time"
                  display="default"
                  onChange={(event, selectedTime) => {
                    setShowTimePicker(false);
                    if (selectedTime) {
                      setScheduleDate(selectedTime);
                    }
                  }}
                />
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Ubicación</Text>
              <TextInput
                style={styles.input}
                value={interviewLocation}
                onChangeText={setInterviewLocation}
                placeholder="Ej: Oficina principal, Sala 3"
                placeholderTextColor={Colors.gray400}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Link de Reunión (Zoom, Meet, etc.)</Text>
              <TextInput
                style={styles.input}
                value={meetingLink}
                onChangeText={setMeetingLink}
                placeholder="https://..."
                placeholderTextColor={Colors.gray400}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Descripción / Notas</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={interviewDescription}
                onChangeText={setInterviewDescription}
                placeholder="Detalles adicionales sobre la entrevista..."
                placeholderTextColor={Colors.gray400}
                multiline
                numberOfLines={4}
              />
            </View>

            <TouchableOpacity
              style={[styles.scheduleButton, schedulingInterview && styles.scheduleButtonDisabled]}
              onPress={handleCreateInterview}
              disabled={schedulingInterview}
            >
              {schedulingInterview ? (
                <ActivityIndicator color={Colors.surface} />
              ) : (
                <Text style={styles.scheduleButtonText}>Confirmar Entrevista</Text>
              )}
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  headerProfileSection: {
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
  titleSection: {
    marginBottom: 20,
  },
  titleContent: {
    marginBottom: 12,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  pageSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  postButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  postButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 32,
    marginTop: 20,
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
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  jobList: {
    paddingBottom: 20,
  },
  jobCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  jobHeader: {
    marginBottom: 12,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  jobTags: {
    flexDirection: 'row',
    gap: 8,
  },
  tag: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  jobDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  salary: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  posted: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  jobActions: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  viewButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  closeButton: {
    fontSize: 24,
    color: Colors.textSecondary,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  input: {
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  inputWithIcon: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 15,
  },
  selectInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 10,
    color: Colors.textPrimary,
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
  arrow: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 10,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 140,
  },
  periodText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  charCounter: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
    textAlign: 'right',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  chip: {
    backgroundColor: Colors.gray100,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: Colors.textPrimary,
  },
  chipTextSelected: {
    color: Colors.surface,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  submitButtonDisabled: {
    backgroundColor: Colors.gray300,
  },
  submitButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonTextDisabled: {
    color: Colors.gray500,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '60%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  checkmark: {
    fontSize: 20,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  // Applications Modal Styles
  applicationsModalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  applicationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  applicationsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  jobInfoBanner: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  jobInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  jobInfoCompany: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyApplications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  applicationsScroll: {
    flex: 1,
  },
  applicationsScrollContent: {
    padding: 16,
  },
  applicationCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  applicantHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  applicantAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  applicantAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
    color: Colors.textPrimary,
  },
  applicantEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  applicantUniversity: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  applicantMajor: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  applicantGpa: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  skillsSection: {
    marginBottom: 12,
  },
  skillsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    color: Colors.textPrimary,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillChip: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  applicationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  appliedDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: Colors.gray200,
  },
  statusAccepted: {
    backgroundColor: Colors.success,
  },
  statusRejected: {
    backgroundColor: Colors.error,
  },
  statusReviewed: {
    backgroundColor: Colors.warning,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.surface,
  },
  applicationActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  reviewButton: {
    flex: 1,
    backgroundColor: Colors.warning,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  reviewButtonText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    backgroundColor: Colors.success,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  acceptButtonText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: Colors.error,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  rejectButtonText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  viewProfileIndicator: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'center',
  },
  viewProfileText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  cardTouchable: {
    flex: 1,
  },
  // Student Profile Modal Styles
  profileModalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  profileScroll: {
    flex: 1,
  },
  profileScrollContent: {
    paddingBottom: 40,
  },
  profileTopSection: {
    backgroundColor: Colors.surface,
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  profileAvatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileAvatarTextLarge: {
    fontSize: 40,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.textPrimary,
  },
  profileEmail: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  profileSection: {
    backgroundColor: Colors.surface,
    marginTop: 12,
    padding: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  bioText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  skillBadgeText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  skillBadgeTech: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  skillBadgeTextTech: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '600',
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  languageName: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  languageLevel: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  linkIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  linkText: {
    fontSize: 14,
    color: Colors.primary,
    flex: 1,
  },
  noLinksText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
  contactActionsSection: {
    backgroundColor: Colors.surface,
    marginTop: 12,
    padding: 20,
    gap: 12,
  },
  primaryActionButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryActionText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryActionButton: {
    backgroundColor: Colors.gray100,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  secondaryActionText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  studentCardSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  studentAvatarSmall: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarTextSmall: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.surface,
  },
  studentNameSmall: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  studentMetaSmall: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  scheduleButton: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  scheduleButtonDisabled: {
    opacity: 0.6,
  },
  scheduleButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  datePickerButton: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  datePickerSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
