import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { LineChart } from 'react-native-chart-kit';
import { useUserStore, useMealStore, DailySummary } from '../store';
import { Card, ProgressBar } from '../components';
import { colors, typography, spacing, borderRadius } from '../theme';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - spacing.md * 4;

interface ChartData {
  labels: string[];
  datasets: { data: number[]; color?: (opacity: number) => string }[];
}

function generateWeeklyLabels(summaries: DailySummary[]): string[] {
  return summaries.map((s) => {
    const date = new Date(s.date);
    return date.toLocaleDateString('tr-TR', { weekday: 'short' });
  });
}

function calculateWeeklyStats(summaries: DailySummary[]) {
  const validSummaries = summaries.filter((s) => s.totalCalories > 0);
  
  if (validSummaries.length === 0) {
    return {
      avgCalories: 0,
      avgProtein: 0,
      avgCarbs: 0,
      avgFat: 0,
      totalMeals: 0,
      daysTracked: 0,
    };
  }

  const totalCalories = validSummaries.reduce((sum, s) => sum + s.totalCalories, 0);
  const totalProtein = validSummaries.reduce((sum, s) => sum + s.totalProtein, 0);
  const totalCarbs = validSummaries.reduce((sum, s) => sum + (s.totalCarbs || 0), 0);
  const totalFat = validSummaries.reduce((sum, s) => sum + (s.totalFat || 0), 0);
  const totalMeals = validSummaries.reduce((sum, s) => sum + s.mealCount, 0);

  return {
    avgCalories: Math.round(totalCalories / validSummaries.length),
    avgProtein: Math.round(totalProtein / validSummaries.length),
    avgCarbs: Math.round(totalCarbs / validSummaries.length),
    avgFat: Math.round(totalFat / validSummaries.length),
    totalMeals,
    daysTracked: validSummaries.length,
  };
}

