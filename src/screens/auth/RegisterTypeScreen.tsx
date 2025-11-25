import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import Colors from '../../utils/colors';

export default function RegisterTypeScreen({ navigation }: any) {
  return (
    <ScrollView style={styles.container}>
      {/* Logo */}
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoIcon}>🎓</Text>
        </View>
        <Text style={styles.logoText}>Student Job Finder</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity style={styles.tab} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.tabText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
          <Text style={[styles.tabText, styles.activeTabText]}>Register</Text>
        </TouchableOpacity>
      </View>

      {/* Title */}
      <Text style={styles.title}>Choose Your Account Type</Text>
      <Text style={styles.subtitle}>Select the option that best describes you</Text>

      {/* Account Type Cards */}
      <View style={styles.cardsContainer}>
        {/* Student Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('StudentRegister')}
        >
          <View style={[styles.cardImage, { backgroundColor: '#4a5568' }]}>
            <Text style={styles.cardIcon}>🎓</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Student</Text>
            <Text style={styles.cardDescription}>
              Looking for part-time jobs, internships, or freelance opportunities that fit your
              schedule and help build your career.
            </Text>
            <View style={styles.featureList}>
              <Text style={styles.feature}>• Find flexible jobs</Text>
              <Text style={styles.feature}>• Build your portfolio</Text>
              <Text style={styles.feature}>• Gain real experience</Text>
            </View>
            <View style={styles.cardButton}>
              <Text style={styles.cardButtonText}>Register as Student</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Company Card */}
        <TouchableOpacity 
          style={styles.card}
          onPress={() => navigation.navigate('CompanyRegister')}
        >
          <View style={[styles.cardImage, { backgroundColor: '#8b7355' }]}>
            <Text style={styles.cardIcon}>💼</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Company</Text>
            <Text style={styles.cardDescription}>
              Connect with talented students and recent graduates. Post job opportunities and find
              candidates who match your needs.
            </Text>
            <View style={styles.featureList}>
              <Text style={styles.feature}>• Post job listings</Text>
              <Text style={styles.feature}>• Access student talent pool</Text>
              <Text style={styles.feature}>• Build your team</Text>
            </View>
            <View style={styles.cardButton}>
              <Text style={styles.cardButtonText}>Register as Company</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
    paddingBottom: 20,
  },
  logoCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  logoIcon: {
    fontSize: 25,
  },
  logoText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 30,
    backgroundColor: Colors.gray100,
    borderRadius: 25,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 20,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  cardsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  cardImage: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 50,
  },
  cardContent: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  cardDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  featureList: {
    marginBottom: 16,
  },
  feature: {
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  cardButton: {
    backgroundColor: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cardButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.surface,
  },
});
