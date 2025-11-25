# 🚀 Integración Supabase - Guía Completa

## ✅ Estado Actual

### Completado:
- ✅ Instalación de `@supabase/supabase-js`
- ✅ Configuración del cliente Supabase (`src/services/supabase.ts`)
- ✅ Servicios creados:
  - `authService.ts` - Autenticación (login, registro, sesión)
  - `studentService.ts` - CRUD de estudiantes
  - `companyService.ts` - CRUD de empresas
  - `jobService.ts` - CRUD de trabajos y trabajos guardados
- ✅ `AuthContext` para manejo de sesión global
- ✅ `LoginScreen` actualizado con Supabase auth
- ✅ `StudentRegisterScreen` actualizado con registro Supabase
- ✅ `CompanyRegisterScreen` actualizado con registro Supabase
- ✅ `App.tsx` con AuthProvider

### Pendiente:
- ⏳ Crear tablas en Supabase (usa `supabase_schema.sql`)
- ⏳ Actualizar `JobsContext` para usar `jobService`
- ⏳ Actualizar `StudentsContext` para usar `studentService`
- ⏳ Actualizar pantallas para usar datos de Supabase

---

## 📋 Paso 1: Crear Tablas en Supabase

**IMPORTANTE: Debes hacer esto PRIMERO antes de probar la app**

### Instrucciones:

1. **Abre tu Dashboard de Supabase:**
   ```
   https://app.supabase.com/project/zspsjmjqadivptuqukpe
   ```

2. **Ve al SQL Editor:**
   - En el menú lateral izquierdo, busca "SQL Editor"
   - Click en "New Query"

3. **Copia y pega el contenido completo de:**
   ```
   supabase_schema.sql
   ```

4. **Click en "RUN"** (botón verde en la parte inferior derecha)

5. **Verifica que se crearon las tablas:**
   - Ve a "Table Editor" en el menú lateral
   - Deberías ver: `students`, `companies`, `jobs`, `saved_jobs`

---

## 📊 Estructura de la Base de Datos

### Tabla: `students`
Almacena perfiles de estudiantes.

**Columnas:**
- `id` - UUID (Primary Key)
- `user_id` - UUID (Foreign Key a auth.users)
- `name`, `email`, `phone`
- `university`, `major`, `semester`, `graduation_year`, `gpa`
- `bio`, `skills[]`, `languages[]`, `availability`
- `created_at`, `updated_at`

**RLS (Row Level Security):**
- ✅ Todos pueden ver perfiles de estudiantes
- ✅ Solo el estudiante puede editar su propio perfil

---

### Tabla: `companies`
Almacena perfiles de empresas.

**Columnas:**
- `id` - UUID (Primary Key)
- `user_id` - UUID (Foreign Key a auth.users)
- `name`, `email`, `phone`
- `industry`, `size`, `location`, `website`, `description`
- `created_at`, `updated_at`

**RLS:**
- ✅ Todos pueden ver perfiles de empresas
- ✅ Solo la empresa puede editar su propio perfil

---

### Tabla: `jobs`
Almacena trabajos publicados por empresas.

**Columnas:**
- `id` - UUID (Primary Key)
- `company_id` - UUID (Foreign Key a companies)
- `company_name`, `title`, `type` (Internship/Part-time/Full-time)
- `category`, `location`, `salary`, `hours`
- `description`, `responsibilities`, `requirements[]`, `skills_required[]`
- `posted_date`, `is_active` (soft delete)
- `created_at`, `updated_at`

**RLS:**
- ✅ Todos pueden ver trabajos activos
- ✅ Empresas pueden ver sus propios trabajos inactivos
- ✅ Solo la empresa dueña puede crear/editar/eliminar sus trabajos

---

### Tabla: `saved_jobs`
Relación muchos-a-muchos entre usuarios y trabajos guardados.

**Columnas:**
- `id` - UUID (Primary Key)
- `user_id` - UUID (Foreign Key a auth.users)
- `job_id` - UUID (Foreign Key a jobs)
- `created_at`
- UNIQUE constraint en (user_id, job_id)

**RLS:**
- ✅ Solo el usuario puede ver sus propios trabajos guardados
- ✅ Solo el usuario puede guardar/quitar trabajos

---

## 🔧 Funciones Disponibles

### authService
```typescript
signUp(email, password, userType, metadata) 
  // Crea usuario en Supabase Auth

signIn(email, password)
  // Inicia sesión

signOut()
  // Cierra sesión

getCurrentUser()
  // Obtiene usuario actual

getSession()
  // Obtiene sesión actual

onAuthStateChange(callback)
  // Escucha cambios en autenticación
```

