import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { AppButton } from './AppButton';

export interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'info' | 'success' | 'danger';
  onConfirm: () => void;
  onCancel?: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'info',
  onConfirm,
  onCancel,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const palette = getThemePalette(themeMode);

  const badgeColor =
    tone === 'danger'
      ? palette.danger
      : tone === 'success'
        ? palette.success
        : palette.accent;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel ?? onConfirm}>
      <View style={[styles.backdrop, { backgroundColor: palette.overlay }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.indicator, { backgroundColor: badgeColor }]} />
          <Text style={[textStyles.h2, { color: palette.textPrimary }]}>{title}</Text>
          <Text style={[textStyles.body, styles.message, { color: palette.textSecondary }]}>
            {message}
          </Text>
          <View style={styles.actions}>
            {cancelLabel && onCancel ? (
              <AppButton
                title={cancelLabel}
                variant="outline"
                onPress={onCancel}
                style={styles.actionBtn}
              />
            ) : null}
            <AppButton
              title={confirmLabel}
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onPress={onConfirm}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  indicator: {
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  message: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
