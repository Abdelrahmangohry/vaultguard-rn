import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { WalletTransaction } from '../types/walletTypes';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';
import { exportTransactionReceipt } from '../Services/ReceiptDownloadService';

export interface DownloadPdfButtonProps {
  transaction: WalletTransaction;
  accountHolder: string;
  onExported?: (fingerprint: string) => void;
}

export const DownloadPdfButton: React.FC<DownloadPdfButtonProps> = ({
  transaction,
  accountHolder,
  onExported,
}) => {
  const [status, setStatus] = useState<'idle' | 'working' | 'done'>('idle');
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const handlePress = async (): Promise<void> => {
    setStatus('working');
    const outcome = await exportTransactionReceipt(transaction, accountHolder, locale);
    setStatus('done');
    onExported?.(outcome.document.auditFingerprint);
    setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <Pressable
      onPress={() => void handlePress()}
      disabled={status === 'working'}
      style={[
        styles.button,
        {
          backgroundColor: status === 'done' ? palette.successSoft : palette.accentSoft,
          borderColor: status === 'done' ? palette.success : palette.accent,
        },
      ]}
    >
      <Text
        style={[
          textStyles.micro,
          { color: status === 'done' ? palette.success : palette.accent },
        ]}
      >
        {status === 'done' ? t.home.receiptExported : t.home.downloadReceipt}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});
