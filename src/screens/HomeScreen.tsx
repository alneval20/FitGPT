import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useUserStore, useMealStore } from '../store';
import { DailySummaryCard, MealCard, Button } from '../components';
import { colors, typography, spacing, shadows } from '../theme';

export function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const user = useUserStore((s) => s.user);
  const isProfileComplete = useUserStore((s) => s.isProfileComplete);
  const todayMeals = useMealStore((s) => s.getTodayMeals());
  const deleteMeal = useMealStore((s) => s.deleteMeal);

  const totalCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);

  const handleAddMeal = async () => {
    Alert.alert(
      t('camera.takePhoto'),
      '',
      [
        {
          text: t('camera.takePhoto'),
          onPress: async () => {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert(t('common.error'), 'Kamera izni gerekli');
              return;
            }
            pickImage('camera');
          },
        },
        {
          text: t('camera.chooseFromGallery'),
          onPress: async () => {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert(t('common.error'), 'Galeri izni gerekli');
              return;
            }
            pickImage('gallery');
          },
        },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const pickImage = async (type: 'camera' | 'gallery') => {
    try {
      setIsAnalyzing(true);
      const result =
        type === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              quality: 0.8,
              base64: true,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              quality: 0.8,
              base64: true,
            });

      if (!result.canceled && result.assets[0].base64) {
        navigation.navigate('Analysis', {
          imageUri: result.assets[0].uri,
          base64: result.assets[0].base64,
        });
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('camera.error'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteMeal = (mealId: string) => {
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

  if (!isProfileComplete) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.profilePrompt}>
          <Text style={styles.profilePromptTitle}>{t('profile.title')}</Text>
          <Text style={styles.profilePromptText}>
            {t('profile.saveProfile')}
          </Text>
          <Button
            title={t('profile.editProfile')}
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>{t('home.todaySummary')}</Text>

        <DailySummaryCard
          consumedCalories={totalCalories}
          targetCalories={user?.dailyCalorieTarget || 2000}
          consumedProtein={totalProtein}
          targetProtein={user?.dailyProteinTarget || 100}
        />

        <Text style={styles.sectionTitle}>{t('home.todayMeals')}</Text>

        {todayMeals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>{t('home.noMeals')}</Text>
          </View>
        ) : (
          todayMeals.map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              onDelete={() => handleDeleteMeal(meal.id)}
            />
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddMeal}
        activeOpacity={0.8}
        disabled={isAnalyzing}
      >
        <Text style={styles.fabIcon}>{isAnalyzing ? '⏳' : '📷'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  header: {
    ...typography.h1,
    color: colors.textPrimary,
    marginVertical: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  profilePrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  profilePromptTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  profilePromptText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  fabIcon: {
    fontSize: 28,
  },
});
