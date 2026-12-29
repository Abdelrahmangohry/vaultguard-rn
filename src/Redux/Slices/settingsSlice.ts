import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '../../theme';
import type { SupportedLocale } from '../../utils/i18n';

export interface SettingsState {
  themeMode: ThemeMode;
  locale: SupportedLocale;
  pushEnabled: boolean;
  hideBalances: boolean;
}

const initialState: SettingsState = {
  themeMode: 'dark',
  locale: 'en',
  pushEnabled: true,
  hideBalances: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    hydrateTheme(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    toggleThemeMode(state) {
      state.themeMode = state.themeMode === 'dark' ? 'light' : 'dark';
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    setLocale(state, action: PayloadAction<SupportedLocale>) {
      state.locale = action.payload;
    },
    togglePushNotifications(state) {
      state.pushEnabled = !state.pushEnabled;
    },
    toggleHideBalances(state) {
      state.hideBalances = !state.hideBalances;
    },
  },
});

export const {
  hydrateTheme,
  toggleThemeMode,
  setThemeMode,
  setLocale,
  togglePushNotifications,
  toggleHideBalances,
} = settingsSlice.actions;

export default settingsSlice.reducer;
