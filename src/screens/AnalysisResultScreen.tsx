import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useUserStore, useMealStore } from '../store';
import { Button, Input, Card } from '../components';
import { analyzeFoodImage } from '../services/openai';
import { AIAnalysisResult, MealType, FoodItem } from '../types';
import { colors, typography, spacing, borderRadius } from '../theme';

type RouteParams = {
  Analysis: {
    imageUri: string;
    base64: string;
  };
};

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function AnalysisResultScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'Analysis'>>();
  const { imageUri, base64 } = route.params;

  const user = useUserStore((s) => s.user);
  const addMeal = useMealStore((s) => s.addMeal);

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [editedCalories, setEditedCalories] = useState('');
  const [editedProtein, setEditedProtein] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');

  useEffect(() => {
    performAnalysis();
  }, []);

  const performAnalysis = async () => {
    try {
      const result = await analyzeFoodImage(
        base64,
        i18n.language as 'tr' | 'en'
      );
      setAnalysisResult(result);
      setEditedCalories(String(result.calories));
      setEditedProtein(String(result.protein));
    } catch (error) {
      Alert.alert(t('common.error'), t('camera.error'));
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!analysisResult) return;

    const calories = parseInt(editedCalories, 10) || 0;
    const protein = parseInt(editedProtein, 10) || 0;

    addMeal({
      userId: user?.id || 'default',
      photoUri: imageUri,
      mealType: selectedMealType,
      calories,
      protein,
      foodItems: analysisResult.foods,
      aiAnalysis: JSON.stringify(analysisResult),
    });

    navigation.navigate('Home');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>{t('camera.analyzing')}</Text>
      </View>
    );
  }

  const mealTypeLabels: Record<MealType, string> = {
    breakfast: t('analysis.breakfast'),
    lunch: t('analysis.lunch'),
    dinner: t('analysis.dinner'),
    snack: t('analysis.snack'),
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUri }} style={styles.image} />
      </View>

      <Card style={styles.resultCard}>
        <Text style={styles.title}>{t('analysis.title')}</Text>

        <Text style={styles.sectionTitle}>{t('analysis.detectedFoods')}</Text>
        {analysisResult?.foods && analysisResult.foods.length > 0 && (
          <View style={styles.foodList}>
            {analysisResult.foods.map((food: FoodItem, index: number) => (
              <View key={index} style={styles.foodItem}>
                <Text style={styles.foodName}>{food.name}</Text>
                <Text style={styles.foodValues}>
                  {food.calories} kcal | {food.protein}g protein
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>{t('analysis.mealType')}</Text>
        <View style={styles.mealTypeContainer}>
          {MEAL_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.mealTypeButton,
                selectedMealType === type && styles.mealTypeButtonActive,
              ]}
              onPress={() => setSelectedMealType(type)}
            >
              <Text
                style={[
                  styles.mealTypeText,
                  selectedMealType === type && styles.mealTypeTextActive,
                ]}
              >
                {mealTypeLabels[type]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isEditing ? (
          <View style={styles.editContainer}>
            <Input
              label={t('home.calories')}
              value={editedCalories}
              onChangeText={setEditedCalories}
              keyboardType="numeric"
            />
            <Input
              label={t('home.protein')}
              value={editedProtein}
              onChangeText={setEditedProtein}
              keyboardType="numeric"
            />
            <Button
              title={t('common.confirm')}
              onPress={() => setIsEditing(false)}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        ) : (
          <View style={styles.valuesContainer}>
            <View style={styles.valueBox}>
              <Text style={styles.valueNumber}>{editedCalories}</Text>
              <Text style={styles.valueLabel}>{t('units.kcal')}</Text>
            </View>
            <View style={styles.valueBox}>
              <Text style={[styles.valueNumber, { color: colors.secondary }]}>
                {editedProtein}g
              </Text>
              <Text style={styles.valueLabel}>{t('home.protein')}</Text>
            </View>
          </View>
        )}

        {!isEditing && (
          <Button
            title={t('analysis.editValues')}
            variant="secondary"
            onPress={() => setIsEditing(true)}
            style={styles.editButton}
          />
        )}

        <Button
          title={t('analysis.saveMeal')}
          onPress={handleSave}
          style={styles.saveButton}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  imageContainer: {
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: borderRadius.lg,
  },
  resultCard: {
    margin: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  foodList: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  foodItem: {
    marginBottom: spacing.sm,
  },
  foodName: {
    ...typography.body,
    color: colors.textPrimary,
  },
  foodValues: {
    ...typography.caption,
    color: colors.textMuted,
  },
  mealTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
    marginVertical: -spacing.xs,
  },
  mealTypeButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceDark,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mealTypeButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  mealTypeText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  mealTypeTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  valuesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
  },
  valueBox: {
    alignItems: 'center',
  },
  valueNumber: {
    ...typography.h1,
    color: colors.accent,
  },
  valueLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  editContainer: {
    marginVertical: spacing.md,
  },
  editButton: {
    marginTop: spacing.md,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
