import { supabase } from './supabase';

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  priceId: string; // Stripe Price ID
}

// Planes para estudiantes
export const studentPlans: SubscriptionPlan[] = [
  {
    id: 'premium',
    name: 'Premium',
    price: 9.99,
    currency: 'usd',
    interval: 'month',
    priceId: 'price_student_premium_monthly', // Reemplazar con tu Price ID de Stripe
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19.99,
    currency: 'usd',
    interval: 'month',
    priceId: 'price_student_pro_monthly', // Reemplazar con tu Price ID de Stripe
  },
];

// Planes para empresas
export const companyPlans: SubscriptionPlan[] = [
  {
    id: 'business',
    name: 'Business',
    price: 49.99,
    currency: 'usd',
    interval: 'month',
    priceId: 'price_company_business_monthly', // Reemplazar con tu Price ID de Stripe
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 149.99,
    currency: 'usd',
    interval: 'month',
    priceId: 'price_company_enterprise_monthly', // Reemplazar con tu Price ID de Stripe
  },
];

class StripeService {
  private publishableKey: string;

  constructor() {
    this.publishableKey = STRIPE_PUBLISHABLE_KEY;
  }

  // Crear sesión de checkout
  async createCheckoutSession(priceId: string, userId: string): Promise<{ url: string }> {
    try {
      // Llamar a tu función serverless de Supabase/Edge Function
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: { priceId, userId },
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  }

  // Crear portal de gestión de suscripción
  async createCustomerPortalSession(customerId: string): Promise<{ url: string }> {
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session', {
        body: { customerId },
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating portal session:', error);
      throw error;
    }
  }

  // Obtener estado de suscripción del usuario
  async getSubscriptionStatus(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching subscription:', error);
      return null;
    }
  }

  // Cancelar suscripción
  async cancelSubscription(subscriptionId: string): Promise<void> {
    try {
      const { error } = await supabase.functions.invoke('cancel-subscription', {
        body: { subscriptionId },
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }
}

export const stripeService = new StripeService();
