import React from 'react';
import { Linking, StyleSheet, Switch, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import {
  toggleBiometricPreference,
  toggleTwoFactorPreference,
} from '../../Redux/Slices/authSlice';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { AppButton } from '../../Components/AppButton';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { APP_CONFIG } from '../../utils/Constants';
import { getTranslations } from '../../utils/i18n';
import { sanitizeExternalUrl } from '../../utils/safeExternalUrl';
import { maskEmail } from '../../Helpers/formatters';

export const ProfileScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const user = useAppSelector(state => state.auth.user);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const openDocs = (): void => {
    const safeUrl = sanitizeExternalUrl(APP_CONFIG.SECURITY_DOCS_URL);
    if (safeUrl) {
      void Linking.openURL(safeUrl);
    }
  };

  return (
    <ScreenLayout>
      <Text style={[textStyles.h1, styles.heading, { color: palette.textPrimary }]}>
        {t.profile.title}
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h2, { color: palette.textPrimary }]}>
          {user?.fullName ?? 'Abdelrahman Abdelhakim'}
        </Text>
        <Text style={[textStyles.body, { color: palette.textMuted }]}>
          {user ? maskEmail(user.email) : 'ab***@3adigital.dev'} • {user?.handle ?? '@abdelrahman.3a'}
        </Text>

        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: palette.successSoft }]}>
            <Text style={[textStyles.micro, { color: palette.success }]}>
              ✓ {t.profile.kycVerified}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: palette.primarySoft }]}>
            <Text style={[textStyles.micro, { color: palette.accent }]}>
              {t.profile.tierLabel}: {user?.tier ?? 'Enterprise'}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, styles.sectionTitle, { color: palette.textPrimary }]}>
          {t.profile.securityControls}
        </Text>

        <View style={styles.row}>
          <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
            {t.profile.biometricAuth}
          </Text>
          <Switch
            value={user?.biometricEnabled ?? true}
            onValueChange={() => {
              dispatch(toggleBiometricPreference());
            }}
            trackColor={{ false: palette.border, true: palette.accent }}
          />
        </View>

        <View style={styles.row}>
          <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
            {t.profile.twoFactor}
          </Text>
          <Switch
            value={user?.twoFactorEnabled ?? true}
            onValueChange={() => {
              dispatch(toggleTwoFactorPreference());
            }}
            trackColor={{ false: palette.border, true: palette.accent }}
          />
        </View>
      </View>

      <AppButton title={t.profile.openDocs} variant="outline" onPress={openDocs} />
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  heading: {
    marginBottom: spacing.md,
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
});

export default ProfileScreen;
