export const APP_CONFIG = {
  APP_NAME: 'VaultGuard',
  APP_VERSION: '1.4.0',
  BUILD_NUMBER: 140,
  DEEP_LINK_SCHEME: 'vaultguard',
  UNIVERSAL_LINK_HOST: 'vaultguard.3adigital.dev',
  DEFAULT_CURRENCY: 'USD' as const,
  TRANSFER_FEE_RATE: 0.0025,
  TRANSFER_FEE_MIN: 0.5,
  TRANSFER_FEE_MAX: 15.0,
  DEMO_PIN: '246810',
  SECURITY_DOCS_URL: 'https://abdelrahmangohry.github.io/3a-digital/',
  LINKEDIN_URL: 'https://www.linkedin.com/in/abdelrahman-abdelhakim-87141852',
  APP_STORE_URL: 'https://apps.apple.com/app/vaultguard-showcase',
  PLAY_STORE_URL: 'https://play.google.com/store/apps/details?id=dev.threeadigital.vaultguard',
  API_BASE_URL: 'https://api.vaultguard.example.invalid/v1',
  API_TIMEOUT_MS: 12000,
} as const;

export const STORAGE_KEYS = {
  THEME_MODE: '@vaultguard/theme_mode',
  LOCALE: '@vaultguard/locale',
  ONBOARDING_DONE: '@vaultguard/onboarding_done',
  SECURITY_CACHE: '@vaultguard/security_posture_cache',
} as const;

export const TRUSTED_EXTERNAL_DOMAINS: readonly string[] = [
  'abdelrahmangohry.github.io',
  'github.com',
  'www.linkedin.com',
  'linkedin.com',
  'apps.apple.com',
  'play.google.com',
  'vaultguard.3adigital.dev',
];
