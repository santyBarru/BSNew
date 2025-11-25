# 💬 Sistema de Mensajería - Chat en Tiempo Real

## ✅ Sistema Completado

### Tablas Creadas en Supabase:

1. **`conversations`** - Gestiona conversaciones entre dos usuarios
   - `id` - UUID único de la conversación
   - `participant1_id` y `participant2_id` - IDs de los participantes
   - `last_message_at` - Timestamp del último mensaje
   - UNIQUE constraint: Solo una conversación por par de usuarios
   - CHECK constraint: participant1_id siempre menor que participant2_id

2. **`messages`** - Mensajes individuales dentro de conversaciones
   - `id` - UUID único del mensaje
   - `conversation_id` - Referencia a la conversación
   - `sender_id` - Usuario que envió el mensaje
   - `content` - Texto del mensaje
   - `is_read` - Estado de lectura
   - `created_at` - Timestamp de envío

3. **Vista: `conversations_with_details`**
   - JOIN de conversations con profiles
   - Incluye último mensaje y contador de no leídos
   - Filtra por usuario autenticado

### Funcionalidades Implementadas:

✅ **Crear o Recuperar Conversación**
- Una conversación por cada par de usuarios
- Se crea automáticamente al enviar primer mensaje

✅ **Mensajería en Tiempo Real**
- WebSocket subscriptions con Supabase Realtime
- Los mensajes aparecen instantáneamente
- Actualización automática de lista de conversaciones

✅ **Estados de Lectura**
- Mensajes marcados como leídos al abrir chat
- Contador de mensajes no leídos
- Badge visual en lista de conversaciones

✅ **UI Completa**
- `ConversationsScreen` - Lista de chats
- `ChatScreen` - Conversación individual
- `ContactButton` - Componente reutilizable

---

## 🔧 Servicios Disponibles

### `messageService.ts`

```typescript
// Obtener o crear conversación
getOrCreateConversation(userId1, userId2)
  → Devuelve conversación existente o crea nueva

// Obtener todas las conversaciones de un usuario
getUserConversations(userId)
  → Lista con detalles y último mensaje

// Obtener mensajes de una conversación
getConversationMessages(conversationId)
  → Array de mensajes ordenados cronológicamente

// Enviar mensaje
sendMessage(conversationId, senderId, content)
  → Crea nuevo mensaje y actualiza conversación

// Marcar como leídos
markMessagesAsRead(conversationId, userId)
  → Marca mensajes no leídos del otro usuario

// Contador de no leídos
getUnreadCount(userId)
  → Total de mensajes no leídos del usuario

// Suscripción en tiempo real - mensajes
subscribeToMessages(conversationId, callback)
  → Escucha nuevos mensajes en conversación específica

// Suscripción en tiempo real - conversaciones
subscribeToConversations(userId, callback)
  → Escucha cambios en conversaciones del usuario

// Eliminar conversación
deleteConversation(conversationId)
  → Borra conversación y todos sus mensajes
```

---

## 📱 Pantallas Creadas

### `ConversationsScreen.tsx`
**Ruta:** `Conversations`

**Características:**
- Lista de todas las conversaciones del usuario
- Búsqueda en tiempo real por nombre
- Badge de mensajes no leídos
- Avatar con indicador de tipo (🏢 empresa / 🎓 estudiante)
- Tiempo relativo del último mensaje (Ahora, 2h, 3d, etc.)
- Actualización automática con WebSockets

**Navegación:**
```typescript
navigation.navigate('Conversations')
```

---

### `ChatScreen.tsx`
**Ruta:** `Chat`

**Características:**
- Mensajes en tiempo real
- Scroll automático a último mensaje
- Separadores de fecha (Hoy, Ayer, fecha)
- Burbujas diferenciadas (negras para usuario, grises para otro)
- Timestamp en cada mensaje
- Marcado automático como leído
- Input con botón de envío
- Indicador de envío (loading)

**Navegación:**
```typescript
navigation.navigate('Chat', {
  conversationId: 'uuid',
  otherUserId: 'uuid',
  otherUserName: 'Nombre',
  otherUserAvatar: 'url' // opcional
})
```

---

## 🔘 Componente: `ContactButton`

**Ubicación:** `src/components/ContactButton.tsx`

