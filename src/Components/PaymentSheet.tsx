import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import type { TransferDraft } from '../types/walletTypes';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';
import { calculateTransferFee, formatCurrency } from '../Helpers/formatters';
import { AppButton } from './AppButton';

export interface PaymentSheetProps {
  visible: boolean;
  draft: TransferDraft | null;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const PaymentSheet: React.FC<PaymentSheetProps> = ({
  visible,
  draft,
  loading = false,
  onConfirm,
  onClose,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  if (!draft) {
    return null;
  }

  const fee = calculateTransferFee(draft.amount);
  const total = draft.amount + fee;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: palette.overlay }]}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.borderStrong }]} />
          <Text style={[textStyles.h2, { color: palette.textPrimary }]}>
            {t.transfers.confirmSheetTitle}
          </Text>

          <View
            style={[
              styles.summaryBox,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
          >
            <View style={styles.row}>
              <Text style={[textStyles.body, { color: palette.textMuted }]}>
                {t.transfers.recipientName}
              </Text>
              <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                {draft.recipientName}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[textStyles.body, { color: palette.textMuted }]}>
                {t.transfers.recipientHandle}
              </Text>
              <Text style={[textStyles.mono, { color: palette.accent }]}>
                {draft.recipientHandle}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[textStyles.body, { color: palette.textMuted }]}>
                {t.transfers.amountLabel}
              </Text>
              <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                {formatCurrency(draft.amount, draft.currency)}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[textStyles.body, { color: palette.textMuted }]}>
                {t.transfers.transferFee}
              </Text>
              <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                {formatCurrency(fee, draft.currency)}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: palette.border }]} />
            <View style={styles.row}>
              <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
                {t.transfers.totalDebit}
              </Text>
              <Text style={[textStyles.h2, { color: palette.accent }]}>
                {formatCurrency(total, draft.currency)}
              </Text>
            </View>
          </View>

          <AppButton
            title={t.transfers.authorizeButton}
            loading={loading}
            onPress={onConfirm}
            style={styles.btn}
          />
          <AppButton
            title={t.common.cancel}
            variant="ghost"
            onPress={onClose}
            style={styles.btn}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderTopWidth: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: radii.pill,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  summaryBox: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    marginVertical: spacing.xxs,
  },
  btn: {
    marginTop: spacing.xs,
  },
});