### studentService
```typescript
createStudentProfile(student)
  // Crea perfil de estudiante

getAllStudents()
  // Obtiene todos los estudiantes

getStudentByUserId(userId)
  // Obtiene estudiante por user_id

updateStudentProfile(userId, updates)
  // Actualiza perfil

searchStudents(query)
  // Busca estudiantes por nombre, universidad o major
```

### companyService
```typescript
createCompanyProfile(company)
  // Crea perfil de empresa

getCompanyByUserId(userId)
  // Obtiene empresa por user_id

updateCompanyProfile(userId, updates)
  // Actualiza perfil
```

### jobService
```typescript
createJob(job)
  // Crea nuevo trabajo

getAllJobs()
  // Obtiene todos los trabajos activos

getJobsByCompany(companyId)
  // Obtiene trabajos de una empresa

searchJobs(query, filters)
  // Busca trabajos con filtros
  // filters: { type, category, location }

saveJob(userId, jobId)
  // Guarda trabajo para un usuario

unsaveJob(userId, jobId)
  // Quita trabajo guardado

getSavedJobs(userId)
  // Obtiene trabajos guardados por usuario

isJobSaved(userId, jobId)
  // Verifica si trabajo está guardado

updateJob(jobId, updates)
  // Actualiza trabajo

deleteJob(jobId)
  // Soft delete (marca is_active = false)
```

---

## 🔄 Próximos Pasos

### 1. Actualizar JobsContext

**Archivo:** `src/context/JobsContext.tsx`

**Cambios necesarios:**
- Eliminar `mockJobs` y usar `jobService.getAllJobs()`
- Implementar `addJob()` con `jobService.createJob()`
- Implementar `toggleSave()` con `jobService.saveJob()` / `unsaveJob()`
- Cargar trabajos guardados con `jobService.getSavedJobs()`

### 2. Actualizar StudentsContext

**Archivo:** `src/context/StudentsContext.tsx`

**Cambios necesarios:**
- Eliminar `mockStudents` y usar `studentService.getAllStudents()`
- Implementar `addStudent()` (aunque ya no se usa porque se hace en registro)
- Actualizar búsqueda con `studentService.searchStudents()`

### 3. Actualizar Pantallas de Empresa

**CompanyJobsScreen:**
- Usar `jobService.getJobsByCompany(companyId)`
- Mostrar trabajos de la empresa logueada
- Botones para editar/eliminar con `updateJob()` / `deleteJob()`

**FindStudentsScreen:**
- Usar `studentService.getAllStudents()` o `searchStudents()`
- Mostrar todos los estudiantes registrados

### 4. Actualizar Pantallas de Estudiante

**StudentBrowseScreen:**
- Usar `jobService.getAllJobs()` o `searchJobs()`
- Implementar búsqueda y filtros reales
- Botón de guardar con `jobService.saveJob()`

**StudentSavedScreen:**
- Usar `jobService.getSavedJobs(userId)`
- Mostrar solo trabajos guardados por el usuario
- Botón de quitar con `jobService.unsaveJob()`

---

## 🧪 Testing

### 1. Registro de Estudiante
```
1. Abre la app
2. Click en "Register" → "Student"
3. Completa todos los pasos
4. Verifica que:
   - Se crea usuario en Supabase Auth
   - Se crea perfil en tabla students
   - Navegas a BrowseJobs
```

### 2. Registro de Empresa
```
1. Abre la app
2. Click en "Register" → "Company"
3. Completa los 2 pasos
4. Verifica que:
   - Se crea usuario en Supabase Auth
   - Se crea perfil en tabla companies
   - Navegas a CompanyJobs
```

### 3. Login
```
1. Usa email y password de un usuario registrado
2. Verifica que:
   - Se carga el perfil correcto
   - Navegas a la pantalla correcta según userType
```

### 4. Publicar Trabajo (Empresa)
```
1. Login como empresa
2. Publica un trabajo
3. Verifica que:
   - Se guarda en tabla jobs
   - Aparece en lista de trabajos de la empresa
   - Aparece en browse de estudiantes
```

### 5. Guardar Trabajo (Estudiante)
```
1. Login como estudiante
2. Busca un trabajo
3. Click en guardar
4. Verifica que:
   - Se guarda en tabla saved_jobs
   - Aparece en "Saved Jobs"
   - Icono cambia a "guardado"
```

