import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { LineChart } from 'react-native-chart-kit';
import { useUserStore, useMealStore } from '../store';
import { Card, MealCard } from '../components';
import { colors, typography, spacing, borderRadius } from '../theme';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - spacing.md * 4;

type TabType = 'daily' | 'weekly';

export function ReportsScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('daily');

  const user = useUserStore((s) => s.user);
  const meals = useMealStore((s) => s.meals);
  const dailySummaries = useMealStore((s) => s.getWeeklySummary());

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter((m) => {
    const mealDate = new Date(m.createdAt).toISOString().split('T')[0];
    return mealDate === today;
  });

  const todayCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const todayProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);

  const weeklyData = useMemo(() => {
    const labels: string[] = [];
    const calorieData: number[] = [];
    const proteinData: number[] = [];

    dailySummaries.forEach((summary) => {
      const date = new Date(summary.date);
      labels.push(date.toLocaleDateString('tr-TR', { weekday: 'short' }));
      calorieData.push(summary.totalCalories);
      proteinData.push(summary.totalProtein);
    });

    return { labels, calorieData, proteinData };
  }, [dailySummaries]);

  const weeklyAverage = useMemo(() => {
    const summaries = dailySummaries.filter((s) => s.totalCalories > 0);
    if (summaries.length === 0) return { calories: 0, protein: 0 };
    
    const totalCalories = summaries.reduce((sum, s) => sum + s.totalCalories, 0);
    const totalProtein = summaries.reduce((sum, s) => sum + s.totalProtein, 0);
    
    return {
      calories: Math.round(totalCalories / summaries.length),
      protein: Math.round(totalProtein / summaries.length),
    };
  }, [dailySummaries]);

  const chartConfig = {
    backgroundColor: colors.background,
    backgroundGradientFrom: colors.background,
    backgroundGradientTo: colors.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.header}>{t('tabs.reports')}</Text>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'daily' && styles.tabActive]}
          onPress={() => setActiveTab('daily')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'daily' && styles.tabTextActive,
            ]}
          >
            {t('reports.daily')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'weekly' && styles.tabActive]}
          onPress={() => setActiveTab('weekly')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'weekly' && styles.tabTextActive,
            ]}
          >
            {t('reports.weekly')}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'daily' ? (
        <View style={styles.content}>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{todayCalories}</Text>
                <Text style={styles.summaryLabel}>
                  {t('home.calories')} ({t('units.kcal')})
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: colors.secondary }]}>
                  {todayProtein}g
                </Text>
                <Text style={styles.summaryLabel}>{t('home.protein')}</Text>
              </View>
            </View>

            {user && (
              <View style={styles.targetComparison}>
                <View style={styles.comparisonItem}>
                  <Text style={styles.comparisonLabel}>{t('home.target')}</Text>
                  <Text style={styles.comparisonValue}>
                    {user.dailyCalorieTarget}
                  </Text>
                </View>
                <View style={styles.comparisonItem}>
                  <Text style={styles.comparisonLabel}>{t('home.remaining')}</Text>
                  <Text
                    style={[
                      styles.comparisonValue,
                      {
                        color:
                          user.dailyCalorieTarget - todayCalories >= 0
                            ? colors.success
                            : colors.danger,
                      },
                    ]}
                  >
                    {user.dailyCalorieTarget - todayCalories}
                  </Text>
                </View>
              </View>
            )}
          </Card>

          <Text style={styles.sectionTitle}>{t('home.todayMeals')}</Text>
          {todayMeals.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{t('reports.noData')}</Text>
            </View>
          ) : (
            todayMeals.map((meal) => <MealCard key={meal.id} meal={meal} />)
          )}
        </View>
      ) : (
        <View style={styles.content}>
          <Card style={styles.averageCard}>
            <Text style={styles.averageTitle}>{t('reports.average')}</Text>
            <View style={styles.averageRow}>
              <View style={styles.averageItem}>
                <Text style={styles.averageValue}>{weeklyAverage.calories}</Text>
                <Text style={styles.averageLabel}>{t('units.kcal')}/gün</Text>
              </View>
              <View style={styles.averageItem}>
                <Text style={[styles.averageValue, { color: colors.secondary }]}>
                  {weeklyAverage.protein}g
                </Text>
                <Text style={styles.averageLabel}>{t('home.protein')}/gün</Text>
              </View>
            </View>
          </Card>

          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t('home.calories')}</Text>
            {weeklyData.calorieData.some((d) => d > 0) ? (
              <LineChart
                data={{
                  labels: weeklyData.labels,
                  datasets: [{ data: weeklyData.calorieData }],
                }}
                width={CHART_WIDTH}
                height={200}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
                }}
                bezier
                style={styles.chart}
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>{t('reports.noData')}</Text>
              </View>
            )}
          </Card>

          <Card style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: colors.secondary }]}>
              {t('home.protein')}
            </Text>
            {weeklyData.proteinData.some((d) => d > 0) ? (
              <LineChart
                data={{
                  labels: weeklyData.labels,
                  datasets: [{ data: weeklyData.proteinData }],
                }}
                width={CHART_WIDTH}
                height={200}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                }}
                bezier
                style={styles.chart}
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>{t('reports.noData')}</Text>
              </View>
            )}
          </Card>
        </View>
      )}
    </ScrollView>
  );
}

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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceDark,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.background,
  },
  tabText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  summaryCard: {
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    ...typography.h1,
    color: colors.accent,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  summaryDivider: {
    width: 1,
    height: 50,
    backgroundColor: colors.border,
  },
  targetComparison: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  comparisonItem: {
    alignItems: 'center',
  },
  comparisonLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  comparisonValue: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  averageCard: {
    marginBottom: spacing.md,
  },
  averageTitle: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  averageRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  averageItem: {
    alignItems: 'center',
  },
  averageValue: {
    ...typography.h2,
    color: colors.accent,
  },
  averageLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  chartTitle: {
    ...typography.bodyBold,
    color: colors.accent,
    marginBottom: spacing.md,
  },
  chart: {
    borderRadius: borderRadius.md,
    marginLeft: -spacing.md,
  },
  noDataContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    ...typography.body,
    color: colors.textMuted,
  },
});
