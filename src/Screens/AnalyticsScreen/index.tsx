import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../Redux/hooks';
import { ScreenLayout } from '../../Components/ScreenLayout';
import { getThemePalette, radii, spacing, textStyles } from '../../theme';
import { getTranslations } from '../../utils/i18n';
import { formatCurrency } from '../../Helpers/formatters';

export const AnalyticsScreen: React.FC = () => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const { analytics, currency, transactions } = useAppSelector(state => state.wallet);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  const totalInflow = analytics.reduce((sum, item) => sum + item.income, 0);
  const totalOutflow = analytics.reduce((sum, item) => sum + item.expense, 0);
  const netSavings = totalInflow - totalOutflow;
  const maxBucket = Math.max(1, ...analytics.map(item => Math.max(item.income, item.expense)));

  const categoryTotals = transactions
    .filter(tx => tx.type === 'debit')
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount;
      return acc;
    }, {});

  const totalDebit = Object.values(categoryTotals).reduce((sum, v) => sum + v, 0) || 1;
  const categoryColors = [palette.primary, palette.accent, palette.success, palette.warning];

  return (
    <ScreenLayout>
      <Text style={[textStyles.h1, { color: palette.textPrimary }]}>{t.analytics.title}</Text>
      <Text style={[textStyles.body, styles.subtitle, { color: palette.textSecondary }]}>
        {t.analytics.subtitle}
      </Text>

      <View style={styles.kpiRow}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.caption, { color: palette.textMuted }]}>
            {t.analytics.totalInflow}
          </Text>
          <Text style={[textStyles.h3, { color: palette.success }]}>
            {formatCurrency(totalInflow, currency)}
          </Text>
        </View>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[textStyles.caption, { color: palette.textMuted }]}>
            {t.analytics.totalOutflow}
          </Text>
          <Text style={[textStyles.h3, { color: palette.danger }]}>
            {formatCurrency(totalOutflow, currency)}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.netCard,
          { backgroundColor: palette.primarySoft, borderColor: palette.primary },
        ]}
      >
        <Text style={[textStyles.caption, { color: palette.textSecondary }]}>
          {t.analytics.netSavings}
        </Text>
        <Text style={[textStyles.h1, { color: palette.textPrimary }]}>
          {formatCurrency(netSavings, currency, true)}
        </Text>
      </View>

      {/* Pure StyleSheet Bar Chart */}
      <View
        style={[
          styles.chartCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, styles.chartTitle, { color: palette.textPrimary }]}>
          {t.analytics.monthlyTrend}
        </Text>
        <View style={styles.barsContainer}>
          {analytics.map(bucket => {
            const inHeight = Math.max(8, Math.round((bucket.income / maxBucket) * 120));
            const outHeight = Math.max(8, Math.round((bucket.expense / maxBucket) * 120));
            return (
              <View key={bucket.label} style={styles.barGroup}>
                <View style={styles.barPair}>
                  <View
                    style={[
                      styles.bar,
                      { height: inHeight, backgroundColor: palette.accent },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      { height: outHeight, backgroundColor: palette.primary },
                    ]}
                  />
                </View>
                <Text style={[textStyles.caption, { color: palette.textMuted }]}>
                  {bucket.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Spending Breakdown */}
      <View
        style={[
          styles.chartCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[textStyles.h3, styles.chartTitle, { color: palette.textPrimary }]}>
          {t.analytics.categorySplit}
        </Text>
        {Object.entries(categoryTotals).map(([category, amount], index) => {
          const pct = Math.round((amount / totalDebit) * 100);
          const color = categoryColors[index % categoryColors.length];
          return (
            <View key={category} style={styles.breakdownRow}>
              <View style={styles.breakdownHeader}>
                <Text style={[textStyles.bodyMedium, { color: palette.textPrimary }]}>
                  {category.replace('_', ' ').toUpperCase()}
                </Text>
                <Text style={[textStyles.caption, { color: palette.textSecondary }]}>
                  {formatCurrency(amount, currency)} ({pct}%)
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: palette.surfaceElevated }]}>
                <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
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
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  kpiCard: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  netCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 4,
  },
  chartCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  chartTitle: {
    marginBottom: spacing.md,
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
  },
  barGroup: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  barPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  bar: {
    width: 12,
    borderRadius: 4,
  },
  breakdownRow: {
    marginBottom: spacing.sm,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  track: {
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
  },
});

export default AnalyticsScreen;
