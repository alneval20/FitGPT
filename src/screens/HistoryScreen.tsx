import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { useMealStore, useUserStore } from '../store';
import { MealCard } from '../components';
import { Meal } from '../types';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface DateGroup {
  date: string;
  meals: Meal[];
  summary: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export function HistoryScreen() {
  const { t } = useTranslation();
  const meals = useMealStore((s) => s.meals);
  const deleteMeal = useMealStore((s) => s.deleteMeal);
  const user = useUserStore((s) => s.user);

  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const groupedMeals = useMemo(() => {
    const groups: Record<string, Meal[]> = {};

    meals.forEach((meal) => {
      const date = new Date(meal.createdAt).toISOString().split('T')[0];
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(meal);
    });

    const result: DateGroup[] = Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, dateMeals]) => {
        const sortedMeals = [...dateMeals].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const summary = sortedMeals.reduce(
          (acc, meal) => ({
            calories: acc.calories + meal.calories,
            protein: acc.protein + meal.protein,
            carbs: acc.carbs + (meal.carbs || 0),
            fat: acc.fat + (meal.fat || 0),
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );

        return { date, meals: sortedMeals, summary };
      });

    if (result.length > 0 && expandedDates.size === 0) {
      setExpandedDates(new Set([result[0].date]));
    }

    return result;
  }, [meals]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const toggleDateExpansion = (date: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(date)) {
        next.delete(date);
      } else {
        next.add(date);
      }
      return next;
    });
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (dateStr === todayStr) {
      return t('history.today');
    }
    if (dateStr === yesterdayStr) {
      return t('history.yesterday');
    }

    const weekdayIndex = date.getDay();
    const weekdayKey = `history.weekday${weekdayIndex}` as const;
    const weekday = t(weekdayKey);
    const month = date.toLocaleDateString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
      month: 'short',
    });

    return `${weekday}, ${date.getDate()} ${month}`;
  };

  const getCalorieProgress = (consumed: number): number => {
    if (!user) return 0;
    return Math.min((consumed / user.dailyCalorieTarget) * 100, 100);
  };

  const handleDelete = (mealId: string) => {
    Alert.alert(
      t('common.confirm'),
      t('history.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteMeal(mealId),
        },
      ]
    );
  };

  const renderDateSummary = (summary: DateGroup['summary'], date: string) => {
    const progress = getCalorieProgress(summary.calories);
    const isExpanded = expandedDates.has(date);

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => toggleDateExpansion(date)}
        style={styles.summaryContainer}
      >
        <View style={styles.summaryHeader}>
          <View style={styles.calorieContainer}>
            <Text style={styles.calorieValue}>{summary.calories}</Text>
            <Text style={styles.calorieUnit}>{t('units.kcal')}</Text>
          </View>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor:
                      progress >= 100 ? colors.danger : colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.macrosContainer}>
            <MacroItem
              label={t('home.protein')}
              value={summary.protein}
              unit="g"
              color={colors.protein}
            />
            <MacroItem
              label={t('reports.carbs')}
              value={summary.carbs}
              unit="g"
              color={colors.carbs}
            />
            <MacroItem
              label={t('reports.fat')}
              value={summary.fat}
              unit="g"
              color={colors.fat}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: { item: DateGroup }) => {
    const isExpanded = expandedDates.has(item.date);

    return (
      <View style={styles.dateGroup}>
        <View style={styles.dateHeader}>
          <Text style={styles.dateHeaderText}>{formatDate(item.date)}</Text>
          <Text style={styles.mealCount}>
            {item.meals.length} {item.meals.length === 1 ? t('history.meal') : t('history.meals')}
          </Text>
        </View>

        {renderDateSummary(item.summary, item.date)}

        {isExpanded &&
          item.meals.map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              onDelete={() => handleDelete(meal.id)}
            />
          ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>{t('history.title')}</Text>

      {groupedMeals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>{t('history.noHistory')}</Text>
          <Text style={styles.emptySubtext}>{t('history.startTracking')}</Text>
        </View>
      ) : (
        <FlatList
          data={groupedMeals}
          renderItem={renderItem}
          keyExtractor={(item) => item.date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListFooterComponent={<View style={styles.footer} />}
        />
      )}
    </SafeAreaView>
  );
}

interface MacroItemProps {
  label: string;
  value: number;
  unit: string;
  color: string;
}

function MacroItem({ label, value, unit, color }: MacroItemProps) {
  return (
    <View style={macroStyles.container}>
      <View style={[macroStyles.indicator, { backgroundColor: color }]} />
      <Text style={macroStyles.label}>{label}</Text>
      <Text style={[macroStyles.value, { color }]}>
        {value}
        <Text style={macroStyles.unit}>{unit}</Text>
      </Text>
    </View>
  );
}

const macroStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  indicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
    marginRight: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.xs,
  },
  value: {
    ...typography.bodyBold,
  },
  unit: {
    ...typography.caption,
    fontWeight: '400',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  header: {
    ...typography.h1,
    color: colors.textPrimary,
    marginVertical: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  footer: {
    height: spacing.xxl,
  },
  dateGroup: {
    marginBottom: spacing.lg,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dateHeaderText: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  mealCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  summaryContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calorieContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  calorieValue: {
    ...typography.h2,
    color: colors.accent,
  },
  calorieUnit: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: spacing.lg,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceDark,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  expandIcon: {
    marginLeft: spacing.sm,
    fontSize: 10,
    color: colors.textMuted,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.xxxl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtext: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
