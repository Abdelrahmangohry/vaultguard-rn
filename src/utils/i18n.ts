import { en, type TranslationSchema } from '../assets/locales/en';
import { ar } from '../assets/locales/ar';

export type SupportedLocale = 'en' | 'ar';

export const LOCALE_RESOURCES: Record<SupportedLocale, TranslationSchema> = {
  en,
  ar,
};

export function isRtlLocale(locale: SupportedLocale): boolean {
  return locale === 'ar';
}

export function getTranslations(locale: SupportedLocale): TranslationSchema {
  return LOCALE_RESOURCES[locale] ?? en;
}

export function getWritingDirection(locale: SupportedLocale): 'rtl' | 'ltr' {
  return isRtlLocale(locale) ? 'rtl' : 'ltr';
}
