import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { setLocale, setThemeMode } from '../../Redux/Slices/settingsSlice';
import { setSecurityChecking, setSecurityResult } from '../../Redux/Slices/securitySlice';
import { signOut } from '../../Redux/Slices/authSlice';
import { defaultDeviceSecurityService } from '../../Services/DeviceSecurityService';
import { navigateTo } from '../../Services/NavigationService';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { AppButton } from '../../Components/AppButton';
import { AlertModal } from '../../Components/AlertModal';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { APP_CONFIG } from '../../utils/Constants';
import { getTranslations } from '../../utils/i18n';

export const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const security = useAppSelector(state => state.security);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const handleManualScan = async (): Promise<void> => {
    dispatch(setSecurityChecking());
    const result = await defaultDeviceSecurityService.evaluate({ forceRefresh: true });
    dispatch(setSecurityResult(result));
  };

  return (
    <ScreenLayout>
      <Text style={[textStyles.h1, styles.title, { color: palette.textPrimary }]}>
        {t.settings.title}
      </Text>

      {/* Appearance Switcher */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
          {t.settings.appearance}
        </Text>
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => dispatch(setThemeMode('dark'))}
            style={[
              styles.segment,
              {
                backgroundColor:
                  themeMode === 'dark' ? palette.primary : palette.surfaceElevated,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[
                textStyles.bodyMedium,
                { color: themeMode === 'dark' ? palette.white : palette.textPrimary },
              ]}
            >
              {t.settings.darkMode}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => dispatch(setThemeMode('light'))}
            style={[
              styles.segment,
              {
                backgroundColor:
                  themeMode === 'light' ? palette.primary : palette.surfaceElevated,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[
                textStyles.bodyMedium,
                { color: themeMode === 'light' ? palette.white : palette.textPrimary },
              ]}
            >
              {t.settings.lightMode}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Language & Direction Switcher */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
          {t.settings.language}
        </Text>
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => dispatch(setLocale('en'))}
            style={[
              styles.segment,
              {
                backgroundColor: locale === 'en' ? palette.accent : palette.surfaceElevated,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[
                textStyles.bodyMedium,
                { color: locale === 'en' ? palette.black : palette.textPrimary },
              ]}
            >
              {t.settings.english}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => dispatch(setLocale('ar'))}
            style={[
              styles.segment,
              {
                backgroundColor: locale === 'ar' ? palette.accent : palette.surfaceElevated,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[
                textStyles.bodyMedium,
                { color: locale === 'ar' ? palette.black : palette.textPrimary },
              ]}
            >
              {t.settings.arabic}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Runtime Security Posture */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
          {t.settings.securityPosture}
        </Text>
        <Text style={[textStyles.body, { color: palette.textSecondary }]}>
          {t.security.riskLevel}: {(security.lastResult?.riskLevel ?? 'low').toUpperCase()} (
          {security.lastResult?.riskScore ?? 0}/100)
        </Text>
        <Text style={[textStyles.caption, { color: palette.textMuted }]}>
          {t.settings.appVersion}: v{APP_CONFIG.APP_VERSION} ({APP_CONFIG.BUILD_NUMBER})
        </Text>
        <AppButton
          title={t.settings.runSecurityScan}
          variant="secondary"
          loading={security.status === 'checking'}
          onPress={() => void handleManualScan()}
          style={styles.button}
        />
      </View>

      {/* Navigation Shortcuts */}
      <View style={styles.navButtons}>
        <AppButton
          title={t.settings.profileNav}
          variant="outline"
          onPress={() => navigateTo('Profile')}
        />
        <AppButton
          title={t.settings.notificationsNav}
          variant="outline"
          onPress={() => navigateTo('Notifications')}
        />
        <AppButton
          title={t.auth.signOut}
          variant="danger"
          onPress={() => setConfirmSignOut(true)}
        />
      </View>

      <AlertModal
        visible={confirmSignOut}
        title={t.settings.signOutConfirmTitle}
        message={t.settings.signOutConfirmBody}
        confirmLabel={t.auth.signOut}
        cancelLabel={t.common.cancel}
        tone="danger"
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => {
          setConfirmSignOut(false);
          dispatch(signOut());
        }}
      />
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.md,
  },
  sectionCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  button: {
    marginTop: spacing.xs,
  },
  navButtons: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
});

export default SettingsScreen;
