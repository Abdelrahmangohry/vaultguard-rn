import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { completeOnboarding } from '../../Redux/Slices/authSlice';
import { setLocale } from '../../Redux/Slices/settingsSlice';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { AppButton } from '../../Components/AppButton';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';

export const OnboardingScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);
  const [step, setStep] = useState(0);

  const slides = [
    {
      badge: '01 • ZERO-TRUST',
      title: t.auth.onboardingSlide1Title,
      description: t.auth.onboardingSlide1Desc,
      accent: palette.accent,
    },
    {
      badge: '02 • VIRTUAL CARDS',
      title: t.auth.onboardingSlide2Title,
      description: t.auth.onboardingSlide2Desc,
      accent: palette.primary,
    },
    {
      badge: '03 • AUDIT RECEIPTS',
      title: t.auth.onboardingSlide3Title,
      description: t.auth.onboardingSlide3Desc,
      accent: palette.success,
    },
  ];

  const activeSlide = slides[step];
  const isLast = step === slides.length - 1;

  const handleNext = (): void => {
    if (isLast) {
      dispatch(completeOnboarding());
    } else {
      setStep(prev => prev + 1);
    }
  };

  return (
    <ScreenLayout scrollable={false} contentContainerStyle={styles.layout}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => dispatch(setLocale(locale === 'en' ? 'ar' : 'en'))}
          style={[
            styles.langPill,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.caption, { color: palette.accent }]}>
            {locale === 'en' ? 'العربية' : 'English'}
          </Text>
        </Pressable>
        <Pressable onPress={() => dispatch(completeOnboarding())}>
          <Text style={[textStyles.bodyMedium, { color: palette.textMuted }]}>
            {t.auth.skip}
          </Text>
        </Pressable>
      </View>

      <View style={styles.heroWrap}>
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: palette.surfaceElevated }]}>
            <Text style={[textStyles.micro, { color: activeSlide.accent }]}>
              {activeSlide.badge}
            </Text>
          </View>
          <Text style={[textStyles.h1, { color: palette.textPrimary }]}>
            {activeSlide.title}
          </Text>
          <Text style={[textStyles.body, styles.desc, { color: palette.textSecondary }]}>
            {activeSlide.description}
          </Text>
        </View>

        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  width: index === step ? 28 : 8,
                  backgroundColor: index === step ? palette.accent : palette.borderStrong,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <AppButton
        title={isLast ? t.auth.getStarted : t.common.continue}
        onPress={handleNext}
        style={styles.cta}
      />
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  heroWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.xl,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  desc: {
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  dot: {
    height: 8,
    borderRadius: radii.pill,
  },
  cta: {
    marginTop: spacing.lg,
  },
});

export default OnboardingScreen;
