import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../Redux/Slices/notificationSlice';
import { PushNotificationService } from '../../Services/PushNotificationService';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { formatShortDate } from '../../Helpers/formatters';

export const NotificationScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const items = useAppSelector(state => state.notifications.items);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  return (
    <ScreenLayout>
      <View style={styles.header}>
        <Text style={[textStyles.h1, { color: palette.textPrimary }]}>
          {t.notifications.title}
        </Text>
        <Pressable onPress={() => dispatch(markAllNotificationsRead())}>
          <Text style={[textStyles.caption, { color: palette.accent }]}>
            {t.notifications.markAllRead}
          </Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.body, { color: palette.textSecondary }]}>
            {t.notifications.empty}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {items.map(item => (
            <Pressable
              key={item.id}
              onPress={() => {
                dispatch(markNotificationRead(item.id));
                PushNotificationService.openNotificationDeepLink(item.deepLink);
              }}
              style={[
                styles.card,
                {
                  backgroundColor: item.read ? palette.surface : palette.surfaceElevated,
                  borderColor: item.read ? palette.border : palette.accent,
                },
              ]}
            >
              <View style={styles.rowTop}>
                <Text style={[textStyles.micro, { color: palette.accent }]}>
                  {item.category.toUpperCase()}
                </Text>
                <Text style={[textStyles.caption, { color: palette.textMuted }]}>
                  {formatShortDate(item.createdAt, locale)}
                </Text>
              </View>
              <Text style={[textStyles.h3, styles.title, { color: palette.textPrimary }]}>
                {item.title}
              </Text>
              <Text style={[textStyles.body, { color: palette.textSecondary }]}>{item.body}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  emptyBox: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xxs,
  },
  title: {
    marginBottom: 4,
  },
});

export default NotificationScreen;
