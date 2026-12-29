import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';
import { AppButton } from './AppButton';

export interface ErrorComponentProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorComponent: React.FC<ErrorComponentProps> = ({
  title,
  message,
  onRetry,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.dangerSoft, borderColor: palette.danger },
      ]}
    >
      <Text style={[textStyles.h3, { color: palette.danger }]}>
        {title ?? t.common.errorTitle}
      </Text>
      <Text style={[textStyles.body, styles.message, { color: palette.textSecondary }]}>
        {message ?? t.common.errorFallback}
      </Text>
      {onRetry ? (
        <AppButton title={t.common.retry} variant="danger" onPress={onRetry} style={styles.btn} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  message: {
    marginTop: spacing.xxs,
  },
  btn: {
    marginTop: spacing.md,
  },
});
