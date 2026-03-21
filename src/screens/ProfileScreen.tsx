import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../store';
import { Button, Input, Card } from '../components';
import { Gender, Goal } from '../types';
import { useTheme } from '../theme';

const GENDERS: Gender[] = ['male', 'female'];
const GOALS: Goal[] = ['lose', 'maintain', 'gain', 'muscle'];

interface ValidationErrors {
  height?: string;
  weight?: string;
  age?: string;
  manualCalories?: string;
  manualProtein?: string;
}

export function ProfileScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius, shadows } = theme;

  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [goal, setGoal] = useState<Goal>('maintain');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [useManualTargets, setUseManualTargets] = useState(false);
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');

  useEffect(() => {
    if (user) {
      setHeight(user.height > 0 ? String(user.height) : '');
      setWeight(user.weight > 0 ? String(user.weight) : '');
      setAge(user.age > 0 ? String(user.age) : '');
      setGender(user.gender);
      setGoal(user.goal);
      setUseManualTargets(user.useManualTargets || false);
      setManualCalories(user.dailyCalorieTarget > 0 && user.useManualTargets ? String(user.dailyCalorieTarget) : '');
      setManualProtein(user.dailyProteinTarget > 0 && user.useManualTargets ? String(user.dailyProteinTarget) : '');
    }
  }, [user]);

  const validateInputs = useCallback((): boolean => {
    const newErrors: ValidationErrors = {};
    const h = parseInt(height, 10);
    const w = parseFloat(weight);
    const a = parseInt(age, 10);

    if (!height || !h || h < 100 || h > 250) {
      newErrors.height = t('profile.heightError');
    }
    if (!weight || !w || w < 30 || w > 300) {
      newErrors.weight = t('profile.weightError');
    }
    if (!age || !a || a < 10 || a > 120) {
      newErrors.age = t('profile.ageError');
    }

    if (useManualTargets) {
      const mc = parseInt(manualCalories, 10);
      const mp = parseInt(manualProtein, 10);
      if (!manualCalories || !mc || mc < 500 || mc > 10000) {
        newErrors.manualCalories = t('profile.manualCaloriesError');
      }
      if (!manualProtein || !mp || mp < 20 || mp > 500) {
        newErrors.manualProtein = t('profile.manualProteinError');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [height, weight, age, useManualTargets, manualCalories, manualProtein, t]);

  const handleSave = async () => {
    if (!validateInputs()) {
      return;
    }

    setIsSaving(true);
    try {
      const h = parseInt(height, 10);
      const w = parseFloat(weight);
      const a = parseInt(age, 10);

      const userData: Partial<Parameters<typeof setUser>[0]> = {
        height: h,
        weight: w,
        age: a,
        gender,
        goal,
        useManualTargets,
      };

      if (useManualTargets) {
        userData.dailyCalorieTarget = parseInt(manualCalories, 10);
        userData.dailyProteinTarget = parseInt(manualProtein, 10);
      }

      setUser(userData);

      Alert.alert(t('common.success'), t('profile.profileSaved'));
    } catch (error) {
      Alert.alert(t('common.error'), t('profile.saveError'));
    } finally {
      setIsSaving(false);
    }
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

  const s = StyleSheet.create({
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
    profileHeader: {
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    avatarContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.primaryLight,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.md,
      borderWidth: 3,
      borderColor: colors.primary,
    },
    avatarText: {
      fontSize: 40,
    },
    profileName: {
      ...typography.h2,
      color: colors.textPrimary,
    },
    profileSubtext: {
      ...typography.body,
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    label: {
      ...typography.small,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      fontWeight: '500',
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.md,
      marginBottom: spacing.sm,
    },
    sectionIcon: {
      fontSize: 18,
      marginRight: spacing.sm,
    },
    sectionTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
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
      borderWidth: 2,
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
      borderWidth: 2,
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
    targetsSection: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      marginTop: spacing.sm,
    },
    targetsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    targetsIcon: {
      fontSize: 20,
      marginRight: spacing.sm,
    },
    targetsTitle: {
      ...typography.bodyBold,
      color: colors.textPrimary,
    },
    targetsRow: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    targetBox: {
      flex: 1,
      padding: spacing.md,
      backgroundColor: colors.background,
      borderRadius: borderRadius.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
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
    macroIndicators: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: spacing.md,
    },
    macroItem: {
      alignItems: 'center',
    },
    macroValue: {
      ...typography.h3,
      color: colors.textPrimary,
    },
    macroLabel: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xs,
    },
    carbColor: {
      color: colors.carbs,
    },
    fatColor: {
      color: colors.fat,
    },
    manualToggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surfaceDark,
      padding: spacing.md,
      borderRadius: borderRadius.md,
      marginBottom: spacing.md,
    },
    manualToggleLabel: {
      ...typography.body,
      color: colors.textPrimary,
    },
    manualToggleSubtext: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xs,
    },
    manualInputSection: {
      backgroundColor: colors.surfaceDark,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    manualInputRow: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    manualInputHalf: {
      flex: 1,
    },
    autoBadge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.sm,
      alignSelf: 'flex-start',
      marginTop: spacing.xs,
    },
    autoBadgeText: {
      ...typography.caption,
      color: colors.primary,
      fontWeight: '600',
    },
  });

  const calculatedCarbs = user ? Math.round(user.dailyCalorieTarget * 0.4 / 4) : 0;
  const calculatedFat = user ? Math.round(user.dailyCalorieTarget * 0.25 / 9) : 0;

  return (
    <SafeAreaView style={s.container}>
      <ScrollView style={s.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={s.header}>{t('profile.title')}</Text>

        <View style={s.profileHeader}>
          <View style={s.avatarContainer}>
            <Text style={s.avatarText}>💪</Text>
          </View>
          <Text style={s.profileName}>
            {user?.name || t('profile.defaultName')}
          </Text>
          <Text style={s.profileSubtext}>
            {goalLabels[goal]}
          </Text>
        </View>

        <Card variant="elevated">
          <View style={s.sectionHeader}>
            <Text style={s.sectionIcon}>📏</Text>
            <Text style={s.sectionTitle}>{t('profile.bodyMeasurements')}</Text>
          </View>

          <Input
            label={t('profile.height')}
            value={height}
            onChangeText={(text) => {
              setHeight(text);
              if (errors.height) setErrors({ ...errors, height: undefined });
            }}
            keyboardType="numeric"
            placeholder="170"
            error={errors.height}
          />

          <Input
            label={t('profile.weight')}
            value={weight}
            onChangeText={(text) => {
              setWeight(text);
              if (errors.weight) setErrors({ ...errors, weight: undefined });
            }}
            keyboardType="decimal-pad"
            placeholder="70"
            error={errors.weight}
          />

          <Input
            label={t('profile.age')}
            value={age}
            onChangeText={(text) => {
              setAge(text);
              if (errors.age) setErrors({ ...errors, age: undefined });
            }}
            keyboardType="numeric"
            placeholder="25"
            error={errors.age}
          />

          <Text style={s.label}>{t('profile.gender')}</Text>
          <View style={s.optionsRow}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  s.optionButton,
                  gender === g && s.optionButtonActive,
                ]}
                onPress={() => setGender(g)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    s.optionText,
                    gender === g && s.optionTextActive,
                  ]}
                >
                  {genderLabels[g]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.divider} />

          <View style={s.sectionHeader}>
            <Text style={s.sectionIcon}>🎯</Text>
            <Text style={s.sectionTitle}>{t('profile.yourGoal')}</Text>
          </View>

          <View style={s.optionsGrid}>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  s.goalButton,
                  goal === g && s.goalButtonActive,
                ]}
                onPress={() => setGoal(g)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    s.goalText,
                    goal === g && s.goalTextActive,
                  ]}
                >
                  {goalLabels[g]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {user && (
            <View style={s.targetsSection}>
              <View style={s.targetsHeader}>
                <Text style={s.targetsIcon}>📊</Text>
                <Text style={s.targetsTitle}>{t('profile.dailyTargets')}</Text>
              </View>

              <View style={s.manualToggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.manualToggleLabel}>{t('profile.manualTargets')}</Text>
                  <Text style={s.manualToggleSubtext}>{t('profile.manualTargetsHint')}</Text>
                </View>
                <Switch
                  value={useManualTargets}
                  onValueChange={(value) => {
                    setUseManualTargets(value);
                    if (!value) {
                      setManualCalories('');
                      setManualProtein('');
                      setErrors({ ...errors, manualCalories: undefined, manualProtein: undefined });
                    }
                  }}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={useManualTargets ? colors.primary : colors.textMuted}
                />
              </View>

              {useManualTargets ? (
                <View style={s.manualInputSection}>
                  <Text style={s.label}>{t('profile.manualTargetsDescription')}</Text>
                  <View style={s.manualInputRow}>
                    <View style={s.manualInputHalf}>
                      <Input
                        label={t('profile.dailyCalorie')}
                        value={manualCalories}
                        onChangeText={(text) => {
                          setManualCalories(text.replace(/[^0-9]/g, ''));
                          if (errors.manualCalories) setErrors({ ...errors, manualCalories: undefined });
                        }}
                        keyboardType="numeric"
                        placeholder="2000"
                        error={errors.manualCalories}
                      />
                    </View>
                    <View style={s.manualInputHalf}>
                      <Input
                        label={t('profile.dailyProtein')}
                        value={manualProtein}
                        onChangeText={(text) => {
                          setManualProtein(text.replace(/[^0-9]/g, ''));
                          if (errors.manualProtein) setErrors({ ...errors, manualProtein: undefined });
                        }}
                        keyboardType="numeric"
                        placeholder="150"
                        error={errors.manualProtein}
                        suffix="g"
                      />
                    </View>
                  </View>
                </View>
              ) : user.dailyCalorieTarget > 0 ? (
                <>
                  <View style={s.targetsRow}>
                    <View style={s.targetBox}>
                      <Text style={s.targetValue}>
                        {user.dailyCalorieTarget}
                      </Text>
                      <Text style={s.targetLabel}>
                        {t('profile.dailyCalorie')}
                      </Text>
                      <View style={s.autoBadge}>
                        <Text style={s.autoBadgeText}>{t('profile.auto')}</Text>
                      </View>
                    </View>
                    <View style={s.targetBox}>
                      <Text style={[s.targetValue, { color: colors.protein }]}>
                        {user.dailyProteinTarget}g
                      </Text>
                      <Text style={s.targetLabel}>
                        {t('profile.dailyProtein')}
                      </Text>
                      <View style={s.autoBadge}>
                        <Text style={s.autoBadgeText}>{t('profile.auto')}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={s.macroIndicators}>
                    <View style={s.macroItem}>
                      <Text style={[s.macroValue, s.carbColor]}>{calculatedCarbs}g</Text>
                      <Text style={s.macroLabel}>{t('profile.carbs')}</Text>
                    </View>
                    <View style={s.macroItem}>
                      <Text style={[s.macroValue, s.fatColor]}>{calculatedFat}g</Text>
                      <Text style={s.macroLabel}>{t('profile.fat')}</Text>
                    </View>
                  </View>
                </>
              ) : null}
            </View>
          )}

          <Button
            title={t('profile.saveProfile')}
            onPress={handleSave}
            style={s.saveButton}
            loading={isSaving}
            disabled={isSaving}
          />
        </Card>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}
