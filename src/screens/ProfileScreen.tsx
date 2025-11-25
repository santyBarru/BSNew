import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import * as profileService from '../services/profileService';
import Colors from '../utils/colors';

export default function ProfileScreen({ navigation }: any) {
  const { user, profile, signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [website, setWebsite] = useState(profile?.website || '');
  
  // Student specific
  const [university, setUniversity] = useState(profile?.university || '');
  const [major, setMajor] = useState(profile?.major || '');
  const [gpa, setGpa] = useState(profile?.gpa || '');
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url || '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedin_url || '');
  const [githubUrl, setGithubUrl] = useState(profile?.github_url || '');
  const [weeklyHours, setWeeklyHours] = useState(profile?.weekly_hours || '');
  const [salaryExpectation, setSalaryExpectation] = useState(profile?.salary_expectation || '');
  
  // Company specific
  const [industry, setIndustry] = useState(profile?.industry || '');
  const [companySize, setCompanySize] = useState(profile?.company_size || '');
  const [companyDescription, setCompanyDescription] = useState(profile?.company_description || '');

  const isStudent = profile?.user_type === 'student';

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setPhone(profile.phone || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setWebsite(profile.website || '');
      
      if (isStudent) {
        setUniversity(profile.university || '');
        setMajor(profile.major || '');
        setGpa(profile.gpa || '');
        setPortfolioUrl(profile.portfolio_url || '');
        setLinkedinUrl(profile.linkedin_url || '');
        setGithubUrl(profile.github_url || '');
        setWeeklyHours(profile.weekly_hours || '');
        setSalaryExpectation(profile.salary_expectation || '');
      } else {
        setIndustry(profile.industry || '');
        setCompanySize(profile.company_size || '');
        setCompanyDescription(profile.company_description || '');
      }
    }
  }, [profile]);

  const handleSave = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      const updates: Partial<profileService.Profile> = {
        name,
        phone,
        bio,
        location,
        website,
      };

      if (isStudent) {
        Object.assign(updates, {
          university,
          major,
          gpa,
          portfolio_url: portfolioUrl,
          linkedin_url: linkedinUrl,
          github_url: githubUrl,
          weekly_hours: weeklyHours,
          salary_expectation: salaryExpectation,
        });
      } else {
        Object.assign(updates, {
          industry,
          company_size: companySize,
          company_description: companyDescription,
        });
      }

      const { error } = await profileService.updateProfile(profile.id, updates);

      if (error) {
        Alert.alert('Error', error);
        return;
      }

      Alert.alert('¡Éxito!', 'Perfil actualizado correctamente');
      setIsEditing(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        }
      ]
    );
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi Perfil</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name?.[0] || '?'}</Text>
          </View>
          <Text style={styles.userName}>{profile.name}</Text>
          <Text style={styles.userEmail}>{profile.email}</Text>
          <View style={styles.userTypeBadge}>
            <Text style={styles.userTypeText}>
              {isStudent ? '🎓 Estudiante' : '🏢 Empresa'}
            </Text>
          </View>
        </View>

        {/* Edit Button */}
        {!isEditing && (
          <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
            <Text style={styles.editButtonText}>✏️ Editar Perfil</Text>
          </TouchableOpacity>
        )}

        {/* Form */}
        <View style={styles.form}>
          {/* Basic Information */}
          <Text style={styles.sectionTitle}>Información Básica</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre Completo</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Tu nombre"
              />
            ) : (
              <Text style={styles.valueText}>{name || 'No especificado'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Teléfono</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+57 300 123 4567"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.valueText}>{phone || 'No especificado'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ubicación</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="Ciudad, País"
              />
            ) : (
              <Text style={styles.valueText}>{location || 'No especificado'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            {isEditing ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={bio}
                onChangeText={setBio}
                placeholder="Cuéntanos sobre ti..."
                multiline
                numberOfLines={4}
              />
            ) : (
              <Text style={styles.valueText}>{bio || 'No especificado'}</Text>
            )}
          </View>

          {/* Student Specific Fields */}
          {isStudent && (
            <>
              <Text style={styles.sectionTitle}>Información Académica</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Universidad</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={university}
                    onChangeText={setUniversity}
                    placeholder="Tu universidad"
                  />
                ) : (
                  <Text style={styles.valueText}>{university || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Carrera</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={major}
                    onChangeText={setMajor}
                    placeholder="Tu carrera"
                  />
                ) : (
                  <Text style={styles.valueText}>{major || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>GPA</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={gpa}
                    onChangeText={setGpa}
                    placeholder="4.5"
                    keyboardType="decimal-pad"
                  />
                ) : (
                  <Text style={styles.valueText}>{gpa || 'No especificado'}</Text>
                )}
              </View>

              <Text style={styles.sectionTitle}>Disponibilidad</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Horas Semanales</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={weeklyHours}
                    onChangeText={setWeeklyHours}
                    placeholder="20-25 hrs/week"
                  />
                ) : (
                  <Text style={styles.valueText}>{weeklyHours || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Expectativa Salarial</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={salaryExpectation}
                    onChangeText={setSalaryExpectation}
                    placeholder="$15-20/hour"
                  />
                ) : (
                  <Text style={styles.valueText}>{salaryExpectation || 'No especificado'}</Text>
                )}
              </View>

              <Text style={styles.sectionTitle}>Enlaces Profesionales</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Portfolio</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={portfolioUrl}
                    onChangeText={setPortfolioUrl}
                    placeholder="https://tu-portfolio.com"
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={styles.valueText}>{portfolioUrl || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>LinkedIn</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={linkedinUrl}
                    onChangeText={setLinkedinUrl}
                    placeholder="https://linkedin.com/in/tu-perfil"
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={styles.valueText}>{linkedinUrl || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>GitHub</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={githubUrl}
                    onChangeText={setGithubUrl}
                    placeholder="https://github.com/tu-usuario"
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={styles.valueText}>{githubUrl || 'No especificado'}</Text>
                )}
              </View>
            </>
          )}

          {/* Company Specific Fields */}
          {!isStudent && (
            <>
              <Text style={styles.sectionTitle}>Información de la Empresa</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Industria</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={industry}
                    onChangeText={setIndustry}
                    placeholder="Tecnología, Salud, etc."
                  />
                ) : (
                  <Text style={styles.valueText}>{industry || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tamaño de la Empresa</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={companySize}
                    onChangeText={setCompanySize}
                    placeholder="1-10, 11-50, 51-200, etc."
                  />
                ) : (
                  <Text style={styles.valueText}>{companySize || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Descripción de la Empresa</Text>
                {isEditing ? (
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={companyDescription}
                    onChangeText={setCompanyDescription}
                    placeholder="Describe tu empresa..."
                    multiline
                    numberOfLines={4}
                  />
                ) : (
                  <Text style={styles.valueText}>{companyDescription || 'No especificado'}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Sitio Web</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.input}
                    value={website}
                    onChangeText={setWebsite}
                    placeholder="https://tu-empresa.com"
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={styles.valueText}>{website || 'No especificado'}</Text>
                )}
              </View>
            </>
          )}
        </View>

        {/* Save/Cancel Buttons */}
        {isEditing && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setIsEditing(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.saveButton, loading && styles.disabledButton]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.surface} />
              ) : (
                <Text style={styles.saveButtonText}>Guardar Cambios</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: Colors.error,
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  avatarSection: {
    backgroundColor: Colors.surface,
    alignItems: 'center',
    paddingVertical: 40,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarText: {
    fontSize: 44,
    fontWeight: '700',
    color: Colors.surface,
  },
  userName: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 6,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  userEmail: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 14,
    letterSpacing: 0.2,
  },
  userTypeBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  userTypeText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.3,
  },
  editButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  editButtonText: {
    color: Colors.surface,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  form: {
    backgroundColor: Colors.surface,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 16,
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
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.textPrimary,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  valueText: {
    fontSize: 16,
    color: Colors.textSecondary,
    padding: 15,
    backgroundColor: Colors.gray50,
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

