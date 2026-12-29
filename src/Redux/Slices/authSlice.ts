import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UserProfile } from '../../types/walletTypes';

export interface AuthState {
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  isAuthenticated: boolean;
  sessionToken: string | null;
  user: UserProfile | null;
  lastLoginAt: string | null;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr-vg-001',
  fullName: 'Abdelrahman Abdelhakim',
  handle: '@abdelrahman.3a',
  email: 'abdelrahman@3adigital.dev',
  phone: '+20 100 000 0000',
  tier: 'Enterprise',
  kycVerified: true,
  biometricEnabled: true,
  twoFactorEnabled: true,
};

const initialState: AuthState = {
  isHydrated: false,
  hasCompletedOnboarding: false,
  isAuthenticated: false,
  sessionToken: null,
  user: null,
  lastLoginAt: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    markHydrated(state) {
      state.isHydrated = true;
    },
    completeOnboarding(state) {
      state.hasCompletedOnboarding = true;
    },
    signInSuccess(
      state,
      action: PayloadAction<{ email?: string; sessionToken: string }>,
    ) {
      state.isAuthenticated = true;
      state.hasCompletedOnboarding = true;
      state.sessionToken = action.payload.sessionToken;
      state.lastLoginAt = new Date().toISOString();
      state.user = {
        ...DEFAULT_USER,
        email: action.payload.email?.trim() || DEFAULT_USER.email,
      };
    },
    toggleBiometricPreference(state) {
      if (state.user) {
        state.user.biometricEnabled = !state.user.biometricEnabled;
      }
    },
    toggleTwoFactorPreference(state) {
      if (state.user) {
        state.user.twoFactorEnabled = !state.user.twoFactorEnabled;
      }
    },
    signOut(state) {
      state.isAuthenticated = false;
      state.sessionToken = null;
      state.user = null;
    },
  },
});

export const {
  markHydrated,
  completeOnboarding,
  signInSuccess,
  toggleBiometricPreference,
  toggleTwoFactorPreference,
  signOut,
} = authSlice.actions;

export default authSlice.reducer;
