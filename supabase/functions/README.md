# Supabase Edge Functions Setup

Este directorio contiene las Edge Functions de Supabase para manejar Stripe.

## Funciones Disponibles

### 1. create-checkout-session
Crea una sesión de checkout de Stripe para procesar pagos.

### 2. create-portal-session
Crea una sesión del portal de cliente de Stripe para gestionar suscripciones.

### 3. cancel-subscription
Cancela una suscripción al final del período actual.

### 4. stripe-webhook
Webhook para recibir eventos de Stripe y actualizar la base de datos.

## Despliegue

### Prerequisitos
```bash
# Instalar Supabase CLI
npm install -g supabase

# Login a Supabase
supabase login
```

### Vincular tu proyecto
```bash
supabase link --project-ref <tu-project-ref>
```

### Configurar variables de entorno
En Supabase Dashboard > Edge Functions > Secrets, agrega:
- `STRIPE_SECRET_KEY`: Tu clave secreta de Stripe
- `STRIPE_WEBHOOK_SECRET`: El secreto del webhook de Stripe
- `SUPABASE_URL`: URL de tu proyecto Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: La service role key

### Desplegar funciones
```bash
# Desplegar todas las funciones
supabase functions deploy create-checkout-session
supabase functions deploy create-portal-session
supabase functions deploy cancel-subscription
supabase functions deploy stripe-webhook
```

## Configurar Webhook en Stripe

1. Ve a Stripe Dashboard > Developers > Webhooks
2. Click "Add endpoint"
3. URL: `https://<tu-project-ref>.supabase.co/functions/v1/stripe-webhook`
4. Eventos a escuchar:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. Copia el "Signing secret" y agrégalo como `STRIPE_WEBHOOK_SECRET`

## Configurar Precios en Stripe

Crea los siguientes productos con precios recurrentes en Stripe:

### Para Estudiantes
- **Premium**: $9.99/mes
  - En Metadata agregar: `plan_type: premium`
- **Pro**: $19.99/mes
  - En Metadata agregar: `plan_type: pro`

### Para Empresas
- **Business**: $49.99/mes
  - En Metadata agregar: `plan_type: business`
- **Enterprise**: $149.99/mes
  - En Metadata agregar: `plan_type: enterprise`

Copia los Price IDs y agrégalos en `src/services/stripeService.ts`

## Testing Local

```bash
# Ejecutar función localmente
supabase functions serve create-checkout-session --env-file .env.local

# Probar con curl
curl -i --location --request POST 'http://localhost:54321/functions/v1/create-checkout-session' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{"priceId":"price_xxx","userId":"uuid","userEmail":"test@example.com"}'
```
