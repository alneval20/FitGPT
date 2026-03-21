import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from './Card';
import { ProgressBar } from './ProgressBar';
import { colors, typography, spacing } from '../theme';

interface DailySummaryCardProps {
  consumedCalories: number;
  targetCalories: number;
  consumedProtein: number;
  targetProtein: number;
}

export function DailySummaryCard({
  consumedCalories,
  targetCalories,
  consumedProtein,
  targetProtein,
}: DailySummaryCardProps) {
  const { t } = useTranslation();

  const calorieProgress = targetCalories > 0 
    ? (consumedCalories / targetCalories) * 100 
    : 0;
  const proteinProgress = targetProtein > 0 
    ? (consumedProtein / targetProtein) * 100 
    : 0;

  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const remainingProtein = Math.max(0, targetProtein - consumedProtein);

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{t('home.todaySummary')}</Text>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.label}>{t('home.calories')}</Text>
          <Text style={styles.value}>
            {consumedCalories} / {targetCalories} {t('units.kcal')}
          </Text>
        </View>
        <ProgressBar
          progress={calorieProgress}
          color={colors.accent}
          style={styles.progressBar}
        />
        <Text style={styles.remaining}>
          {t('home.remaining')}: {remainingCalories} {t('units.kcal')}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.label}>{t('home.protein')}</Text>
          <Text style={styles.value}>
            {consumedProtein} / {targetProtein} {t('units.gram')}
          </Text>
        </View>
        <ProgressBar
          progress={proteinProgress}
          color={colors.secondary}
          style={styles.progressBar}
        />
        <Text style={styles.remaining}>
          {t('home.remaining')}: {remainingProtein} {t('units.gram')}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  value: {
    ...typography.small,
    color: colors.textSecondary,
  },
  progressBar: {
    marginBottom: spacing.xs,
  },
  remaining: {
    ...typography.caption,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