**Props:**
```typescript
{
  currentUserId: string;        // ID del usuario actual
  targetUserId: string;         // ID del usuario a contactar
  targetUserName: string;       // Nombre del usuario a contactar
  targetUserAvatar?: string;    // Avatar (opcional)
  navigation: any;              // React Navigation
  style?: any;                  // Estilos personalizados
  label?: string;               // Texto del botón (default: "Contactar")
}
```

**Uso:**
```tsx
<ContactButton
  currentUserId={user?.id || ''}
  targetUserId={student.id}
  targetUserName={student.name}
  targetUserAvatar={student.avatar_url}
  navigation={navigation}
  label="Contactar Estudiante"
/>
```

**Funcionalidad:**
1. Verifica que ambos usuarios existan
2. Crea o recupera conversación automáticamente
3. Navega directamente al chat
4. Muestra loading mientras procesa

---

## 🔗 Integraciones

### ✅ `FindStudentsScreen` - Actualizado
**Para empresas contactando estudiantes:**

```tsx
// Al ver perfil de estudiante, aparece botón "Contactar Estudiante"
<ContactButton
  currentUserId={user?.id || ''}
  targetUserId={selectedStudent.id}
  targetUserName={selectedStudent.name}
  navigation={navigation}
  label="Contactar Estudiante"
/>
```

---

### 📋 Pendiente de Integrar:

#### 1. **StudentBrowseScreen** (Vista de trabajo)
Cuando un estudiante ve un trabajo, agregar botón para contactar a la empresa:

```tsx
// En el modal de detalle del trabajo
<ContactButton
  currentUserId={user?.id || ''}
  targetUserId={job.user_id} // ID de la empresa que publicó
  targetUserName={job.company_name}
  navigation={navigation}
  label="Contactar Empresa"
/>
```

#### 2. **Navigation Tabs**
Agregar botón de mensajes en la navegación principal:

```tsx
// En header o bottom tabs
<TouchableOpacity 
  onPress={() => navigation.navigate('Conversations')}
>
  <Text>💬 Mensajes</Text>
  {unreadCount > 0 && (
    <View style={styles.badge}>
      <Text>{unreadCount}</Text>
    </View>
  )}
</TouchableOpacity>
```

#### 3. **ProfileScreen** (Cuando lo crees)
Botón de contactar en perfiles públicos.

---

## 🎨 Personalización del UI

### Colores de Burbujas
En `ChatScreen.tsx`:
```typescript
// Mensajes del usuario actual
myMessageBubble: {
  backgroundColor: '#000', // Cambiar color aquí
}

// Mensajes del otro usuario
otherMessageBubble: {
  backgroundColor: '#f0f0f0', // Cambiar color aquí
}
```

### Avatar Placeholder
En `ConversationsScreen.tsx`:
```typescript
avatarPlaceholder: {
  backgroundColor: '#e0e0e0', // Color de fondo
}
```

---

## 🔐 Seguridad (RLS Configurado)

### Conversations
```sql
✅ Ver: Solo si eres participant1 o participant2
✅ Crear: Solo si eres uno de los participantes
✅ Actualizar: Solo si eres participante
```

### Messages
```sql
✅ Ver: Solo mensajes de tus conversaciones
✅ Crear: Solo en tus conversaciones y como sender_id tuyo
✅ Actualizar: Solo en tus conversaciones (para marcar como leído)
```

**Beneficios:**
- No puedes ver conversaciones de otros
- No puedes enviar mensajes haciéndote pasar por otro
- No puedes acceder a mensajes que no te pertenecen

---

## 📊 Queries SQL Útiles

### Ver todas las conversaciones
```sql
SELECT * FROM conversations_with_details;
```

### Ver mensajes de una conversación
```sql
SELECT 
  m.id,
  m.content,
  m.created_at,
  p.name as sender_name
FROM messages m
JOIN profiles p ON m.sender_id = p.id
WHERE m.conversation_id = 'UUID_AQUI'
ORDER BY m.created_at ASC;
```

### Contar mensajes no leídos por usuario
```sql
SELECT COUNT(*) as unread_count
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
WHERE (c.participant1_id = 'USER_ID' OR c.participant2_id = 'USER_ID')
AND m.sender_id != 'USER_ID'
AND m.is_read = false;
```

### Últimas conversaciones activas
```sql
SELECT * 
FROM conversations_with_details
ORDER BY last_message_at DESC
LIMIT 20;
```

---

## 🔄 Flujo de Uso Completo

### Escenario 1: Empresa Contacta Estudiante

