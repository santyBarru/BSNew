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

export default function StudentRegisterScreen({ navigation }: any) {
  const { signUp } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step 1
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [semester, setSemester] = useState('');
  const [gpa, setGpa] = useState('');
  const [graduationYear, setGraduationYear] = useState('');

  // Step 3
  const [bio, setBio] = useState('');
  const [selectedSoftSkills, setSelectedSoftSkills] = useState<string[]>([]);
  const [selectedHardSkills, setSelectedHardSkills] = useState<string[]>([]);
  
  // Step 4 - Languages & Availability
  const [selectedLanguages, setSelectedLanguages] = useState<{[key: string]: string}>({});
  const [weeklyHours, setWeeklyHours] = useState('');
  const [salaryExpectation, setSalaryExpectation] = useState('');

  // Step 5 - Links
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');

  // Modals
  const [showUniversityModal, setShowUniversityModal] = useState(false);
  const [showMajorModal, setShowMajorModal] = useState(false);
  const [showSemesterModal, setShowSemesterModal] = useState(false);
  const [showYearModal, setShowYearModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);

  const universities = [
    // Top Públicas
    'Universidad Nacional de Colombia',
    'Universidad de Antioquia',
    'Universidad del Valle',
    'Universidad Industrial de Santander',
    'Universidad Tecnológica de Pereira',
    'Universidad Pedagógica Nacional',
    'Universidad de Caldas',
    'Universidad del Cauca',
    'Universidad de Córdoba',
    'Universidad de Cartagena',
    'Universidad del Atlántico',
    'Universidad de Nariño',
    'Universidad del Tolima',
    'Universidad de Pamplona',
    'Universidad de Sucre',
    // Top Privadas
    'Universidad de los Andes',
    'Pontificia Universidad Javeriana',
    'Universidad del Rosario',
    'Universidad Externado de Colombia',
    'Universidad de La Sabana',
    'Universidad EAFIT',
    'Universidad del Norte',
    'Universidad Icesi',
    'Universidad de San Buenaventura',
    'Universidad Pontificia Bolivariana',
    'Universidad Santo Tomás',
    'Universidad CES',
    'Universidad Autónoma de Bucaramanga',
    'Universidad EAN',
    'Universidad El Bosque',
    'Universidad La Gran Colombia',
    'Universidad Libre',
    'Universidad Sergio Arboleda',
    'Universidad de Medellín',
    'Universidad Central',
    'Universidad Cooperativa de Colombia',
    'Universidad Católica de Colombia',
    'Fundación Universidad de Bogotá Jorge Tadeo Lozano',
    'Universidad Manuela Beltrán',
    'Universidad Antonio Nariño',
    'CESA - Colegio de Estudios Superiores de Administración',
    'Politécnico Grancolombiano',
    'Escuela Colombiana de Ingeniería Julio Garavito',
    'Universidad Militar Nueva Granada',
    'Otra',
  ];

  const majors = [
    // Ingenierías
    'Ingeniería de Sistemas',
    'Ingeniería de Software',
    'Ingeniería Informática',
    'Ingeniería Electrónica',
    'Ingeniería Eléctrica',
    'Ingeniería Industrial',
    'Ingeniería Mecánica',
    'Ingeniería Civil',
    'Ingeniería Química',
    'Ingeniería Ambiental',
    'Ingeniería de Telecomunicaciones',
    'Ingeniería Biomédica',
    'Ingeniería Mecatrónica',
    'Ingeniería de Petróleos',
    'Ingeniería de Producción',
    'Ingeniería Agroindustrial',
    'Ingeniería de Alimentos',
    // Ciencias
    'Matemáticas',
    'Física',
    'Química',
    'Biología',
    'Microbiología',
    'Estadística',
    'Ciencias de la Computación',
    // Administración y Negocios
    'Administración de Empresas',
    'Administración Financiera',
    'Administración Pública',
    'Contaduría Pública',
    'Economía',
    'Finanzas',
    'Mercadeo',
    'Negocios Internacionales',
    'Comercio Internacional',
    'Gestión Empresarial',
    'Hotelería y Turismo',
    // Salud
    'Medicina',
    'Enfermería',
    'Odontología',
    'Psicología',
    'Fisioterapia',
    'Terapia Ocupacional',
    'Nutrición y Dietética',
    'Bacteriología',
    'Optometría',
    'Fonoaudiología',
    // Sociales y Humanas
    'Derecho',
    'Comunicación Social',
    'Periodismo',
    'Ciencia Política',
    'Relaciones Internacionales',
    'Trabajo Social',
    'Sociología',
    'Antropología',
    'Historia',
    'Filosofía',
    'Licenciaturas',
    // Arte y Diseño
    'Diseño Gráfico',
    'Diseño Industrial',
    'Diseño de Modas',
    'Arquitectura',
    'Artes Plásticas',
    'Artes Visuales',
    'Música',
    'Cine y Televisión',
    'Publicidad',
    // Otras
    'Otra carrera',
  ];

  const semesters = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const years = ['2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032'];
  
  const softSkills = [
    'Communication', 'Teamwork', 'Leadership', 'Problem Solving', 
    'Time Management', 'Adaptability', 'Critical Thinking', 'Creativity',
    'Work Ethic', 'Attention to Detail', 'Conflict Resolution', 'Emotional Intelligence'
  ];
  
  const hardSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js',
    'SQL', 'MongoDB', 'Git', 'Docker', 'AWS', 'Azure',
    'Machine Learning', 'Data Analysis', 'UI/UX Design', 'Figma',
    'Photoshop', 'Excel', 'PowerBI', 'Tableau'
  ];

  const languages = ['Spanish', 'English', 'French', 'German', 'Portuguese', 'Mandarin', 'Italian'];
  const languageLevels = ['Basic', 'Intermediate', 'Advanced', 'Native'];
  const weeklyHoursOptions = ['10-15 hrs/week', '15-20 hrs/week', '20-25 hrs/week', '25-30 hrs/week', 'Full-time'];

  // Validaciones de seguridad
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const validatePhone = (phone: string): boolean => {
    // Acepta formatos: +57 300 123 4567, 3001234567, etc.
    const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const validatePassword = (password: string): { valid: boolean; message?: string } => {
    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must have at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must have at least one lowercase letter' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must have at least one number' };
    }
    return { valid: true };
  };

  const sanitizeInput = (input: string): string => {
    // Elimina caracteres peligrosos para prevenir injection
    return input.replace(/[<>\"'&]/g, '').trim();
  };

  const validateGPA = (gpa: string): boolean => {
    const gpaNum = parseFloat(gpa);
    return !isNaN(gpaNum) && gpaNum >= 0 && gpaNum <= 5.0;
  };

  const validateURL = (url: string): boolean => {
    if (!url) return true; // URL es opcional
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isStep1Valid = () => {
    const nameValid = fullName.trim().length >= 3;
    const emailValid = validateEmail(email);
    const phoneValid = validatePhone(phone);
    const passwordValid = validatePassword(password).valid;
    const passwordsMatch = password === confirmPassword;
    
    return nameValid && emailValid && phoneValid && passwordValid && passwordsMatch;
  };

  const isStep2Valid = () => {
    const universityValid = university.trim() !== '';
    const majorValid = major.trim() !== '';
    const semesterValid = semester.trim() !== '' && parseInt(semester) >= 1 && parseInt(semester) <= 12;
    const gpaValid = validateGPA(gpa);
    const yearValid = graduationYear.trim() !== '';
    
    return universityValid && majorValid && semesterValid && gpaValid && yearValid;
  };

  const isStep3Valid = () => {
    const bioValid = bio.trim().length >= 20 && bio.trim().length <= 500;
    const softSkillsValid = selectedSoftSkills.length >= 3;
    const hardSkillsValid = selectedHardSkills.length >= 3;
    
    return bioValid && softSkillsValid && hardSkillsValid;
  };

  const canProceed = () => {
    if (currentStep === 1) return isStep1Valid();
    if (currentStep === 2) return isStep2Valid();
    if (currentStep === 3) return isStep3Valid();
    if (currentStep === 4) return Object.keys(selectedLanguages).length > 0 && weeklyHours !== '';
    if (currentStep === 5) return true; // Optional links
    return false;
  };

  const nextStep = () => {
    // Step-specific validations
    if (currentStep === 1) {
      if (fullName.trim().length < 3) {
        Alert.alert('Incomplete Field', 'Please enter your full name (minimum 3 characters)');
        return;
      }
      if (!validateEmail(email)) {
        Alert.alert('Invalid Email', 'Please enter a valid email (example: user@email.com)');
        return;
      }
      if (!validatePhone(phone)) {
        Alert.alert('Invalid Phone', 'Please enter a valid phone number (example: 3001234567)');
        return;
      }
      if (!password) {
        Alert.alert('Password Required', 'Please enter a password');
        return;
      }
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) {
        Alert.alert('Weak Password', passwordValidation.message || 'Invalid password');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Passwords Don\'t Match', 'Passwords do not match');
        return;
      }
    }

    if (currentStep === 2) {
      if (!university.trim()) {
        Alert.alert('Required Field', 'Please select your university');
        return;
      }
      if (!major.trim()) {
        Alert.alert('Required Field', 'Please select your major');
        return;
      }
      if (!semester.trim()) {
        Alert.alert('Required Field', 'Please select your semester');
        return;
      }
      if (!graduationYear.trim()) {
        Alert.alert('Required Field', 'Please select your graduation year');
        return;
      }
      if (gpa && !validateGPA(gpa)) {
        Alert.alert('Invalid GPA', 'Please enter a valid GPA (0.0 - 5.0)');
        return;
      }
    }

    if (currentStep === 3) {
      if (bio.trim().length < 20) {
        Alert.alert('Bio Too Short', `Your bio must be at least 20 characters. Current: ${bio.trim().length}/20`);
        return;
      }
      if (bio.trim().length > 500) {
        Alert.alert('Bio Too Long', `Your bio must be maximum 500 characters. Current: ${bio.trim().length}/500`);
        return;
      }
      if (selectedSoftSkills.length < 3) {
        Alert.alert('Skills Required', `Select at least 3 soft skills. Selected: ${selectedSoftSkills.length}/3`);
        return;
      }
      if (selectedHardSkills.length < 3) {
        Alert.alert('Skills Required', `Select at least 3 hard skills. Selected: ${selectedHardSkills.length}/3`);
        return;
      }
    }

    if (currentStep === 4) {
      if (Object.keys(selectedLanguages).length === 0) {
        Alert.alert('Languages Required', 'Please select at least one language with its level');
        return;
      }
      if (!weeklyHours.trim()) {
        Alert.alert('Availability Required', 'Please select your available hours per week');
        return;
      }
    }

    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const completeRegistration = async () => {
    // Final URL validation
    if (portfolioUrl && !validateURL(portfolioUrl)) {
      Alert.alert('Invalid URL', 'Invalid portfolio URL');
      return;
    }
    if (linkedinUrl && !validateURL(linkedinUrl)) {
      Alert.alert('Invalid URL', 'Invalid LinkedIn URL');
      return;
    }
    if (githubUrl && !validateURL(githubUrl)) {
      Alert.alert('Invalid URL', 'Invalid GitHub URL');
      return;
    }

    setLoading(true);
    try {
      // Sanitizar todos los inputs de texto
      const sanitizedName = sanitizeInput(fullName);
      const sanitizedEmail = email.trim().toLowerCase();
      const sanitizedPhone = phone.replace(/\s/g, '');
      const sanitizedBio = sanitizeInput(bio);

      // 1. Sign up the user in Supabase Auth
      console.log('Attempting to sign up user:', sanitizedEmail);
      const { error: signUpError } = await signUp(sanitizedEmail, password, 'student', {
        name: sanitizedName,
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
      console.log('User signed up successfully');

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
      console.log('Got user:', user.id);

      // 3. Create student profile in database
      const studentProfile: Omit<profileService.Profile, 'created_at' | 'updated_at' | 'points' | 'is_verified'> = {
        id: user.id,
        email: sanitizedEmail,
        name: sanitizedName,
        phone: sanitizedPhone || undefined,
        user_type: 'student',
        university: university,
        major: major,
        semester: parseInt(semester),
        graduation_year: parseInt(graduationYear),
        gpa: gpa || undefined,
        soft_skills: selectedSoftSkills,
        hard_skills: selectedHardSkills,
        language_levels: selectedLanguages,
        weekly_hours: weeklyHours,
        salary_expectation: salaryExpectation || undefined,
        portfolio_url: portfolioUrl || undefined,
        linkedin_url: linkedinUrl || undefined,
        github_url: githubUrl || undefined,
        bio: sanitizedBio || undefined,
        availability: weeklyHours,
      };

      console.log('Creating profile with data:', studentProfile);
      const { error: profileError } = await profileService.createProfile(studentProfile);

      if (profileError) {
        console.error('Profile creation error:', profileError);
        Alert.alert('Profile Creation Error', 
          'Could not save profile information. Error: ' + profileError);
        setLoading(false);
        return;
      }
      console.log('Profile created successfully');

      // Success! Navigate to main app
      Alert.alert('Success!', 'Registration completed successfully', [
        {
          text: 'OK',
          onPress: () => navigation.replace('StudentTabs'),
        },
      ]);
    } catch (error: any) {
      console.error('Registration error:', error);
      Alert.alert('Error', error.message || 'Error completing registration');
    } finally {
      setLoading(false);
    }
  };

  const toggleSoftSkill = (skill: string) => {
    if (selectedSoftSkills.includes(skill)) {
      setSelectedSoftSkills(selectedSoftSkills.filter(s => s !== skill));
    } else {
      setSelectedSoftSkills([...selectedSoftSkills, skill]);
    }
  };

  const toggleHardSkill = (skill: string) => {
    if (selectedHardSkills.includes(skill)) {
      setSelectedHardSkills(selectedHardSkills.filter(s => s !== skill));
    } else {
      setSelectedHardSkills([...selectedHardSkills, skill]);
    }
  };

  const toggleLanguage = (lang: string, level: string) => {
    setSelectedLanguages({ ...selectedLanguages, [lang]: level });
  };

  const removeLanguage = (lang: string) => {
    const newLangs = { ...selectedLanguages };
    delete newLangs[lang];
    setSelectedLanguages(newLangs);
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <Text style={styles.progressText}>Step {currentStep} of 5</Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 5) * 100}%` }]} />
      </View>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Basic Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Juan Pérez"
          value={fullName}
          onChangeText={setFullName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="juan.perez@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="+57 300 123 4567"
          value={phone}
          onChangeText={setPhone}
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
      <Text style={styles.stepTitle}>Academic Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>University *</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowUniversityModal(true)}
        >
          <Text style={[styles.selectText, !university && styles.placeholderText]}>
            {university || 'Select your university'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Major / Program *</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowMajorModal(true)}
        >
          <Text style={[styles.selectText, !major && styles.placeholderText]}>
            {major || 'Select your program'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>Semester *</Text>
          <TouchableOpacity 
            style={styles.selectInput}
            onPress={() => setShowSemesterModal(true)}
          >
            <Text style={[styles.selectText, !semester && styles.placeholderText]}>
              {semester ? `Semester ${semester}` : 'Select'}
            </Text>
            <Text style={styles.arrow}>▼</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>GPA *</Text>
          <TextInput
            style={styles.input}
            placeholder="4.5"
            value={gpa}
            onChangeText={setGpa}
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Expected Graduation Year *</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowYearModal(true)}
        >
          <Text style={[styles.selectText, !graduationYear && styles.placeholderText]}>
            {graduationYear || 'Select year'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <Modal
        visible={showUniversityModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowUniversityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select University</Text>
              <TouchableOpacity onPress={() => setShowUniversityModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={universities}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setUniversity(item);
                    setShowUniversityModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                  {university === item && <Text style={styles.modalItemCheck}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showMajorModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMajorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Program/Major</Text>
              <TouchableOpacity onPress={() => setShowMajorModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={majors}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setMajor(item);
                    setShowMajorModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                  {major === item && <Text style={styles.modalItemCheck}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showSemesterModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSemesterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Semester</Text>
              <TouchableOpacity onPress={() => setShowSemesterModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={semesters}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSemester(item);
                    setShowSemesterModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>Semester {item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showYearModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowYearModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Year</Text>
              <TouchableOpacity onPress={() => setShowYearModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={years}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setGraduationYear(item);
                    setShowYearModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>About You & Skills</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Professional Summary *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Tell us about yourself, your goals, and what makes you unique..."
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Soft Skills (Select at least 3) *</Text>
        <Text style={styles.helperText}>Communication, teamwork, leadership, etc.</Text>
        <View style={styles.skillsContainer}>
          {softSkills.map((skill) => (
            <TouchableOpacity
              key={skill}
              style={[
                styles.skillChip,
                selectedSoftSkills.includes(skill) && styles.skillChipSelected,
              ]}
              onPress={() => toggleSoftSkill(skill)}
            >
              <Text
                style={[
                  styles.skillChipText,
                  selectedSoftSkills.includes(skill) && styles.skillChipTextSelected,
                ]}
              >
                {skill}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Technical/Hard Skills (Select at least 3) *</Text>
        <Text style={styles.helperText}>Programming languages, tools, software, etc.</Text>
        <View style={styles.skillsContainer}>
          {hardSkills.map((skill) => (
            <TouchableOpacity
              key={skill}
              style={[
                styles.skillChip,
                selectedHardSkills.includes(skill) && styles.skillChipSelected,
              ]}
              onPress={() => toggleHardSkill(skill)}
            >
              <Text
                style={[
                  styles.skillChipText,
                  selectedHardSkills.includes(skill) && styles.skillChipTextSelected,
                ]}
              >
                {skill}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Languages & Availability</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Languages *</Text>
        <Text style={styles.helperText}>Add languages you speak</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowLanguageModal(true)}
        >
          <Text style={styles.addButtonText}>+ Add Language</Text>
        </TouchableOpacity>
        
        {Object.keys(selectedLanguages).length > 0 && (
          <View style={styles.languagesList}>
            {Object.entries(selectedLanguages).map(([lang, level]) => (
              <View key={lang} style={styles.languageItem}>
                <View>
                  <Text style={styles.languageName}>{lang}</Text>
                  <Text style={styles.languageLevel}>{level}</Text>
                </View>
                <TouchableOpacity onPress={() => removeLanguage(lang)}>
                  <Text style={styles.removeButton}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Weekly Availability *</Text>
        <Text style={styles.helperText}>How many hours can you work per week?</Text>
        <TouchableOpacity 
          style={styles.selectInput}
          onPress={() => setShowHoursModal(true)}
        >
          <Text style={[styles.selectText, !weeklyHours && styles.placeholderText]}>
            {weeklyHours || 'Select availability'}
          </Text>
          <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Salary Expectation (Optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., $15-20/hour or $2,000-2,500/month"
          value={salaryExpectation}
          onChangeText={setSalaryExpectation}
        />
      </View>

      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {languages.map((lang) => (
                <View key={lang}>
                  {!selectedLanguages[lang] && (
                    <>
                      <Text style={styles.languageModalTitle}>{lang}</Text>
                      <View style={styles.levelButtons}>
                        {languageLevels.map((level) => (
                          <TouchableOpacity
                            key={level}
                            style={styles.levelButton}
                            onPress={() => {
                              toggleLanguage(lang, level);
                              setShowLanguageModal(false);
                            }}
                          >
                            <Text style={styles.levelButtonText}>{level}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}
                </View>
              ))}
            </ScrollView>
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
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Availability</Text>
              <TouchableOpacity onPress={() => setShowHoursModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={weeklyHoursOptions}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setWeeklyHours(item);
                    setShowHoursModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Professional Links (Optional)</Text>
      <Text style={styles.optionalText}>
        Help companies learn more about your work
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Portfolio Website</Text>
        <TextInput
          style={styles.input}
          placeholder="https://yourportfolio.com"
          value={portfolioUrl}
          onChangeText={setPortfolioUrl}
          keyboardType="url"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>LinkedIn Profile</Text>
        <TextInput
          style={styles.input}
          placeholder="https://linkedin.com/in/yourname"
          value={linkedinUrl}
          onChangeText={setLinkedinUrl}
          keyboardType="url"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>GitHub Profile</Text>
        <TextInput
          style={styles.input}
          placeholder="https://github.com/yourusername"
          value={githubUrl}
          onChangeText={setGithubUrl}
          keyboardType="url"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoIcon}>💡</Text>
        <Text style={styles.infoText}>
          Adding professional links increases your visibility to employers!
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>💼</Text>
        </View>
        <Text style={styles.logoText}>Business Solution</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.tabText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
          <Text style={[styles.tabText, styles.activeTabText]}>Register</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.registrationTitle}>Student Registration</Text>
      {renderProgressBar()}

      <ScrollView style={styles.scrollView}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderStep5()}
      </ScrollView>

      <View style={styles.navigationButtons}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={prevStep}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }} />
        {currentStep < 5 ? (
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
  row: {
    flexDirection: 'row',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  skillChip: {
    backgroundColor: Colors.gray100,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skillChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  skillChipText: {
    fontSize: 13,
    color: Colors.textPrimary,
  },
  skillChipTextSelected: {
    color: Colors.surface,
  },
  optionalText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.gray50,
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    backgroundColor: Colors.gray50,
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: Colors.gray100,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  languagesList: {
    marginTop: 12,
  },
  languageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  languageName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  languageLevel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    fontSize: 20,
    color: Colors.error,
    padding: 4,
  },
  languageModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    padding: 16,
    paddingBottom: 8,
    color: Colors.textPrimary,
  },
  levelButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  levelButton: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  levelButtonText: {
    fontSize: 13,
    color: Colors.textPrimary,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.infoLight,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.info,
    marginTop: 20,
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.info,
    lineHeight: 20,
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
    maxHeight: '70%',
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
