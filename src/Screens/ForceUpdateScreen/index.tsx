import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { ForceUpdateCheckResult } from '../../Services/ForceUpdateService';
import { useAppSelector } from '../../Redux/hooks';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { AppButton } from '../../Components/AppButton';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { sanitizeExternalUrl } from '../../utils/safeExternalUrl';

export interface ForceUpdateScreenProps {
  status: ForceUpdateCheckResult;
}

export const ForceUpdateScreen: React.FC<ForceUpdateScreenProps> = ({ status }) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const handleOpenStore = (): void => {
    const safeUrl = sanitizeExternalUrl(status.storeUrl);
    if (safeUrl) {
      void Linking.openURL(safeUrl);
    }
  };

  return (
    <ScreenLayout scrollable={false} contentContainerStyle={styles.centered}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={[styles.badge, { backgroundColor: palette.warningSoft }]}>
          <Text style={[textStyles.micro, { color: palette.warning }]}>SEMVER POLICY</Text>
        </View>
        <Text style={[textStyles.h1, { color: palette.textPrimary }]}>
          {t.forceUpdate.title}
        </Text>
        <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
          {t.forceUpdate.subtitle}
        </Text>

        <View
          style={[
            styles.metaBox,
            { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
          ]}
        >
          <View style={styles.metaRow}>
            <Text style={[textStyles.caption, { color: palette.textMuted }]}>
              {t.forceUpdate.currentVersion}
            </Text>
            <Text style={[textStyles.mono, { color: palette.danger }]}>
              v{status.currentVersion}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[textStyles.caption, { color: palette.textMuted }]}>
              {t.forceUpdate.minimumVersion}
            </Text>
            <Text style={[textStyles.mono, { color: palette.warning }]}>
              v{status.minimumSupportedVersion}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[textStyles.caption, { color: palette.textMuted }]}>
              {t.forceUpdate.latestVersion}
            </Text>
            <Text style={[textStyles.mono, { color: palette.success }]}>
              v{status.latestVersion}
            </Text>
          </View>
        </View>

        <Text style={[textStyles.h3, styles.notesHeading, { color: palette.textPrimary }]}>
          {t.forceUpdate.releaseNotesTitle}
        </Text>
        {status.releaseNotes.map((note, idx) => (
          <Text key={idx} style={[textStyles.body, styles.noteItem, { color: palette.textSecondary }]}>
            • {note}
          </Text>
        ))}

        <AppButton
          title={t.forceUpdate.updateNow}
          onPress={handleOpenStore}
          style={styles.cta}
        />
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  metaBox: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notesHeading: {
    marginBottom: spacing.xs,
  },
  noteItem: {
    marginBottom: spacing.xxs,
  },
  cta: {
    marginTop: spacing.lg,
  },
});

export default ForceUpdateScreen;
