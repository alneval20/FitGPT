import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from './Card';
import { ProgressBar } from './ProgressBar';
import { useUserStore, useMealStore } from '../store';
import { colors, typography, spacing } from '../theme';
import { formatDate } from '../utils/calculations';

interface MacroDisplay {
  label: string;
  consumed: number;
  target: number;
  unit: string;
  color: string;
  progress: number;
  remaining: number;
}

interface DailySummaryCardProps {
  style?: ViewStyle;
  showCarbs?: boolean;
  showFat?: boolean;
}

export function DailySummaryCard({
  style,
  showCarbs = false,
  showFat = false,
}: DailySummaryCardProps) {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { getTodayMeals, getDailySummary } = useMealStore();

  const today = formatDate(new Date());
  const dailySummary = getDailySummary(today);
  const todayMeals = getTodayMeals();

  const targetCalories = user?.dailyCalorieTarget ?? 2000;
  const targetProtein = user?.dailyProteinTarget ?? 100;

  const consumedCalories = dailySummary?.totalCalories ?? 
    todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const consumedProtein = dailySummary?.totalProtein ?? 
    todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const consumedCarbs = dailySummary?.totalCarbs ?? 
    todayMeals.reduce((sum, m) => sum + (m.carbs ?? 0), 0);
  const consumedFat = dailySummary?.totalFat ?? 
    todayMeals.reduce((sum, m) => sum + (m.fat ?? 0), 0);

  const targetCarbs = Math.round((targetCalories * 0.4) / 4);
  const targetFat = Math.round((targetCalories * 0.25) / 9);

  const createMacroDisplay = (
    labelKey: string,
    consumed: number,
    target: number,
    unitKey: string,
    color: string
  ): MacroDisplay => ({
    label: t(labelKey),
    consumed,
    target,
    unit: t(unitKey),
    color,
    progress: target > 0 ? (consumed / target) * 100 : 0,
    remaining: Math.max(0, target - consumed),
  });

  const macros: MacroDisplay[] = [
    createMacroDisplay('home.calories', consumedCalories, targetCalories, 'units.kcal', colors.calories),
    createMacroDisplay('home.protein', consumedProtein, targetProtein, 'units.gram', colors.protein),
  ];

  if (showCarbs) {
    macros.push(createMacroDisplay('profile.carbs', consumedCarbs, targetCarbs, 'units.gram', colors.carbs));
  }

  if (showFat) {
    macros.push(createMacroDisplay('profile.fat', consumedFat, targetFat, 'units.gram', colors.fat));
  }

  const renderMacro = (macro: MacroDisplay, index: number) => (
    <View key={macro.label}>
      {index > 0 && <View style={styles.divider} />}
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.label}>{macro.label}</Text>
          <Text style={styles.value}>
            {Math.round(macro.consumed)} / {macro.target} {macro.unit}
          </Text>
        </View>
        <ProgressBar
          progress={macro.progress}
          color={macro.color}
          style={styles.progressBar}
        />
        <Text style={styles.remaining}>
          {t('home.remaining')}: {Math.round(macro.remaining)} {macro.unit}
        </Text>
      </View>
    </View>
  );

  return (
    <Card style={{ ...styles.card, ...(style as object) }}>
      <Text style={styles.title}>{t('home.todaySummary')}</Text>
      {macros.map((macro, index) => renderMacro(macro, index))}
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