---

## 🔐 Seguridad (Row Level Security)

**Ya configurado en el schema SQL:**

✅ **Estudiantes:**
- Pueden ver todos los perfiles de otros estudiantes
- Solo pueden editar su propio perfil

✅ **Empresas:**
- Pueden ver todos los perfiles de empresas
- Solo pueden editar su propio perfil

✅ **Trabajos:**
- Todos pueden ver trabajos activos (is_active = true)
- Empresas solo ven sus propios trabajos inactivos
- Solo la empresa dueña puede crear/editar/eliminar trabajos

✅ **Trabajos Guardados:**
- Usuarios solo ven sus propios trabajos guardados
- Solo pueden guardar/quitar trabajos para sí mismos

---

## 🐛 Troubleshooting

### Error: "relation 'students' does not exist"
**Solución:** No has ejecutado el SQL schema. Ve a Paso 1.

### Error: "new row violates row-level security policy"
**Solución:** Verifica que el usuario esté autenticado y tenga los permisos correctos.

### Error: "insert or update on table violates foreign key constraint"
**Solución:** Verifica que el user_id exista en auth.users antes de crear el perfil.

### Error: "JWT expired"
**Solución:** El token de sesión expiró. Cierra sesión y vuelve a iniciar sesión.

### No aparecen datos
**Solución:** 
1. Verifica que las tablas existen en Supabase
2. Verifica que hay datos en las tablas
3. Revisa la consola del navegador/Expo para errores
4. Verifica que RLS esté bien configurado

---

## 📱 Flujo Completo de Usuario

### Estudiante:
```
1. Registro → StudentRegisterScreen
   - Crea user en auth.users
   - Crea perfil en students
   
2. Login → LoginScreen
   - Carga sesión en AuthContext
   - Carga perfil de estudiante
   
3. Browse Jobs → StudentBrowseScreen
   - Lista todos los trabajos activos
   - Filtra por tipo, categoría, ubicación
   - Guarda trabajos favoritos
   
4. Saved Jobs → StudentSavedScreen
   - Muestra trabajos guardados
   - Puede quitar trabajos guardados
   
5. Profile (pendiente)
   - Ver/editar perfil personal
```

### Empresa:
```
1. Registro → CompanyRegisterScreen
   - Crea user en auth.users
   - Crea perfil en companies
   
2. Login → LoginScreen
   - Carga sesión en AuthContext
   - Carga perfil de empresa
   
3. Post Jobs → CompanyJobsScreen
   - Publica nuevos trabajos
   - Lista trabajos publicados
   - Edita/elimina trabajos
   
4. Find Students → FindStudentsScreen
   - Lista todos los estudiantes
   - Busca por nombre, universidad, major
   - Ve perfiles completos
   
5. Profile (pendiente)
   - Ver/editar perfil de empresa
```

---

## 🎯 Próximas Features (Recomendadas)

1. **Aplicaciones a Trabajos:**
   - Tabla `applications` (user_id, job_id, status, cover_letter, applied_at)
   - Estudiantes aplican a trabajos
   - Empresas ven aplicaciones y gestionan candidatos

2. **Notificaciones:**
   - Tabla `notifications` (user_id, type, message, read, created_at)
   - Notificaciones de nuevos trabajos, aplicaciones, etc.

3. **Mensajería:**
   - Tabla `messages` (from_user, to_user, message, read, created_at)
   - Chat entre estudiantes y empresas

4. **Sistema de Rating:**
   - Tabla `reviews` (reviewer_id, reviewed_id, rating, comment)
   - Estudiantes califican empresas y viceversa

5. **Trabajos Recomendados:**
   - Algoritmo de matching basado en skills, major, ubicación
   - ML para personalización

---

## 📚 Recursos

- **Supabase Docs:** https://supabase.com/docs
- **React Native:** https://reactnative.dev/
- **Expo:** https://docs.expo.dev/
- **TypeScript:** https://www.typescriptlang.org/

---

## ✨ ¡Tu app ahora tiene backend real!

Antes:
- ❌ Datos se perdían al cerrar la app
- ❌ No había autenticación real
- ❌ No se sincronizaban entre usuarios

Ahora:
- ✅ Datos persistentes en Supabase
- ✅ Autenticación segura con JWT
- ✅ Sincronización en tiempo real
- ✅ Row Level Security para privacidad
- ✅ Escalable hasta miles de usuarios

---

**🚀 Siguiente paso:** ¡Ejecuta el SQL schema y prueba la app!
