import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { VirtualCardModel } from '../types/walletTypes';
import { useAppSelector } from '../Redux/hooks';
import { radii, spacing, textStyles } from '../theme';
import { getTranslations } from '../utils/i18n';
import { formatCurrency } from '../Helpers/formatters';

export interface VirtualCardProps {
  card: VirtualCardModel;
  compact?: boolean;
}

export const VirtualCard: React.FC<VirtualCardProps> = ({ card, compact = false }) => {
  const locale = useAppSelector(state => state.settings.locale);
  const t = getTranslations(locale);
  const isFrozen = card.status === 'frozen';

  const baseColor = isFrozen ? '#334155' : card.accentGradient[0];
  const accentCircleColor = isFrozen ? '#64748B' : card.accentGradient[1];
  const usagePct = Math.min(100, Math.round((card.monthlySpent / card.monthlyLimit) * 100));

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: baseColor, padding: compact ? spacing.md : spacing.lg },
      ]}
    >
      <View
        style={[
          styles.orbTop,
          { backgroundColor: accentCircleColor, opacity: isFrozen ? 0.25 : 0.45 },
        ]}
      />
      <View style={styles.topRow}>
        <View>
          <Text style={[textStyles.micro, styles.brandText]}>{card.label.toUpperCase()}</Text>
          <View style={styles.statusPill}>
            <Text style={[textStyles.micro, styles.statusText]}>
              {isFrozen ? t.cards.frozen : t.cards.active}
            </Text>
          </View>
        </View>
        <Text style={[textStyles.h2, styles.networkText]}>{card.network}</Text>
      </View>

      <View style={styles.chip} />

      <Text style={[textStyles.mono, styles.panText]}>{card.maskedPan}</Text>

      <View style={styles.bottomRow}>
        <View>
          <Text style={[textStyles.micro, styles.metaLabel]}>HOLDER</Text>
          <Text style={[textStyles.bodyMedium, styles.metaValue]}>{card.holderName}</Text>
        </View>
        <View>
          <Text style={[textStyles.micro, styles.metaLabel]}>EXPIRES</Text>
          <Text style={[textStyles.mono, styles.metaValue]}>{card.expiry}</Text>
        </View>
      </View>

      {!compact ? (
        <View style={styles.limitWrap}>
          <View style={styles.limitLabels}>
            <Text style={[textStyles.caption, styles.metaLabel]}>
              {t.cards.spentThisMonth}: {formatCurrency(card.monthlySpent, card.currency)}
            </Text>
            <Text style={[textStyles.caption, styles.metaLabel]}>
              {formatCurrency(card.monthlyLimit, card.currency)}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${usagePct}%` }]} />
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  orbTop: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 999,
    top: -45,
    right: -35,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  brandText: {
    color: '#E0E7FF',
    letterSpacing: 1,
  },
  statusPill: {
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#FFFFFF',
  },
  networkText: {
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
  chip: {
    width: 38,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FDE68A',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  panText: {
    color: '#FFFFFF',
    fontSize: 17,
    letterSpacing: 2,
    marginBottom: spacing.md,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  metaLabel: {
    color: 'rgba(224, 231, 255, 0.78)',
  },
  metaValue: {
    color: '#FFFFFF',
    marginTop: 2,
  },
  limitWrap: {
    marginTop: spacing.md,
  },
  limitLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  track: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: '#22D3EE',
  },
});
