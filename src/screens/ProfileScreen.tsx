import React, { useState, useEffect } from 'react';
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
import { useUserStore } from '../store';
import { Button, Input, Card } from '../components';
import { Gender, Goal } from '../types';
import { colors, typography, spacing, borderRadius } from '../theme';

const GENDERS: Gender[] = ['male', 'female'];
const GOALS: Goal[] = ['lose', 'maintain', 'gain', 'muscle'];

export function ProfileScreen() {
  const { t } = useTranslation();
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [goal, setGoal] = useState<Goal>('maintain');

  useEffect(() => {
    if (user) {
      setHeight(user.height > 0 ? String(user.height) : '');
      setWeight(user.weight > 0 ? String(user.weight) : '');
      setAge(user.age > 0 ? String(user.age) : '');
      setGender(user.gender);
      setGoal(user.goal);
    }
  }, [user]);

  const handleSave = () => {
    const h = parseInt(height, 10);
    const w = parseFloat(weight);
    const a = parseInt(age, 10);

    if (!h || h < 100 || h > 250) {
      Alert.alert(t('common.error'), 'Boy değeri 100-250 cm arasında olmalı');
      return;
    }
    if (!w || w < 30 || w > 300) {
      Alert.alert(t('common.error'), 'Kilo değeri 30-300 kg arasında olmalı');
      return;
    }
    if (!a || a < 10 || a > 120) {
      Alert.alert(t('common.error'), 'Yaş değeri 10-120 arasında olmalı');
      return;
    }

    setUser({
      height: h,
      weight: w,
      age: a,
      gender,
      goal,
    });

    Alert.alert(t('common.success'), t('profile.profileSaved'));
  };

  const genderLabels: Record<Gender, string> = {
    male: t('profile.male'),
    female: t('profile.female'),
  };

  const goalLabels: Record<Goal, string> = {
    lose: t('profile.loseWeight'),
    maintain: t('profile.maintainWeight'),
    gain: t('profile.gainWeight'),
    muscle: t('profile.buildMuscle'),
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>{t('profile.title')}</Text>

        <Card>
          <Input
            label={t('profile.height')}
            value={height}
            onChangeText={setHeight}
            keyboardType="numeric"
            placeholder="170"
          />

          <Input
            label={t('profile.weight')}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            placeholder="70"
          />

          <Input
            label={t('profile.age')}
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
            placeholder="25"
          />

          <Text style={styles.label}>{t('profile.gender')}</Text>
          <View style={styles.optionsRow}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  styles.optionButton,
                  gender === g && styles.optionButtonActive,
                ]}
                onPress={() => setGender(g)}
              >
                <Text
                  style={[
                    styles.optionText,
                    gender === g && styles.optionTextActive,
                  ]}
                >
                  {genderLabels[g]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{t('profile.goal')}</Text>
          <View style={styles.optionsGrid}>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  styles.goalButton,
                  goal === g && styles.goalButtonActive,
                ]}
                onPress={() => setGoal(g)}
              >
                <Text
                  style={[
                    styles.goalText,
                    goal === g && styles.goalTextActive,
                  ]}
                >
                  {goalLabels[g]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {user && user.dailyCalorieTarget > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>{t('profile.calculatedTargets')}</Text>
              <View style={styles.targetsRow}>
                <View style={styles.targetBox}>
                  <Text style={styles.targetValue}>
                    {user.dailyCalorieTarget}
                  </Text>
                  <Text style={styles.targetLabel}>
                    {t('profile.dailyCalorie')}
                  </Text>
                </View>
                <View style={styles.targetBox}>
                  <Text style={[styles.targetValue, { color: colors.secondary }]}>
                    {user.dailyProteinTarget}g
                  </Text>
                  <Text style={styles.targetLabel}>
                    {t('profile.dailyProtein')}
                  </Text>
                </View>
              </View>
            </>
          )}

          <Button
            title={t('profile.saveProfile')}
            onPress={handleSave}
            style={styles.saveButton}
          />
        </Card>
      </ScrollView>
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
  label: {
    ...typography.small,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '500',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  optionButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceDark,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  optionText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  optionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  goalButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceDark,
    borderWidth: 1,
    borderColor: colors.border,
  },
  goalButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  goalText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  goalTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  sectionTitle: {
    ...typography.bodyBold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  targetsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  targetBox: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  targetValue: {
    ...typography.h2,
    color: colors.accent,
  },
  targetLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
