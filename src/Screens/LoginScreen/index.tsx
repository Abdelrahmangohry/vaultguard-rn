import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { signInSuccess } from '../../Redux/Slices/authSlice';
import { ApiMutations } from '../../Services/ApiMutations';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { OTPInput } from '../../Components/OTPInput';
import { PinPad } from '../../Components/PinPad';
import { AppButton } from '../../Components/AppButton';
import { ErrorComponent } from '../../Components/ErrorComponent';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { APP_CONFIG } from '../../utils/Constants';
import { getTranslations } from '../../utils/i18n';

export const LoginScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const [email, setEmail] = useState('abdelrahman@3adigital.dev');
  const [pin, setPin] = useState<string>(APP_CONFIG.DEMO_PIN);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async (): Promise<void> => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const response = await ApiMutations.authenticateWithPin(email, pin);
      dispatch(signInSuccess({ email, sessionToken: response.sessionToken }));
    } catch {
      setErrorMessage(t.auth.invalidCredentials);
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricUnlock = (): void => {
    dispatch(
      signInSuccess({
        email,
        sessionToken: `vg_bio_demo_${Date.now().toString(36)}`,
      }),
    );
  };

  return (
    <ScreenLayout>
      <View style={styles.header}>
        <Text style={[textStyles.micro, { color: palette.accent }]}>
          VAULTGUARD • 3A DIGITAL
        </Text>
        <Text style={[textStyles.h1, styles.title, { color: palette.textPrimary }]}>
          {t.auth.signInTitle}
        </Text>
        <Text style={[textStyles.body, { color: palette.textSecondary }]}>
          {t.auth.signInSubtitle}
        </Text>
      </View>

      {errorMessage ? <ErrorComponent message={errorMessage} /> : null}

      <View
        style={[
          styles.panel,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.caption, styles.label, { color: palette.textMuted }]}>
          {t.auth.emailLabel}
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t.auth.emailPlaceholder}
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.textPrimary,
            },
          ]}
        />

        <Text style={[textStyles.caption, styles.pinLabel, { color: palette.textMuted }]}>
          {t.auth.pinLabel}
        </Text>
        <OTPInput value={pin} onChange={setPin} length={6} secure />

        <Text style={[textStyles.caption, styles.hint, { color: palette.textMuted }]}>
          {t.auth.demoHint}
        </Text>

        <View style={styles.padWrap}>
          <PinPad
            value={pin}
            onChange={setPin}
            onBiometricPress={handleBiometricUnlock}
          />
        </View>

        <AppButton
          title={t.auth.signInButton}
          loading={loading}
          onPress={() => void handleSignIn()}
          style={styles.button}
        />
        <AppButton
          title={t.auth.biometricSignIn}
          variant="outline"
          onPress={handleBiometricUnlock}
          style={styles.button}
        />
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    marginTop: spacing.xs,
    marginBottom: spacing.xxs,
  },
  panel: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  label: {
    marginBottom: spacing.xs,
  },
  input: {
    height: 48,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  pinLabel: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  hint: {
    marginTop: spacing.sm,
  },
  padWrap: {
    marginTop: spacing.md,
  },
  button: {
    marginTop: spacing.sm,
  },
});

export default LoginScreen;
