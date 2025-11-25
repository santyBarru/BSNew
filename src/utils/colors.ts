/**
 * App Color Palette
 * Professional and modern color scheme for final semester project
 * Clean, light, and professional look & feel
 */

export const Colors = {
  // ============================================
  // PALETA BASE (NEUTRA)
  // ============================================
  // Fondo principal de la app - tono cálido y moderno
  background: '#F8F9FC',
  
  // Superficies / cards / modales - blanco puro con sombras sutiles
  surface: '#FFFFFF',
  
  // Texto principal (títulos, contenido importante)
  textPrimary: '#111827',
  
  // Texto secundario (descripciones, metadata)
  textSecondary: '#6B7280',
  
  // Bordes y divisores
  border: '#E5E7EB',
  
  // ============================================
  // COLOR PRINCIPAL (PRIMARY) - Azul vibrante
  // ============================================
  // Botones principales (CTA), enlaces importantes, iconos activos, encabezados clave
  primary: '#3B82F6',
  
  // Variación suave del azul para estados hover, fondos sutiles, badges
  primaryLight: '#EFF6FF',
  
  // Azul más oscuro para estados pressed/active
  primaryDark: '#1E40AF',
  
  // ============================================
  // COLOR SECUNDARIO (SUCCESS/GROWTH) - Verde vibrante
  // ============================================
  // Estados de éxito, progreso, postulación enviada, perfil completo, badges de logro
  success: '#10B981',
  
  // Verde claro para fondos de success messages
  successLight: '#ECFDF5',
  
  // ============================================
  // COLOR DE ACENTO (ACCENT) - Naranja
  // ============================================
  // Etiquetas "Destacada", "Nuevo", alertas de fecha límite, notificaciones importantes
  // USAR CON MODERACIÓN
  accent: '#F97316',
  
  // Naranja claro para fondos de alertas
  accentLight: '#FFEDD5',
  
  // ============================================
  // ESTADOS ADICIONALES
  // ============================================
  // Estados de error, validaciones fallidas
  error: '#EF4444',
  errorLight: '#FEE2E2',
  
  // Advertencias, campos pendientes
  warning: '#FBBF24',
  warningLight: '#FEF3C7',
  
  // Información general, tooltips
  info: '#3B82F6',
  infoLight: '#DBEAFE',
  
  // ============================================
  // ESCALA DE GRISES (para casos específicos)
  // ============================================
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  
  // ============================================
  // OVERLAYS Y SOMBRAS
  // ============================================
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  
  // ============================================
  // NOTAS DE USO:
  // ============================================
  // - NUNCA usar fondos oscuros
  // - Botones principales: primary (#2563EB) con texto blanco
  // - Fondo de app: siempre background (#F9FAFB) o surface (#FFFFFF)
  // - Cuidar contraste: nunca texto gris claro sobre fondo claro
  // - Elementos destacados: borde o fondo con primaryLight (#DBEAFE)
  // - Etiquetas "Destacada": accent (#F97316) usado con moderación
  // ============================================
};

export default Colors;
