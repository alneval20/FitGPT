import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Meal } from '../types';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';
import { getMealEmoji } from '../utils/calculations';

interface MealCardProps {
  meal: Meal;
  onDelete?: () => void;
}

export function MealCard({ meal, onDelete }: MealCardProps) {
  const { t } = useTranslation();
  const time = new Date(meal.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const mealTypeLabels: Record<string, string> = {
    breakfast: t('analysis.breakfast'),
    lunch: t('analysis.lunch'),
    dinner: t('analysis.dinner'),
    snack: t('analysis.snack'),
  };

  return (
    <View style={styles.card}>
      <Image source={{ uri: meal.photoUri }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.mealTypeContainer}>
            <Text style={styles.emoji}>{getMealEmoji(meal.mealType)}</Text>
            <Text style={styles.mealType}>{mealTypeLabels[meal.mealType]}</Text>
          </View>
          <Text style={styles.time}>{time}</Text>
        </View>

        <View style={styles.nutritionRow}>
          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{meal.calories}</Text>
            <Text style={styles.nutritionLabel}>{t('units.kcal')}</Text>
          </View>
          <View style={styles.nutritionItem}>
            <Text style={[styles.nutritionValue, { color: colors.secondary }]}>
              {meal.protein}g
            </Text>
            <Text style={styles.nutritionLabel}>{t('home.protein')}</Text>
          </View>
        </View>

        {meal.foodItems && meal.foodItems.length > 0 && (
          <Text style={styles.foods} numberOfLines={1}>
            {meal.foodItems.map((f) => f.name).join(', ')}
          </Text>
        )}
      </View>

      {onDelete && (
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Text style={styles.deleteText}>{t('common.delete')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: borderRadius.md,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  mealTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  mealType: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  nutritionRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  nutritionItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  nutritionValue: {
    ...typography.bodyBold,
    color: colors.accent,
  },
  nutritionLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  foods: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  deleteButton: {
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  deleteText: {
    ...typography.caption,
    color: colors.danger,
  },
});
