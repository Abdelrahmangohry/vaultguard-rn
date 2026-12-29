import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { markHydrated } from '../../Redux/Slices/authSlice';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { APP_CONFIG } from '../../utils/Constants';
import { getTranslations } from '../../utils/i18n';

export const SplashScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(markHydrated());
    }, 650);
    return () => clearTimeout(timer);
  }, [dispatch]);

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.logoBox, { backgroundColor: palette.primary }]}>
        <Text style={[textStyles.hero, { color: palette.white }]}>VG</Text>
      </View>
      <Text style={[textStyles.h1, styles.title, { color: palette.textPrimary }]}>
        {t.common.appName}
      </Text>
      <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
        {t.common.tagline}
      </Text>
      <ActivityIndicator size="small" color={palette.accent} style={styles.loader} />
      <Text style={[textStyles.caption, { color: palette.textMuted }]}>
        v{APP_CONFIG.APP_VERSION} • {t.common.loading}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    marginBottom: spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  loader: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
});

export default SplashScreen;