```
1. Empresa navega a "Buscar Estudiantes"
2. Ve perfil de un estudiante
3. Click "Contactar Estudiante"
   → getOrCreateConversation()
   → navigation.navigate('Chat')
4. Escribe mensaje
   → sendMessage()
   → Estudiante recibe notificación en tiempo real
5. Estudiante abre app
   → Ve badge de mensaje no leído
   → Abre conversación
   → markMessagesAsRead()
6. Responde
   → Empresa recibe mensaje instantáneo
```

### Escenario 2: Estudiante Contacta Empresa

```
1. Estudiante ve un trabajo interesante
2. Click en el trabajo para ver detalles
3. Click "Contactar Empresa"
   → getOrCreateConversation()
   → navigation.navigate('Chat')
4. Pregunta sobre el trabajo
5. Empresa recibe mensaje
6. Ambos chatean en tiempo real
```

---

## ⚡ Optimizaciones

### 1. Caché de Conversaciones
```typescript
// Guardar en AsyncStorage
const cachedConversations = await AsyncStorage.getItem('conversations');

// Cargar primero del caché, luego actualizar
if (cachedConversations) {
  setConversations(JSON.parse(cachedConversations));
}
loadConversations(); // Actualiza con datos frescos
```

### 2. Paginación de Mensajes
Para conversaciones largas:
```typescript
const { data, error } = await supabase
  .from('messages')
  .select('*')
  .eq('conversation_id', conversationId)
  .order('created_at', { ascending: false })
  .range(page * 50, (page + 1) * 50 - 1);
```

### 3. Indicador de "Escribiendo..."
```typescript
// Guardar estado temporal en conversation
UPDATE conversations 
SET participant1_typing = true 
WHERE id = 'uuid';

// Resetear después de 3 segundos de inactividad
```

---

## 🚀 Features Futuras Recomendadas

### 1. **Notificaciones Push**
- Integrar con Expo Notifications
- Notificar nuevos mensajes cuando app está cerrada

### 2. **Imágenes en Chat**
- Upload de archivos con Supabase Storage
- Previews de imágenes en chat

### 3. **Reacciones a Mensajes**
- Tabla `message_reactions`
- Emojis rápidos (👍 ❤️ 😂)

### 4. **Mensajes de Voz**
- Grabación de audio
- Player inline en chat

### 5. **Búsqueda en Mensajes**
```sql
SELECT * FROM messages
WHERE content ILIKE '%query%'
AND conversation_id IN (user_conversations);
```

### 6. **Archivos Adjuntos**
```typescript
// Tabla attachments
{
  id, message_id, file_url, file_type, file_name, file_size
}
```

### 7. **Estados de Mensaje**
- Enviado ✓
- Entregado ✓✓
- Leído ✓✓ (azul)

---

## 🐛 Troubleshooting

### Los mensajes no aparecen en tiempo real
**Solución:**
1. Verifica que Realtime esté habilitado en Supabase Dashboard
2. Ve a Settings → API → Realtime → Enable
3. Verifica que la tabla `messages` tenga Realtime habilitado

### Error: "Cannot find conversation"
**Solución:**
- Verifica que ambos user IDs existan en `auth.users`
- Verifica que `participant1_id < participant2_id` en la creación

### Mensajes no se marcan como leídos
**Solución:**
- Verifica RLS policies de `messages`
- Asegúrate de que `userId` en `markMessagesAsRead` sea correcto

### Navegación no funciona
**Solución:**
- Verifica que las rutas estén registradas en `App.tsx`:
```typescript
<Stack.Screen name="Conversations" component={ConversationsScreen} />
<Stack.Screen name="Chat" component={ChatScreen} />
```

---

## ✨ Beneficios del Sistema

### Para Estudiantes:
- 💼 Contactar empresas directamente sobre trabajos
- 🤝 Hacer networking profesional
- ❓ Hacer preguntas sobre posiciones
- 📱 Comunicación instantánea

### Para Empresas:
- 🎯 Contactar candidatos prometedores
- 💬 Evaluar comunicación antes de entrevistar
- 📋 Coordinar entrevistas
- 🔍 Hacer seguimiento a aplicaciones

### Para la Plataforma:
- 📈 Mayor engagement (usuarios regresan por mensajes)
- 🔄 Más interacciones = más matches
- 💪 Diferenciador competitivo
- 📊 Datos valiosos sobre interacciones

---

**🎉 ¡Tu app ahora tiene un sistema de chat completo y profesional!**
