import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../utils/colors';
import { Shadows, BorderRadius, Spacing } from '../../utils/typography';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  recommended?: boolean;
  color: string;
  icon: string;
}

const studentPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Básico',
    price: 'Gratis',
    period: '',
    icon: '🎓',
    color: Colors.gray400,
    features: [
      'Hasta 5 aplicaciones por mes',
      'Acceso a ofertas básicas',
      'Perfil estándar',
      'Notificaciones básicas',
      'Búsqueda simple',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$9.99',
    period: '/mes',
    icon: '⭐',
    color: Colors.primary,
    recommended: true,
    features: [
      'Aplicaciones ilimitadas',
      'Acceso prioritario a ofertas',
      'Perfil destacado',
      'AI Career Assistant avanzado',
      'Notificaciones instantáneas',
      'Estadísticas de aplicaciones',
      'Badge "Premium" visible',
      'Soporte prioritario',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19.99',
    period: '/mes',
    icon: '💎',
    color: Colors.accent,
    features: [
      'Todo lo de Premium +',
      'Consultoría de CV personalizada',
      'Preparación para entrevistas con IA',
      'Matching automático diario',
      'Recomendaciones exclusivas',
      'Networking con recruiters',
      'Certificado de verificación',
      'Acceso a webinars exclusivos',
      'Portfolio profesional mejorado',
      'Soporte 24/7',
    ],
  },
];

export default function SubscriptionsScreen({ navigation }: any) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (planId: string) => {
    if (planId === 'free') {
      Alert.alert('Plan Básico', 'Ya estás usando el plan básico gratuito.');
      return;
    }

    Alert.alert(
      'Suscripción',
      `¿Deseas suscribirte al plan ${studentPlans.find(p => p.id === planId)?.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: () => {
            // Aquí iría la integración con el sistema de pagos
            Alert.alert('Próximamente', 'La integración de pagos estará disponible pronto.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Suscripciones</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroIcon}>🚀</Text>
          <Text style={styles.heroTitle}>Impulsa tu Carrera</Text>
          <Text style={styles.heroSubtitle}>
            Elige el plan perfecto para alcanzar tus objetivos profesionales
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {studentPlans.map((plan, index) => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                plan.recommended && styles.recommendedCard,
                selectedPlan === plan.id && styles.selectedCard,
              ]}
              onPress={() => setSelectedPlan(plan.id)}
              activeOpacity={0.8}
            >
              {plan.recommended && (
                <View style={styles.recommendedBadge}>
                  <Text style={styles.recommendedText}>MÁS POPULAR</Text>
                </View>
              )}

              <View style={styles.planHeader}>
                <Text style={styles.planIcon}>{plan.icon}</Text>
                <Text style={styles.planName}>{plan.name}</Text>
              </View>

              <View style={styles.priceSection}>
                <Text style={[styles.price, { color: plan.color }]}>{plan.price}</Text>
                {plan.period && <Text style={styles.period}>{plan.period}</Text>}
              </View>

              <View style={styles.featuresSection}>
                {plan.features.map((feature, idx) => (
                  <View key={idx} style={styles.featureRow}>
                    <Text style={styles.checkIcon}>✓</Text>
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.selectButton,
                  plan.recommended && styles.selectButtonRecommended,
                  { borderColor: plan.color },
                ]}
                onPress={() => handleSelectPlan(plan.id)}
              >
                <Text
                  style={[
                    styles.selectButtonText,
                    plan.recommended && styles.selectButtonTextRecommended,
                  ]}
                >
                  {plan.id === 'free' ? 'Plan Actual' : 'Seleccionar Plan'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <Text style={styles.faqTitle}>💡 ¿Tienes preguntas?</Text>
          <Text style={styles.faqText}>
            • Puedes cancelar tu suscripción en cualquier momento{'\n'}
            • Los pagos se procesan de forma segura{'\n'}
            • Acceso inmediato a todas las funciones{'\n'}
            • Soporte disponible para cualquier duda
          </Text>
        </View>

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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: Spacing.sm,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  content: {
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  heroIcon: {
    fontSize: 60,
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  plansContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    position: 'relative',
    ...Shadows.md,
  },
  recommendedCard: {
    borderColor: Colors.primary,
    borderWidth: 3,
    transform: [{ scale: 1.02 }],
  },
  selectedCard: {
    borderColor: Colors.success,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -12,
    right: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    ...Shadows.lg,
  },
  recommendedText: {
    color: Colors.surface,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  planIcon: {
    fontSize: 50,
    marginBottom: Spacing.sm,
  },
  planName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  price: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
  },
  period: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginLeft: 4,
    marginTop: 10,
  },
  featuresSection: {
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkIcon: {
    fontSize: 16,
    color: Colors.success,
    marginRight: Spacing.sm,
    fontWeight: '700',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  selectButton: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  selectButtonRecommended: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  selectButtonTextRecommended: {
    color: Colors.surface,
  },
  faqSection: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.info + '30',
  },
  faqTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  faqText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
});
