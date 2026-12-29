export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  white: string;
  black: string;
  overlay: string;
  cardShadow: string;
}

export const darkPalette: ThemePalette = {
  mode: 'dark',
  background: '#060A14',
  surface: '#0E1629',
  surfaceElevated: '#15203A',
  surfaceMuted: '#111A30',
  border: '#233252',
  borderStrong: '#334873',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#8B9CB8',
  primary: '#4F46E5',
  primarySoft: 'rgba(79, 70, 229, 0.18)',
  accent: '#06B6D4',
  accentSoft: 'rgba(6, 182, 212, 0.16)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.16)',
  danger: '#F43F5E',
  dangerSoft: 'rgba(244, 63, 94, 0.16)',
  white: '#FFFFFF',
  black: '#020617',
  overlay: 'rgba(2, 6, 23, 0.78)',
  cardShadow: '#000000',
};

export const lightPalette: ThemePalette = {
  mode: 'light',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceElevated: '#EEF3FA',
  surfaceMuted: '#E7EEF8',
  border: '#D5DFEE',
  borderStrong: '#B5C5DF',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  primary: '#4338CA',
  primarySoft: 'rgba(67, 56, 202, 0.10)',
  accent: '#0891B2',
  accentSoft: 'rgba(8, 145, 178, 0.12)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  danger: '#E11D48',
  dangerSoft: 'rgba(225, 29, 72, 0.11)',
  white: '#FFFFFF',
  black: '#020617',
  overlay: 'rgba(15, 23, 42, 0.56)',
  cardShadow: '#0F172A',
};

export const getThemePalette = (mode: ThemeMode): ThemePalette =>
  mode === 'dark' ? darkPalette : lightPalette;
