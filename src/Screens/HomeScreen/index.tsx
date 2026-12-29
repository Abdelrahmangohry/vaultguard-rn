import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import { toggleHideBalances } from '../../Redux/Slices/settingsSlice';
import { navigateTo } from '../../Services/NavigationService';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { HomeHeader } from '../../Components/HomeHeader';
import { VirtualCard } from '../../Components/VirtualCard';
import { DownloadPdfButton } from '../../Components/DownloadPdfButton';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { formatCurrency, formatShortDate } from '../../Helpers/formatters';

export const HomeScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const hideBalances = useAppSelector(state => state.settings.hideBalances);
  const user = useAppSelector(state => state.auth.user);
  const wallet = useAppSelector(state => state.wallet);
  const security = useAppSelector(state => state.security.lastResult);
  const unreadCount = useAppSelector(
    state => state.notifications.items.filter(item => !item.read).length,
  );

  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);
  const primaryCard = wallet.cards[0];
  const isPostureSafe = !security?.isCompromised;

  return (
    <ScreenLayout>
      <HomeHeader
        userName={user?.fullName ?? 'VaultGuard Member'}
        unreadCount={unreadCount}
        onPressNotifications={() => navigateTo('Notifications')}
        onPressProfile={() => navigateTo('Profile')}
      />

      {/* Runtime Security Posture Pill */}
      <Pressable
        onPress={() => navigateTo('MainTabs', { screen: 'SettingsTab' })}
        style={[
          styles.securityBanner,
          {
            backgroundColor: isPostureSafe ? palette.successSoft : palette.warningSoft,
            borderColor: isPostureSafe ? palette.success : palette.warning,
          },
        ]}
      >
        <Text
          style={[
            textStyles.caption,
            { color: isPostureSafe ? palette.success : palette.warning },
          ]}
        >
          ● {isPostureSafe ? t.home.securityBannerSafe : t.home.securityBannerDegraded}
          {security?.bypassedInDev ? ` (${t.security.devBypassBadge})` : ''}
        </Text>
      </Pressable>

      {/* Balance Hero Card */}
      <View
        style={[
          styles.balanceCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.balanceTop}>
          <Text style={[textStyles.caption, { color: palette.textMuted }]}>
            {t.home.totalBalance}
          </Text>
          <Pressable onPress={() => dispatch(toggleHideBalances())}>
            <Text style={[textStyles.caption, { color: palette.accent }]}>
              {hideBalances ? 'Show' : 'Hide'}
            </Text>
          </Pressable>
        </View>
        <Text style={[textStyles.hero, styles.balanceValue, { color: palette.textPrimary }]}>
          {hideBalances ? '••••••••' : formatCurrency(wallet.balance, wallet.currency)}
        </Text>
        <View style={[styles.growthPill, { backgroundColor: palette.successSoft }]}>
          <Text style={[textStyles.micro, { color: palette.success }]}>
            {t.home.monthlyGrowth}
          </Text>
        </View>
      </View>

      {/* Primary Virtual Card */}
      {primaryCard ? (
        <View style={styles.section}>
          <VirtualCard card={primaryCard} compact />
        </View>
      ) : null}

      {/* Quick Action Row */}
      <View style={styles.quickRow}>
        <Pressable
          onPress={() => navigateTo('MainTabs', { screen: 'TransfersTab' })}
          style={[
            styles.quickBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.h3, { color: palette.accent }]}>↑</Text>
          <Text style={[textStyles.caption, { color: palette.textPrimary }]}>
            {t.home.quickSend}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigateTo('MainTabs', { screen: 'CardsTab' })}
          style={[
            styles.quickBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.h3, { color: palette.primary }]}>⊞</Text>
          <Text style={[textStyles.caption, { color: palette.textPrimary }]}>
            {t.home.quickCards}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigateTo('MainTabs', { screen: 'AnalyticsTab' })}
          style={[
            styles.quickBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.h3, { color: palette.success }]}>◷</Text>
          <Text style={[textStyles.caption, { color: palette.textPrimary }]}>
            {t.tabs.analytics}
          </Text>
        </Pressable>
      </View>

      {/* Recent Transactions */}
      <View style={styles.sectionHeader}>
        <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
          {t.home.recentActivity}
        </Text>
        <Text style={[textStyles.caption, { color: palette.textMuted }]}>
          {wallet.transactions.length}
        </Text>
      </View>

      <View style={styles.txList}>
        {wallet.transactions.slice(0, 5).map(tx => {
          const isCredit = tx.type === 'credit';
          return (
            <View
              key={tx.id}
              style={[
                styles.txCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.txRow}>
                <View style={styles.txInfo}>
                  <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                    {tx.title}
                  </Text>
                  <Text style={[textStyles.caption, { color: palette.textMuted }]}>
                    {tx.counterparty} • {formatShortDate(tx.createdAt, locale)}
                  </Text>
                </View>
                <Text
                  style={[
                    textStyles.bodyMedium,
                    { color: isCredit ? palette.success : palette.danger },
                  ]}
                >
                  {formatCurrency(isCredit ? tx.amount : -tx.amount, tx.currency, true)}
                </Text>
              </View>
              <View style={styles.txFooter}>
                <Text style={[textStyles.mono, styles.refText, { color: palette.textMuted }]}>
                  {tx.reference}
                </Text>
                <DownloadPdfButton
                  transaction={tx}
                  accountHolder={user?.fullName ?? 'VaultGuard Member'}
                />
              </View>
            </View>
          );
        })}
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  securityBanner: {
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  balanceCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceValue: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  growthPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  section: {
    marginBottom: spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  quickBtn: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  txList: {
    gap: spacing.sm,
  },
  txCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  refText: {
    fontSize: 12,
  },
});

export default HomeScreen;
