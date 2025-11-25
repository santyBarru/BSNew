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
  jobPostings?: string;
}

const companyPlans: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 'Gratis',
    period: '',
    icon: '🏢',
    color: Colors.gray400,
    jobPostings: '1 publicación activa',
    features: [
      '1 oferta de trabajo activa',
      'Acceso a perfiles básicos',
      'Hasta 10 aplicaciones/mes',
      'Búsqueda estándar',
      'Notificaciones por email',
      'Panel básico de estadísticas',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: '$49.99',
    period: '/mes',
    icon: '🚀',
    color: Colors.primary,
    recommended: true,
    jobPostings: '5 publicaciones activas',
    features: [
      '5 ofertas de trabajo activas',
      'Acceso a todos los perfiles',
      'Aplicaciones ilimitadas',
      'Búsqueda avanzada con filtros',
      'Perfil de empresa destacado',
      'Badge "Empresa Verificada"',
      'Notificaciones en tiempo real',
      'Analíticas detalladas',
      'AI Matching de candidatos',
      'Soporte prioritario',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '$149.99',
    period: '/mes',
    icon: '👑',
    color: Colors.accent,
    jobPostings: 'Publicaciones ilimitadas',
    features: [
      'Todo lo de Business +',
      'Ofertas de trabajo ilimitadas',
      'Publicaciones destacadas prioritarias',
      'Acceso anticipado a nuevos talentos',
      'Múltiples usuarios/reclutadores',
      'Página de empresa personalizada',
      'Video presentaciones',
      'Eventos de reclutamiento virtuales',
      'API para integración con ATS',
      'Dashboard avanzado con IA',
      'Consultor dedicado',
      'Soporte 24/7',
      'Reportes personalizados',
    ],
  },
];

export default function SubscriptionsScreen({ navigation }: any) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (planId: string) => {
    if (planId === 'starter') {
      Alert.alert('Plan Starter', 'Ya estás usando el plan Starter gratuito.');
      return;
    }

    Alert.alert(
      'Suscripción Empresarial',
      `¿Deseas suscribirte al plan ${companyPlans.find(p => p.id === planId)?.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: () => {
            // Aquí iría la integración con el sistema de pagos
            Alert.alert('Próximamente', 'La integración de pagos estará disponible pronto. Contacta a ventas para más información.');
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
        <Text style={styles.headerTitle}>Planes Empresariales</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroIcon}>💼</Text>
          <Text style={styles.heroTitle}>Encuentra el Mejor Talento</Text>
          <Text style={styles.heroSubtitle}>
            Planes diseñados para empresas que buscan contratar a los mejores estudiantes
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {companyPlans.map((plan, index) => (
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
                  <Text style={styles.recommendedText}>RECOMENDADO</Text>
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

              {plan.jobPostings && (
                <View style={styles.jobPostingsBadge}>
                  <Text style={styles.jobPostingsText}>📋 {plan.jobPostings}</Text>
                </View>
              )}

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
                  {plan.id === 'starter' ? 'Plan Actual' : 'Seleccionar Plan'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Benefits Section */}
        <View style={styles.benefitsSection}>
          <Text style={styles.benefitsTitle}>✨ Ventajas para tu Empresa</Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>🎯</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Matching Inteligente</Text>
                <Text style={styles.benefitText}>
                  Nuestra IA conecta tu empresa con los candidatos más adecuados
                </Text>
              </View>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>⚡</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Contratación Rápida</Text>
                <Text style={styles.benefitText}>
                  Reduce el tiempo de contratación en un 60% promedio
                </Text>
              </View>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>📊</Text>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Analíticas Potentes</Text>
                <Text style={styles.benefitText}>
                  Dashboard completo para seguimiento de aplicaciones y métricas
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <Text style={styles.faqTitle}>💡 Información Importante</Text>
          <Text style={styles.faqText}>
            • Facturación mensual flexible{'\n'}
            • Soporte empresarial incluido{'\n'}
            • Sin compromiso de permanencia{'\n'}
            • Cambio de plan en cualquier momento{'\n'}
            • Garantía de satisfacción 30 días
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
    marginBottom: Spacing.md,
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
  jobPostingsBadge: {
    backgroundColor: Colors.primaryLight,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  jobPostingsText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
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
  benefitsSection: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  benefitsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  benefitsList: {
    gap: Spacing.lg,
  },
  benefitItem: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  benefitIcon: {
    fontSize: 32,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  benefitText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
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
