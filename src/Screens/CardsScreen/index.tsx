import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../Redux/hooks';
import {
  adjustCardMonthlyLimit,
  toggleCardChannel,
  toggleCardFreeze,
} from '../../Redux/Slices/walletSlice';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { VirtualCard } from '../../Components/VirtualCard';
import { AppButton } from '../../Components/AppButton';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { formatCurrency } from '../../Helpers/formatters';

export const CardsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const cards = useAppSelector(state => state.wallet.cards);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  return (
    <ScreenLayout>
      <Text style={[textStyles.h1, { color: palette.textPrimary }]}>{t.cards.title}</Text>
      <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
        {t.cards.subtitle}
      </Text>

      <View style={styles.list}>
        {cards.map(card => {
          const isFrozen = card.status === 'frozen';
          return (
            <View
              key={card.id}
              style={[
                styles.cardContainer,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <VirtualCard card={card} />

              <View style={styles.controls}>
                <View style={styles.toggleRow}>
                  <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                    {t.cards.contactless}
                  </Text>
                  <Switch
                    value={card.contactlessEnabled}
                    onValueChange={() => {
                      dispatch(toggleCardChannel({ cardId: card.id, channel: 'contactless' }));
                    }}
                    trackColor={{ false: palette.border, true: palette.accent }}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                    {t.cards.onlinePayments}
                  </Text>
                  <Switch
                    value={card.onlinePaymentsEnabled}
                    onValueChange={() => {
                      dispatch(toggleCardChannel({ cardId: card.id, channel: 'online' }));
                    }}
                    trackColor={{ false: palette.border, true: palette.accent }}
                  />
                </View>

                <Text style={[textStyles.caption, { color: palette.textMuted }]}>
                  {t.cards.monthlyLimit}: {formatCurrency(card.monthlyLimit, card.currency)}
                </Text>

                <View style={styles.actionRow}>
                  <AppButton
                    title={t.cards.decreaseLimit}
                    variant="outline"
                    onPress={() =>
                      dispatch(adjustCardMonthlyLimit({ cardId: card.id, delta: -500 }))
                    }
                    style={styles.halfBtn}
                  />
                  <AppButton
                    title={t.cards.increaseLimit}
                    variant="secondary"
                    onPress={() =>
                      dispatch(adjustCardMonthlyLimit({ cardId: card.id, delta: 500 }))
                    }
                    style={styles.halfBtn}
                  />
                </View>

                <AppButton
                  title={isFrozen ? t.cards.unfreezeCard : t.cards.freezeCard}
                  variant={isFrozen ? 'primary' : 'danger'}
                  onPress={() => dispatch(toggleCardFreeze(card.id))}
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
  subtitle: {
    marginTop: spacing.xxs,
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.lg,
  },
  cardContainer: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  controls: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfBtn: {
    flex: 1,
  },
});

export default CardsScreen;
