import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';
import { AppButton } from './AppButton';

export const CheckConnectionDialog: React.FC = () => {
  const [isOffline, setIsOffline] = useState(false);
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const disconnected = state.isConnected === false || state.isInternetReachable === false;
      setIsOffline(disconnected);
    });
    return () => unsubscribe();
  }, []);

  const handleRecheck = async (): Promise<void> => {
    const state = await NetInfo.fetch();
    setIsOffline(state.isConnected === false || state.isInternetReachable === false);
  };

  if (!isOffline) {
    return null;
  }

  return (
    <Modal visible transparent animationType="fade">
      <View style={[styles.backdrop, { backgroundColor: palette.overlay }]}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: palette.surface, borderColor: palette.warning },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: palette.warningSoft }]}>
            <Text style={[textStyles.micro, { color: palette.warning }]}>OFFLINE</Text>
          </View>
          <Text style={[textStyles.h2, { color: palette.textPrimary }]}>
            {t.common.offlineTitle}
          </Text>
          <Text style={[textStyles.body, styles.body, { color: palette.textSecondary }]}>
            {t.common.offlineMessage}
          </Text>
          <AppButton title={t.common.retry} onPress={() => void handleRecheck()} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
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
  body: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
});
