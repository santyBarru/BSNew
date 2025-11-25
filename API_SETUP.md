# 🚀 Configuración de APIs - Student Job Finder

Este documento explica cómo configurar las 3 APIs integradas en la aplicación.

## 📋 Resumen de APIs

1. **Stripe** - Pagos y suscripciones
2. **Expo Notifications (Firebase Cloud Messaging)** - Notificaciones push
3. **Google Gemini AI** - Asistente de IA

---

## 1️⃣ Stripe - Sistema de Pagos

### Paso 1: Crear cuenta de Stripe
1. Ve a [stripe.com](https://stripe.com) y crea una cuenta
2. Activa el modo de prueba (Test Mode)

### Paso 2: Obtener las claves de API
1. Ve a Developers > API Keys
2. Copia:
   - **Publishable key** (empieza con `pk_test_`)
   - **Secret key** (empieza con `sk_test_`)

### Paso 3: Crear productos y precios

#### Para Estudiantes:
1. Ve a Products > Add Product
2. Crea "Premium Plan"
   - Precio: $9.99 USD
   - Recurrente: Mensual
   - En Metadata agregar: `plan_type: premium`
   - Copia el **Price ID** (empieza con `price_`)

3. Crea "Pro Plan"
   - Precio: $19.99 USD
   - Recurrente: Mensual
   - En Metadata agregar: `plan_type: pro`
   - Copia el **Price ID**

#### Para Empresas:
1. Crea "Business Plan"
   - Precio: $49.99 USD
   - Recurrente: Mensual
   - En Metadata agregar: `plan_type: business`
   - Copia el **Price ID**

2. Crea "Enterprise Plan"
   - Precio: $149.99 USD
   - Recurrente: Mensual
   - En Metadata agregar: `plan_type: enterprise`
   - Copia el **Price ID**

### Paso 4: Actualizar stripeService.ts
Abre `src/services/stripeService.ts` y reemplaza los Price IDs:
```typescript
const STUDENT_PLANS = {
  premium: 'price_TU_PRICE_ID_PREMIUM',
  pro: 'price_TU_PRICE_ID_PRO',
};

const COMPANY_PLANS = {
  business: 'price_TU_PRICE_ID_BUSINESS',
  enterprise: 'price_TU_PRICE_ID_ENTERPRISE',
};
```

### Paso 5: Configurar Supabase Edge Functions
Ver instrucciones detalladas en `supabase/functions/README.md`

---

## 2️⃣ Expo Notifications - Push Notifications

### Paso 1: Configurar Firebase (opcional para producción)
Para desarrollo, Expo Notifications funciona sin Firebase. Para producción:

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Crea un nuevo proyecto
3. Agrega una app Android y/o iOS
4. Descarga `google-services.json` (Android) o `GoogleService-Info.plist` (iOS)

### Paso 2: Obtener credenciales
1. Project Settings > Cloud Messaging
2. Copia:
   - **API Key**
   - **Auth Domain**
   - **Project ID**
   - **Sender ID**

### Paso 3: Ya está instalado ✅
El paquete `expo-notifications` ya está instalado y configurado en:
- `src/services/notificationService.ts`

### Paso 4: Probar notificaciones
```typescript
import { registerForPushNotifications } from './services/notificationService';

// Registrar dispositivo para notificaciones
await registerForPushNotifications();
```

---

## 3️⃣ Google Gemini AI - Asistente de IA

### Paso 1: Obtener API Key
1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click en "Get API Key"
3. Crea una nueva API key
4. Copia la clave (empieza con `AIza`)

### Paso 2: Ya está configurado ✅
El servicio está listo en `src/services/geminiService.ts`

### Paso 3: Uso en la app
```typescript
import { sendMessageToGemini, getCareerAdvice } from './services/geminiService';

// Chat general
const response = await sendMessageToGemini('¿Cómo mejorar mi CV?');

// Consejo de carrera
const advice = await getCareerAdvice('Computer Science', ['React', 'Node.js']);
```

---

## 🔧 Configuración del archivo .env

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Supabase
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key

# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_tu_publishable_key
STRIPE_SECRET_KEY=sk_test_tu_secret_key

# Firebase (Opcional)
FIREBASE_API_KEY=tu-firebase-api-key
FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
FIREBASE_PROJECT_ID=tu-proyecto-id
FIREBASE_SENDER_ID=tu-sender-id

# Gemini AI
GEMINI_API_KEY=AIza-tu-api-key
```

---

## 📊 Base de Datos - Actualización requerida

Ejecuta el siguiente SQL en Supabase SQL Editor:

```sql
-- Agregar columna para push tokens
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS push_token TEXT;

-- Crear tabla de suscripciones
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('free', 'premium', 'pro', 'starter', 'business', 'enterprise')),
  status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'incomplete', 'trialing')),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Users can view their own subscription"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscription"
  ON public.subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription"
  ON public.subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

