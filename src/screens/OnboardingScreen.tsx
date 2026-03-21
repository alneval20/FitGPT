import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUserStore, useAppStore } from '../store';
import { Button } from '../components';
import { colors, typography, spacing } from '../theme';

const { width } = Dimensions.get('window');

const STEPS = [
  { key: 'step1', emoji: '📸', titleKey: 'onboarding.step1Title', descKey: 'onboarding.step1Desc' },
  { key: 'step2', emoji: '🤖', titleKey: 'onboarding.step2Title', descKey: 'onboarding.step2Desc' },
  { key: 'step3', emoji: '📊', titleKey: 'onboarding.step3Title', descKey: 'onboarding.step3Desc' },
];

export function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<'tr' | 'en'>('tr');
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const setUser = useUserStore((s) => s.setUser);

  const handleLanguageSelect = (lang: 'tr' | 'en') => {
    setSelectedLanguage(lang);
    i18n.changeLanguage(lang);
    setUser({ language: lang });
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setOnboardingComplete(true);
    }
  };

  const handleGetStarted = () => {
    setOnboardingComplete(true);
  };

  if (currentStep === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.languageContainer}>
          <Text style={styles.languageTitle}>{t('onboarding.selectLanguage')}</Text>
          <View style={styles.languageButtons}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                selectedLanguage === 'tr' && styles.languageButtonActive,
              ]}
              onPress={() => handleLanguageSelect('tr')}
            >
              <Text style={styles.languageEmoji}>🇹🇷</Text>
              <Text
                style={[
                  styles.languageText,
                  selectedLanguage === 'tr' && styles.languageTextActive,
                ]}
              >
                {t('onboarding.turkish')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.languageButton,
                selectedLanguage === 'en' && styles.languageButtonActive,
              ]}
              onPress={() => handleLanguageSelect('en')}
            >
              <Text style={styles.languageEmoji}>🇬🇧</Text>
              <Text
                style={[
                  styles.languageText,
                  selectedLanguage === 'en' && styles.languageTextActive,
                ]}
              >
                {t('onboarding.english')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.footer}>
          <Button title={t('common.confirm')} onPress={handleNext} size="lg" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.welcome}>{t('onboarding.welcome')}</Text>
        <Text style={styles.subtitle}>{t('onboarding.subtitle')}</Text>

        <View style={styles.stepsContainer}>
          {STEPS.map((step, index) => (
            <View
              key={step.key}
              style={[
                styles.stepCircle,
                index === currentStep && styles.stepCircleActive,
              ]}
            >
              {index <= currentStep && (
                <Text style={styles.stepEmoji}>{step.emoji}</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.stepContent}>
          <Text style={styles.stepEmojiLarge}>
            {currentStep < STEPS.length ? STEPS[currentStep].emoji : ''}
          </Text>
          <Text style={styles.stepTitle}>
            {t(STEPS[currentStep].titleKey)}
          </Text>
          <Text style={styles.stepDesc}>
            {t(STEPS[currentStep].descKey)}
          </Text>
        </View>

        {currentStep === STEPS.length - 1 ? (
          <Button
            title={t('onboarding.getStarted')}
            onPress={handleGetStarted}
            size="lg"
          />
        ) : (
          <Button title={t('common.close')} onPress={handleNext} size="lg" />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  welcome: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  stepsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.xxl,
  },
  stepCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surfaceDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
  },
  stepCircleActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  stepEmoji: {
    fontSize: 28,
  },
  stepContent: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  stepEmojiLarge: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  stepTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  stepDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  languageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  languageTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  languageButtons: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  languageButton: {
    width: (width - spacing.xl * 2 - spacing.lg) / 2,
    paddingVertical: spacing.xl,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  languageButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  languageEmoji: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  languageText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  languageTextActive: {
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
});
