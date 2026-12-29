import React, { useCallback, useEffect } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../Redux/hooks';
import { setSecurityChecking, setSecurityResult } from '../Redux/Slices/securitySlice';
import {
  defaultDeviceSecurityService,
  type SecuritySignalCode,
} from '../Services/DeviceSecurityService';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { APP_CONFIG } from '../utils/Constants';
import { getTranslations } from '../utils/i18n';
import { sanitizeExternalUrl } from '../utils/safeExternalUrl';
import { AppButton } from './AppButton';
import { SkeletonLoader } from './SkeletonLoader';

export interface DeviceSecurityGateProps {
  children: React.ReactNode;
}

export const DeviceSecurityGate: React.FC<DeviceSecurityGateProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { status, lastResult } = useAppSelector(state => state.security);
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const runIntegrityCheck = useCallback(
    async (forceRefresh = false) => {
      dispatch(setSecurityChecking());
      const result = await defaultDeviceSecurityService.evaluate({ forceRefresh });
      dispatch(setSecurityResult(result));
    },
    [dispatch],
  );

  useEffect(() => {
    void runIntegrityCheck(false);
  }, [runIntegrityCheck]);

  const mapSignalLabel = (code: SecuritySignalCode): string => {
    switch (code) {
      case 'ROOT_BINARY_DETECTED':
        return t.security.signalRoot;
      case 'JAILBREAK_ARTIFACT_DETECTED':
      case 'WRITABLE_SYSTEM_SANDBOX':
        return t.security.signalJailbreak;
      case 'EMULATOR_DETECTED':
        return t.security.signalEmulator;
      case 'DEBUGGER_ATTACHED':
        return t.security.signalDebugger;
      case 'HOOK_FRAMEWORK_DETECTED':
        return t.security.signalHooks;
      case 'TEST_KEYS_BUILD':
        return t.security.signalTestKeys;
      default:
        return code;
    }
  };

  const handleOpenPolicy = (): void => {
    const safeUrl = sanitizeExternalUrl(APP_CONFIG.SECURITY_DOCS_URL);
    if (safeUrl) {
      void Linking.openURL(safeUrl);
    }
  };

  if (status === 'idle' || (status === 'checking' && !lastResult)) {
    return (
      <View style={[styles.centered, { backgroundColor: palette.background }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.h2, { color: palette.textPrimary }]}>
            {t.security.checkingTitle}
          </Text>
          <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
            {t.security.checkingSubtitle}
          </Text>
          <SkeletonLoader height={14} style={styles.skeleton} />
          <SkeletonLoader width="72%" height={14} style={styles.skeleton} />
        </View>
      </View>
    );
  }

  if (lastResult?.shouldBlockAccess) {
    return (
      <ScrollView
        contentContainerStyle={[styles.centered, { backgroundColor: palette.background }]}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.danger },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: palette.dangerSoft }]}>
            <Text style={[textStyles.micro, { color: palette.danger }]}>
              {t.security.postureBlocked.toUpperCase()}
            </Text>
          </View>
          <Text style={[textStyles.h1, { color: palette.textPrimary }]}>
            {t.security.blockedTitle}
          </Text>
          <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
            {t.security.blockedSubtitle}
          </Text>

          <View
            style={[
              styles.signalBox,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
          >
            <Text style={[textStyles.caption, { color: palette.textMuted }]}>
              {t.security.riskLevel}: {lastResult.riskLevel.toUpperCase()} ({lastResult.riskScore}/100)
            </Text>
            <Text style={[textStyles.h3, styles.signalHeader, { color: palette.textPrimary }]}>
              {t.security.detectedSignals}
            </Text>
            {lastResult.signals.map(signal => (
              <Text
                key={signal.code}
                style={[textStyles.body, styles.signalItem, { color: palette.danger }]}
              >
                • {mapSignalLabel(signal.code)}
              </Text>
            ))}
          </View>

          <AppButton
            title={t.security.recheckButton}
            onPress={() => void runIntegrityCheck(true)}
            style={styles.button}
          />
          <AppButton
            title={t.security.supportButton}
            variant="outline"
            onPress={handleOpenPolicy}
            style={styles.button}
          />
        </View>
      </ScrollView>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  skeleton: {
    marginTop: spacing.sm,
  },
  signalBox: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  signalHeader: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  signalItem: {
    marginBottom: spacing.xxs,
  },
  button: {
    marginTop: spacing.sm,
  },
});