-- Índices
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON public.subscriptions(stripe_customer_id);
```

O simplemente ejecuta todo el archivo `supabase_schema.sql` actualizado.

---

## ✅ Checklist de Integración

### Stripe
- [ ] Cuenta de Stripe creada
- [ ] Claves de API copiadas
- [ ] Productos y precios creados con metadata
- [ ] Price IDs actualizados en stripeService.ts
- [ ] Edge Functions desplegadas en Supabase
- [ ] Webhook configurado en Stripe
- [ ] Tabla subscriptions creada

### Expo Notifications
- [ ] Paquete expo-notifications instalado ✅
- [ ] notificationService.ts configurado ✅
- [ ] Firebase configurado (opcional para producción)
- [ ] Columna push_token agregada a profiles
- [ ] Prueba de notificación local exitosa

### Gemini AI
- [ ] API Key obtenida de Google AI Studio
- [ ] GEMINI_API_KEY agregada al .env
- [ ] geminiService.ts configurado ✅
- [ ] Prueba de chat exitosa

### General
- [ ] Archivo .env creado con todas las claves
- [ ] babel.config.js configurado para react-native-dotenv ✅
- [ ] env.d.ts creado para tipos TypeScript ✅
- [ ] Base de datos actualizada con nuevas tablas
- [ ] App reiniciada después de cambios en .env

---

## 🧪 Testing

### Probar Stripe (Modo Test)
Usa estas tarjetas de prueba:
- **Éxito**: 4242 4242 4242 4242
- **Fallo**: 4000 0000 0000 0002
- Fecha: Cualquier fecha futura
- CVC: Cualquier 3 dígitos
- ZIP: Cualquier 5 dígitos

### Probar Notificaciones
```typescript
import { sendLocalNotification } from './services/notificationService';

await sendLocalNotification(
  'Prueba',
  'Esta es una notificación de prueba'
);
```

### Probar Gemini AI
```typescript
import { sendMessageToGemini } from './services/geminiService';

const response = await sendMessageToGemini('Hola, ¿cómo puedes ayudarme?');
console.log(response);
```

---

## 🆘 Troubleshooting

### Error: "Cannot find module '@env'"
- Reinicia Metro bundler: `npm start -- --reset-cache`
- Verifica que babel.config.js incluya react-native-dotenv

### Error: Stripe checkout no funciona
- Verifica que las Edge Functions estén desplegadas
- Revisa los logs en Supabase Dashboard > Edge Functions
- Confirma que los Price IDs sean correctos

### Error: Notificaciones no llegan
- En iOS: Prueba en dispositivo físico (no simulador)
- Verifica permisos de notificaciones
- Revisa que el push_token se guardó en la base de datos

### Error: Gemini no responde
- Verifica que la API Key sea válida
- Revisa límites de uso en Google AI Studio
- Confirma que GEMINI_API_KEY esté en .env

---

## 📱 Reiniciar la App

Después de configurar las APIs:

```bash
# Limpiar cache
npm start -- --reset-cache

# O presiona en la terminal:
# r - reload
# shift + r - clear cache and reload
```

---

## 🎉 ¡Listo!

Todas las APIs están integradas y listas para usar. Las funcionalidades disponibles son:

✅ **Suscripciones**: Los usuarios pueden comprar planes Premium/Pro (estudiantes) o Business/Enterprise (empresas)
✅ **Notificaciones Push**: Se envían al aplicar a trabajos, agendar entrevistas, cambiar estado
✅ **Asistente IA**: Ayuda con CVs, consejos de carrera, preparación de entrevistas

Para más detalles técnicos, revisa los archivos:
- `src/services/stripeService.ts`
- `src/services/notificationService.ts`
- `src/services/geminiService.ts`
- `supabase/functions/README.md`
