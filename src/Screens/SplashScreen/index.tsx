import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { markHydrated } from '../../Redux/Slices/authSlice';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { APP_CONFIG } from '../../utils/Constants';
import { getTranslations } from '../../utils/i18n';

const VAULTGUARD_ICON = require('../../assets/images/vaultguard-icon.png');

export const SplashScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const iconScale = useRef(new Animated.Value(0.84)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(iconScale, {
        toValue: 1,
        tension: 65,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(iconOpacity, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 460,
        delay: 120,
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslateY, {
        toValue: 0,
        duration: 460,
        delay: 120,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      dispatch(markHydrated());
    }, 1250);

    return () => clearTimeout(timer);
  }, [contentOpacity, contentTranslateY, dispatch, iconOpacity, iconScale]);

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Animated.View
        style={[
          styles.haloRing,
          {
            borderColor: `${palette.primary}38`,
            backgroundColor: `${palette.primary}12`,
            opacity: iconOpacity,
            transform: [{ scale: iconScale }],
          },
        ]}
      >
        <View
          style={[
            styles.iconFrame,
            {
              borderColor: `${palette.accent}66`,
              shadowColor: palette.primary,
            },
          ]}
        >
          <Image
            source={VAULTGUARD_ICON}
            style={styles.iconImage}
            resizeMode="cover"
            accessibilityLabel="VaultGuard app icon"
          />
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.textBlock,
          {
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          },
        ]}
      >
        <Text style={[textStyles.h1, styles.title, { color: palette.textPrimary }]}>
          {t.common.appName}
        </Text>
        <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
          {t.common.tagline}
        </Text>
      </Animated.View>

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
  haloRing: {
    width: 148,
    height: 148,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  iconFrame: {
    width: 120,
    height: 120,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    backgroundColor: '#070B14',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.42,
    shadowRadius: 20,
    elevation: 14,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    alignItems: 'center',
  },
  title: {
    marginBottom: spacing.xs,
    letterSpacing: 0.4,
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
