/**
 * Typography System
 * Sistema de tipografía consistente para toda la aplicación
 */

import { TextStyle } from 'react-native';
import Colors from './colors';

export const Typography = {
  // ============================================
  // HEADINGS - Encabezados
  // ============================================
  h1: {
    fontSize: 32,
    fontWeight: '700' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 40,
  },
  
  h2: {
    fontSize: 28,
    fontWeight: '700' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  
  h3: {
    fontSize: 24,
    fontWeight: '600' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  
  h4: {
    fontSize: 20,
    fontWeight: '600' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    letterSpacing: -0.2,
    lineHeight: 28,
  },
  
  h5: {
    fontSize: 18,
    fontWeight: '600' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  
  h6: {
    fontSize: 16,
    fontWeight: '600' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  
  // ============================================
  // BODY TEXT - Texto de contenido
  // ============================================
  bodyLarge: {
    fontSize: 18,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    lineHeight: 28,
    letterSpacing: 0.15,
  },
  
  body: {
    fontSize: 16,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: Colors.textSecondary,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  
  // ============================================
  // LABELS & CAPTIONS - Etiquetas pequeñas
  // ============================================
  label: {
    fontSize: 14,
    fontWeight: '500' as TextStyle['fontWeight'],
    color: Colors.textPrimary,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  
  caption: {
    fontSize: 12,
    fontWeight: '400' as TextStyle['fontWeight'],
    color: Colors.textSecondary,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  
  overline: {
    fontSize: 11,
    fontWeight: '500' as TextStyle['fontWeight'],
    color: Colors.textSecondary,
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: 'uppercase' as TextStyle['textTransform'],
  },
  
  // ============================================
  // BUTTONS - Texto de botones
  // ============================================
  button: {
    fontSize: 16,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 0.5,
    lineHeight: 24,
  },
  
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 0.5,
    lineHeight: 20,
  },
  
  // ============================================
  // LINKS - Enlaces
  // ============================================
  link: {
    fontSize: 16,
    fontWeight: '500' as TextStyle['fontWeight'],
    color: Colors.primary,
    lineHeight: 24,
    textDecorationLine: 'underline' as TextStyle['textDecorationLine'],
  },
  
  linkSmall: {
    fontSize: 14,
    fontWeight: '500' as TextStyle['fontWeight'],
    color: Colors.primary,
    lineHeight: 20,
  },
};

// ============================================
// SPACING SYSTEM - Sistema de espaciado consistente
// ============================================
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ============================================
// BORDER RADIUS - Radios de borde
// ============================================
export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
};

// ============================================
// SHADOWS - Sombras para elevación
// ============================================
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 12,
  },
};

export default Typography;
