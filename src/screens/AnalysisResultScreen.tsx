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
  SafeAreaView,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useUserStore, useMealStore } from '../store';
import { Button, Input, Card, ProgressBar } from '../components';
import { analyzeFoodImage } from '../services/openai';
import { AIAnalysisResult, MealType, FoodItem } from '../types';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';
import { getMealEmoji } from '../utils/calculations';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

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

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    navigation.navigate('Home');
  };

  const handleMealTypeSelect = (type: MealType) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedMealType(type);
  };

  const handleToggleEdit = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsEditing(!isEditing);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('camera.analyzing')}</Text>
          <Text style={styles.loadingSubtext}>
            {i18n.language === 'tr' ? 'Yapay zeka yemekleri analiz ediyor...' : 'AI is analyzing the food...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const mealTypeLabels: Record<MealType, string> = {
    breakfast: t('analysis.breakfast'),
    lunch: t('analysis.lunch'),
    dinner: t('analysis.dinner'),
    snack: t('analysis.snack'),
  };

  const currentCalories = parseInt(editedCalories, 10) || 0;
  const currentProtein = parseInt(editedProtein, 10) || 0;
  const targetCalories = user?.dailyCalorieTarget || 2000;
  const targetProtein = user?.dailyProteinTarget || 100;

  const calorieProgress = targetCalories > 0 ? (currentCalories / targetCalories) * 100 : 0;
  const proteinProgress = targetProtein > 0 ? (currentProtein / targetProtein) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
          <View style={styles.imageOverlay}>
            <Text style={styles.imageOverlayText}>{getMealEmoji(selectedMealType)}</Text>
          </View>
        </View>

        <Card style={styles.resultCard}>
          <Text style={styles.title}>{t('analysis.title')}</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('analysis.detectedFoods')}</Text>
            {analysisResult?.foods && analysisResult.foods.length > 0 ? (
              <View style={styles.foodList}>
                {analysisResult.foods.map((food: FoodItem, index: number) => (
                  <View 
                    key={index} 
                    style={[
                      styles.foodItem,
                      index === analysisResult.foods.length - 1 && styles.foodItemLast
                    ]}
                  >
                    <View style={styles.foodHeader}>
                      <View style={styles.foodBullet} />
                      <Text style={styles.foodName}>{food.name}</Text>
                    </View>
                    <Text style={styles.foodValues}>
                      {food.calories} {t('units.kcal')} | {food.protein}g {t('home.protein')}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyFoods}>
                <Text style={styles.emptyFoodsText}>
                  {i18n.language === 'tr' ? 'Yiyecek tespit edilemedi' : 'No foods detected'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('analysis.mealType')}</Text>
            <View style={styles.mealTypeContainer}>
              {MEAL_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.mealTypeButton,
                    selectedMealType === type && styles.mealTypeButtonActive,
                  ]}
                  onPress={() => handleMealTypeSelect(type)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.mealTypeEmoji}>{getMealEmoji(type)}</Text>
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
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('home.calories')}</Text>
              <TouchableOpacity onPress={handleToggleEdit}>
                <Text style={styles.editLink}>
                  {isEditing ? t('common.cancel') : t('analysis.editValues')}
                </Text>
              </TouchableOpacity>
            </View>

            {isEditing ? (
              <View style={styles.editContainer}>
                <Input
                  label={t('home.calories')}
                  value={editedCalories}
                  onChangeText={setEditedCalories}
                  keyboardType="numeric"
                  containerStyle={styles.inputContainer}
                />
                <Input
                  label={t('home.protein')}
                  value={editedProtein}
                  onChangeText={setEditedProtein}
                  keyboardType="numeric"
                  containerStyle={styles.inputContainer}
                />
                <Button
                  title={t('common.confirm')}
                  onPress={handleToggleEdit}
                  size="sm"
                />
              </View>
            ) : (
              <View style={styles.valuesContainer}>
                <View style={styles.valueBox}>
                  <Text style={styles.valueNumber}>{editedCalories}</Text>
                  <Text style={styles.valueUnit}>{t('units.kcal')}</Text>
                  <ProgressBar
                    progress={calorieProgress}
                    color={colors.calories}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressText}>
                    {Math.round(calorieProgress)}% {t('home.target').toLowerCase()}
                  </Text>
                </View>
                <View style={styles.valueDivider} />
                <View style={styles.valueBox}>
                  <Text style={[styles.valueNumber, { color: colors.protein }]}>
                    {editedProtein}g
                  </Text>
                  <Text style={styles.valueUnit}>{t('home.protein')}</Text>
                  <ProgressBar
                    progress={proteinProgress}
                    color={colors.protein}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressText}>
                    {Math.round(proteinProgress)}% {t('home.target').toLowerCase()}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <Button
            title={t('analysis.saveMeal')}
            onPress={handleSave}
            style={styles.saveButton}
            size="lg"
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
  },
  loadingSubtext: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: borderRadius.xl,
  },
  imageOverlay: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  imageOverlayText: {
    fontSize: 24,
  },
  resultCard: {
    margin: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  editLink: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
  foodList: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
    ...shadows.sm,
  },
  foodItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  foodItemLast: {
    borderBottomWidth: 0,
  },
  foodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  foodBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: spacing.sm,
  },
  foodName: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  foodValues: {
    ...typography.caption,
    color: colors.textMuted,
    marginLeft: spacing.md,
  },
  emptyFoods: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
    alignItems: 'center',
  },
  emptyFoodsText: {
    ...typography.body,
    color: colors.textMuted,
  },
  mealTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    marginHorizontal: -spacing.xs,
  },
  mealTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mealTypeButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  mealTypeEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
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
    marginTop: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    ...shadows.sm,
  },
  valueBox: {
    flex: 1,
    alignItems: 'center',
  },
  valueDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  valueNumber: {
    ...typography.h1,
    color: colors.accent,
  },
  valueUnit: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  progressBar: {
    marginTop: spacing.md,
  },
  progressText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  editContainer: {
    marginTop: spacing.sm,
  },
  inputContainer: {
    marginBottom: spacing.sm,
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
