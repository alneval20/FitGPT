import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { useMealStore } from '../store';
import { MealCard } from '../components';
import { Meal } from '../types';
import { colors, typography, spacing } from '../theme';

export function HistoryScreen() {
  const { t } = useTranslation();
  const meals = useMealStore((s) => s.meals);
  const deleteMeal = useMealStore((s) => s.deleteMeal);

  const groupedMeals = useMemo(() => {
    const groups: Record<string, Meal[]> = {};

    meals.forEach((meal) => {
      const date = new Date(meal.createdAt).toISOString().split('T')[0];
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(meal);
    });

    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, meals]) => ({
        date,
        meals: meals.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
      }));
  }, [meals]);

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

    return `${weekday}, ${date.getDate()} ${date.toLocaleDateString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long' })}`;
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

  const renderItem = ({ item }: { item: { date: string; meals: Meal[] } }) => (
    <View style={styles.dateGroup}>
      <Text style={styles.dateHeader}>{formatDate(item.date)}</Text>
      {item.meals.map((meal) => (
        <MealCard
          key={meal.id}
          meal={meal}
          onDelete={() => handleDelete(meal.id)}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>{t('history.title')}</Text>

      {groupedMeals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyText}>{t('history.noHistory')}</Text>
        </View>
      ) : (
        <FlatList
          data={groupedMeals}
          renderItem={renderItem}
          keyExtractor={(item) => item.date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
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
  listContent: {
    paddingBottom: spacing.xxl,
  },
  dateGroup: {
    marginBottom: spacing.lg,
  },
  dateHeader: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
});
