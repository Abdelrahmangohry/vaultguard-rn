import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';

export interface HomeHeaderProps {
  userName: string;
  unreadCount: number;
  onPressNotifications: () => void;
  onPressProfile: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  userName,
  unreadCount,
  onPressNotifications,
  onPressProfile,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

  return (
    <View style={styles.row}>
      <Pressable onPress={onPressProfile} style={styles.userRow}>
        <View style={[styles.avatar, { backgroundColor: palette.primary }]}>
          <Text style={[textStyles.bodyMedium, { color: palette.white }]}>
            {initials || 'VG'}
          </Text>
        </View>
        <View>
          <Text style={[textStyles.caption, { color: palette.textMuted }]}>
            {t.home.greeting}
          </Text>
          <Text style={[textStyles.h3, { color: palette.textPrimary }]}>{userName}</Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onPressNotifications}
        style={[
          styles.bellButton,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
        accessibilityLabel={t.notifications.title}
      >
        <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>🔔</Text>
        {unreadCount > 0 ? (
          <View style={[styles.badge, { backgroundColor: palette.danger }]}>
            <Text style={[textStyles.micro, { color: palette.white }]}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
