import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import * as profileService from '../../services/profileService';
import Colors from '../../utils/colors';

export default function CompanyRegisterScreen({ navigation }: any) {
  const { signUp } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step 1: Company & Contact Information
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2: Company Details
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  // Modals
  const [showIndustryModal, setShowIndustryModal] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);

  const industries = [
    'Technology',
    'Finance & Banking',
    'Healthcare & Pharmaceuticals',
    'Education',
    'Retail & E-commerce',
    'Manufacturing',
    'Construction & Real Estate',
    'Transportation & Logistics',
    'Telecommunications',
    'Media & Entertainment',
    'Energy & Utilities',
    'Hospitality & Tourism',
    'Agriculture & Food',
    'Consulting & Professional Services',
    'Government & Public Sector',
    'Non-Profit & NGO',
    'Biotechnology',
    'Automotive',
    'Fashion & Apparel',
    'Sports & Fitness',
    'Legal Services',
    'Insurance',
    'Marketing & Advertising',
    'Other',
  ];

  const companySizes = [
    { label: '1-10 employees', value: '1-10' },
    { label: '11-50 employees', value: '11-50' },
    { label: '51-200 employees', value: '51-200' },
    { label: '201-500 employees', value: '201-500' },
    { label: '501-1000 employees', value: '501-1000' },
    { label: '1000+ employees', value: '1000+' },
  ];

  // Security validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    const cleanPhone = phone.replace(/\s/g, '');
    return cleanPhone.length >= 10 && /^[+\d]+$/.test(cleanPhone);
  };

  const validatePassword = (password: string): boolean => {
    return password.length >= 8 && 
           /[A-Z]/.test(password) && 
           /[a-z]/.test(password) && 
           /\d/.test(password);
  };

  const sanitizeInput = (input: string): string => {
    return input.replace(/[<>"'&]/g, '');
  };

  const validateURL = (url: string): boolean => {
    if (!url) return true; // Optional field
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isStep1Valid = () => {
    return companyName.trim().length >= 2 && 
           contactPerson.trim().length >= 2 && 
           validateEmail(companyEmail) && 
           validatePhone(contactPhone) && 
           validatePassword(password) && 
           password === confirmPassword;
  };

  const isStep2Valid = () => {
    return industry.trim() !== '' && 
           companySize.trim() !== '' && 
           location.trim() !== '' && 
           description.trim().length >= 20;
  };

  const canProceed = () => {
    if (currentStep === 1) return isStep1Valid();
    if (currentStep === 2) return isStep2Valid();
    return false;
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (companyName.trim().length < 2) {
        Alert.alert('Incomplete Field', 'Company name must be at least 2 characters');
        return;
      }
      if (contactPerson.trim().length < 2) {
        Alert.alert('Incomplete Field', 'Contact person name must be at least 2 characters');
        return;
      }
      if (!validateEmail(companyEmail)) {
        Alert.alert('Invalid Email', 'Please enter a valid email (example: company@email.com)');
        return;
      }
      if (!validatePhone(contactPhone)) {
        Alert.alert('Invalid Phone', 'Please enter a valid phone number (minimum 10 digits)');
        return;
      }
      if (!password) {
        Alert.alert('Password Required', 'Please enter a password');
        return;
      }
      if (!validatePassword(password)) {
        Alert.alert('Weak Password', 'Password must be at least 8 characters with uppercase, lowercase, and a number');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Passwords Don\'t Match', 'Passwords do not match');
        return;
      }
    }

    if (currentStep === 2) {
      if (!industry) {
        Alert.alert('Required Field', 'Please select an industry');
        return;
      }
      if (!companySize) {
        Alert.alert('Required Field', 'Please select company size');
        return;
      }
      if (!location.trim()) {
        Alert.alert('Required Field', 'Please enter company location');
        return;
      }
      if (description.trim().length < 20) {
        Alert.alert('Description Too Short', `Description must be at least 20 characters. Current: ${description.trim().length}/20`);
        return;
      }
    }

    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const completeRegistration = async () => {
    // Validate optional URL if provided
    if (website && !validateURL(website)) {
      Alert.alert('Invalid URL', 'Please enter a valid website URL');
      return;
    }

    setLoading(true);
    try {
      // Sanitize inputs
      const cleanCompanyName = sanitizeInput(companyName.trim());
      const cleanContactPerson = sanitizeInput(contactPerson.trim());
      const cleanEmail = companyEmail.trim().toLowerCase();
      const cleanPhone = contactPhone.replace(/\s/g, '');
      const cleanDescription = sanitizeInput(description.trim());

      // 1. Sign up the user in Supabase Auth
      console.log('Attempting to sign up company:', cleanEmail);
      const { error: signUpError } = await signUp(cleanEmail, password, 'company', {
        company_name: cleanCompanyName,
        contact_person: cleanContactPerson,
      });

      if (signUpError) {
        console.error('SignUp error:', signUpError);
        Alert.alert('Error al Registrar', 
          typeof signUpError === 'string' 
            ? signUpError 
            : signUpError.message || 'No se pudo crear la cuenta. Verifica tu conexión a internet.');
        setLoading(false);
        return;
      }
      console.log('Company signed up successfully');

      // Wait a moment for auth to process
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 2. Get the current user to get their ID
      const { getCurrentUser } = await import('../../services/authService');
      console.log('Getting current user...');
      const { user, error: userError } = await getCurrentUser();

      if (userError || !user) {
        console.error('GetUser error:', userError);
        Alert.alert('Error', 'Could not get user information. Please try logging in.');
        setLoading(false);
        return;
      }
      console.log('Got company user:', user.id);

      // 3. Create company profile in database
      const companyProfile: Omit<profileService.Profile, 'created_at' | 'updated_at' | 'points' | 'is_verified'> = {
        id: user.id,
        email: cleanEmail,
        name: cleanCompanyName,
        phone: cleanPhone || undefined,
        user_type: 'company',
        industry: industry,
        company_size: companySize,
        location: sanitizeInput(location.trim()),
        website: website?.trim() || undefined,
        company_description: cleanDescription || undefined,
        bio: `Contact: ${cleanContactPerson}`,
      };

      console.log('Creating company profile with data:', companyProfile);
      const { error: profileError } = await profileService.createProfile(companyProfile);

      if (profileError) {
        console.error('Profile creation error:', profileError);
        Alert.alert('Profile Creation Error', 
          'Could not save profile information. Error: ' + profileError);
        setLoading(false);
        return;
      }
      console.log('Company profile created successfully');

      // Success! Navigate to main app
      Alert.alert('Success!', 'Registration completed successfully', [
        {
          text: 'OK',
          onPress: () => navigation.replace('CompanyTabs'),
        },
      ]);
    } catch (error: any) {
      console.error('Registration error:', error);
      Alert.alert('Error', error.message || 'Error completing registration');
    } finally {
      setLoading(false);
    }
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <Text style={styles.progressText}>Step {currentStep} of 2</Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 2) * 100}%` }]} />
      </View>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Company & Contact Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Company Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Tech Solutions Inc."
          value={companyName}
          onChangeText={setCompanyName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contact Person *</Text>
        <TextInput
          style={styles.input}
          placeholder="María González"
          value={contactPerson}
          onChangeText={setContactPerson}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Company Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="contact@company.com"
          value={companyEmail}
          onChangeText={setCompanyEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contact Phone *</Text>
        <TextInput
          style={styles.input}
          placeholder="+57 300 123 4567"
          value={contactPhone}
          onChangeText={setContactPhone}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Password *</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Confirm Password *</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Company Details</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Industry *</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowIndustryModal(true)}
        >
          <Text style={[styles.selectText, !industry && styles.placeholderText]}>
            {industry || 'Select your industry'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Company Size *</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowSizeModal(true)}
        >
          <Text style={[styles.selectText, !companySize && styles.placeholderText]}>
            {companySize ? companySizes.find(s => s.value === companySize)?.label : 'Select company size'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Location *</Text>
        <TextInput
          style={styles.input}
          placeholder="Bogotá, Colombia"
          value={location}
          onChangeText={setLocation}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Website (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="https://www.company.com"
          value={website}
          onChangeText={setWebsite}
          keyboardType="url"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Company Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Tell us about your company, what you do, and your mission..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />
        <Text style={styles.charCount}>{description.length} characters</Text>
      </View>

      {/* Industry Modal */}
      <Modal
        visible={showIndustryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowIndustryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Industry</Text>
              <TouchableOpacity onPress={() => setShowIndustryModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={industries}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setIndustry(item);
                    setShowIndustryModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                  {industry === item && <Text style={styles.modalItemCheck}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Company Size Modal */}
      <Modal
        visible={showSizeModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSizeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Company Size</Text>
              <TouchableOpacity onPress={() => setShowSizeModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={companySizes}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setCompanySize(item.value);
                    setShowSizeModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                  {companySize === item.value && <Text style={styles.modalItemCheck}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🎓</Text>
        </View>
        <Text style={styles.logoText}>Student Job Finder</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.tabText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
          <Text style={[styles.tabText, styles.activeTabText]}>Register</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.registrationTitle}>Company Registration</Text>
      {renderProgressBar()}

      <ScrollView style={styles.scrollView}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
      </ScrollView>

      <View style={styles.navigationButtons}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={prevStep}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }} />
        {currentStep < 2 ? (
          <TouchableOpacity 
            style={styles.nextButton} 
            onPress={nextStep}
          >
            <Text style={styles.nextButtonText}>Next →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.completeButton, loading && styles.disabledButton]} 
            onPress={completeRegistration}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.surface} />
            ) : (
              <Text style={styles.completeButtonText}>Complete Registration</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 15,
  },
  logoCircle: {
    width: 45,
    height: 45,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoIcon: {
    fontSize: 22,
  },
  logoText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: Colors.gray100,
    borderRadius: 25,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 22,
  },
  activeTab: {
    backgroundColor: Colors.surface,
  },
  tabText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  registrationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    marginBottom: 10,
    color: Colors.textPrimary,
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
    textAlign: 'right',
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.gray200,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  stepContainer: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: Colors.textPrimary,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'right',
  },
  selectInput: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
  arrow: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  navigationButtons: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: Colors.gray300,
    opacity: 0.6,
  },
  nextButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  completeButton: {
    backgroundColor: Colors.success,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  completeButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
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
    maxHeight: '50%',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  modalClose: {
    fontSize: 24,
    color: Colors.textSecondary,
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
    flex: 1,
  },
  modalItemCheck: {
    fontSize: 18,
    color: Colors.success,
    fontWeight: 'bold',
    marginLeft: 12,
  },
});