function buildChartData(summaries: DailySummary[], getValue: (s: DailySummary) => number): ChartData {
  const labels = generateWeeklyLabels(summaries);
  const data = summaries.map(getValue);
  
  const hasData = data.some((d: number) => d > 0);
  
  return {
    labels,
    datasets: [{ 
      data: hasData ? data : [1],
      color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`
    }],
  };
}

function hasChartData(data: ChartData): boolean {
  return data.datasets[0].data.some((d: number) => d > 0);
}

export function WeeklyReportScreen() {
  const { t } = useTranslation();
  const user = useUserStore((s) => s.user);
  const dailySummaries = useMealStore((s) => s.getWeeklySummary());

  const calorieTarget = user?.dailyCalorieTarget ?? 0;
  const proteinTarget = user?.dailyProteinTarget ?? 0;

  const stats = useMemo(() => calculateWeeklyStats(dailySummaries), [dailySummaries]);

  const calorieData = useMemo(
    () => buildChartData(dailySummaries, (s) => s.totalCalories),
    [dailySummaries]
  );

  const proteinData = useMemo(
    () => buildChartData(dailySummaries, (s) => s.totalProtein),
    [dailySummaries]
  );

  const carbsData = useMemo(
    () => buildChartData(dailySummaries, (s) => s.totalCarbs || 0),
    [dailySummaries]
  );

  const fatData = useMemo(
    () => buildChartData(dailySummaries, (s) => s.totalFat || 0),
    [dailySummaries]
  );

  const hasData = dailySummaries.some((s) => s.totalCalories > 0);

  const chartConfig = {
    backgroundColor: colors.background,
    backgroundGradientFrom: colors.background,
    backgroundGradientTo: colors.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: borderRadius.md,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.accent,
    },
  };

  const proteinChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
  };

  const carbsChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
  };

  const fatChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
  };

  const renderChart = (
    data: ChartData,
    title: string,
    config: typeof chartConfig,
    unit: string,
    target?: number,
    currentValue?: number
  ) => {
    const hasValidData = hasChartData(data);
    const progress = target && target > 0 && currentValue ? Math.min((currentValue / target) * 100, 100) : undefined;

    return (
      <Card style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>{title}</Text>
          {target && target > 0 && (
            <Text style={styles.chartTarget}>
              {t('home.target')}: {target}{unit}
            </Text>
          )}
        </View>
        
        {target && target > 0 && hasData && currentValue !== undefined && progress !== undefined && (
          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={progress} 
              color={config.color(1)} 
            />
            <Text style={styles.progressText}>
              {Math.round(progress)}% {t('home.consumed').toLowerCase()}
            </Text>
          </View>
        )}

        {hasValidData ? (
          <LineChart
            data={data}
            width={CHART_WIDTH}
            height={180}
            chartConfig={config}
            bezier
            style={styles.chart}
            withInnerLines={false}
            withOuterLines={false}
            withVerticalLines={false}
            withHorizontalLines={true}
          />
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>{t('reports.noData')}</Text>
          </View>
        )}
      </Card>
    );
  };

  const renderStatCard = (
    value: number,
    label: string,
    unit: string,
    colorVal: string,
    targetVal?: number
  ) => {
    const progress = targetVal && targetVal > 0 ? Math.min((value / targetVal) * 100, 100) : undefined;
    
    return (
      <View style={styles.statCard}>
        <Text style={[styles.statValue, { color: colorVal }]}>{value}{unit}</Text>
        <Text style={styles.statLabel}>{label}</Text>
        {progress !== undefined && (
          <ProgressBar 
            progress={progress} 
            color={colorVal} 
          />
        )}
        {targetVal && targetVal > 0 && (
          <Text style={styles.statTarget}>
            / {targetVal}{unit} {t('home.target').toLowerCase()}
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.header}>{t('reports.weekly')}</Text>

      <Card style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>{t('reports.average')}</Text>
        <View style={styles.statsGrid}>
          {renderStatCard(
            stats.avgCalories,
            t('home.calories'),
            ` ${t('units.kcal')}`,
            colors.accent,
            calorieTarget
          )}
          {renderStatCard(
            stats.avgProtein,
            t('home.protein'),
            ` ${t('units.gram')}`,
            colors.secondary,
            proteinTarget
          )}
          {renderStatCard(
            stats.avgCarbs,
            t('profile.carbs'),
            ` ${t('units.gram')}`,
            '#3B82F6'
          )}
          {renderStatCard(
            stats.avgFat,
            t('profile.fat'),
            ` ${t('units.gram')}`,
            '#EF4444'
          )}
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{stats.daysTracked}</Text>
            <Text style={styles.summaryLabel}>{t('history.weekday0').split(',')[0]}s</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{stats.totalMeals}</Text>
            <Text style={styles.summaryLabel}>{t('history.meal')}</Text>
          </View>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>{t('home.calories')}</Text>
      {renderChart(calorieData, t('reports.weeklyCalories'), chartConfig, t('units.kcal'), calorieTarget, stats.avgCalories)}

      <Text style={styles.sectionTitle}>{t('home.protein')}</Text>
      {renderChart(proteinData, t('reports.weeklyProtein'), proteinChartConfig, t('units.gram'), proteinTarget, stats.avgProtein)}

      <Text style={styles.sectionTitle}>{t('profile.carbs')}</Text>
      {renderChart(carbsData, t('reports.weeklyCarbs'), carbsChartConfig, t('units.gram'))}

      <Text style={styles.sectionTitle}>{t('profile.fat')}</Text>
      {renderChart(fatData, t('reports.weeklyFat'), fatChartConfig, t('units.gram'))}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  contentContainer: {
    paddingBottom: spacing.xxl,
  },
  header: {
    ...typography.h1,
    color: colors.textPrimary,
    marginVertical: spacing.md,
  },
  overviewCard: {
    marginBottom: spacing.lg,
  },
  overviewTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surfaceDark,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  statValue: {
    ...typography.h2,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statTarget: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  progressContainer: {
    marginTop: spacing.sm,
  },
  progressText: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  chartTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  chartTarget: {
    ...typography.small,
    color: colors.textMuted,
  },
  chart: {
    borderRadius: borderRadius.md,
    marginLeft: -spacing.md,
  },
  noDataContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    ...typography.body,
    color: colors.textMuted,
  },
  bottomPadding: {
    height: spacing.xl,
  },
});