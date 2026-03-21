import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUserStore, useAppStore } from '../store';
import { Button } from '../components';
import { colors, typography, spacing, borderRadius } from '../theme';
import { Language } from '../types';
import { changeLanguage } from '../i18n';

const { width } = Dimensions.get('window');

interface OnboardingStep {
  key: string;
  emoji: string;
  titleKey: string;
  descKey: string;
}

const STEPS: OnboardingStep[] = [
  { key: 'step1', emoji: '📸', titleKey: 'onboarding.step1Title', descKey: 'onboarding.step1Desc' },
  { key: 'step2', emoji: '🤖', titleKey: 'onboarding.step2Title', descKey: 'onboarding.step2Desc' },
  { key: 'step3', emoji: '📊', titleKey: 'onboarding.step3Title', descKey: 'onboarding.step3Desc' },
];

const LANGUAGES: { code: Language; emoji: string; nameKey: string }[] = [
  { code: 'tr', emoji: '🇹🇷', nameKey: 'onboarding.turkish' },
  { code: 'en', emoji: '🇬🇧', nameKey: 'onboarding.english' },
];

function FadeInView({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, delay]);

  return (
    <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
      {children}
    </Animated.View>
  );
}

export function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('tr');
  const [slideAnim] = useState(new Animated.Value(0));

  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const setUser = useUserStore((s) => s.setUser);

  const handleLanguageSelect = async (lang: Language) => {
    setSelectedLanguage(lang);
    await changeLanguage(lang);
    setUser({ language: lang });
  };

  const animateToStep = (newStep: number) => {
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: newStep > currentStep ? -width : width,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      animateToStep(currentStep + 1);
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      animateToStep(currentStep - 1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGetStarted = () => {
    setOnboardingComplete(true);
  };

  const handleSkip = () => {
    setOnboardingComplete(true);
  };

  if (currentStep === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>{t('common.close')}</Text>
        </TouchableOpacity>

        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeEmoji}>👋</Text>
          <FadeInView>
            <Text style={styles.welcomeTitle}>{t('onboarding.welcome')}</Text>
          </FadeInView>
          <FadeInView delay={100}>
            <Text style={styles.welcomeSubtitle}>{t('onboarding.subtitle')}</Text>
          </FadeInView>
        </View>

        <FadeInView delay={200}>
          <View style={styles.languageSection}>
            <Text style={styles.languageTitle}>{t('onboarding.selectLanguage')}</Text>
            <View style={styles.languageButtons}>
              {LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageButton,
                    selectedLanguage === lang.code && styles.languageButtonActive,
                  ]}
                  onPress={() => handleLanguageSelect(lang.code)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.languageEmoji}>{lang.emoji}</Text>
                  <Text
                    style={[
                      styles.languageText,
                      selectedLanguage === lang.code && styles.languageTextActive,
                    ]}
                  >
                    {t(lang.nameKey)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </FadeInView>

        <View style={styles.footer}>
          <Button
            title={t('common.confirm')}
            onPress={handleNext}
            size="lg"
          />
        </View>
      </SafeAreaView>
    );
  }

  const step = STEPS[currentStep - 1];
  const progress = (currentStep) / (STEPS.length + 1);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>{t('common.close')}</Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        style={[
          styles.stepContainer,
          { transform: [{ translateX: slideAnim }] },
        ]}
      >
        <View style={styles.emojiContainer}>
          <Text style={styles.stepEmojiLarge}>{step.emoji}</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.stepTitle}>{t(step.titleKey)}</Text>
          <Text style={styles.stepDesc}>{t(step.descKey)}</Text>
        </View>
      </Animated.View>

      <View style={styles.dotsContainer}>
        {STEPS.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index + 1 === currentStep && styles.dotActive,
              index + 1 < currentStep && styles.dotCompleted,
            ]}
          />
        ))}
      </View>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={handlePrev}>
            <Text style={styles.backButtonText}>← {t('common.cancel')}</Text>
          </TouchableOpacity>
        )}

        {currentStep === STEPS.length ? (
          <Button
            title={t('onboarding.getStarted')}
            onPress={handleGetStarted}
            size="lg"
          />
        ) : (
          <Button
            title={currentStep === 1 ? t('common.confirm') : `${t('common.confirm')} →`}
            onPress={handleNext}
            size="lg"
          />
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
  skipButton: {
    position: 'absolute',
    top: spacing.xxl,
    right: spacing.lg,
    zIndex: 10,
    padding: spacing.sm,
  },
  skipText: {
    ...typography.body,
    color: colors.textMuted,
  },
  progressContainer: {
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.surfaceDark,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  welcomeEmoji: {
    fontSize: 72,
    marginBottom: spacing.lg,
  },
  welcomeTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  welcomeSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  languageSection: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  languageTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  languageButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  languageButton: {
    flex: 1,
    maxWidth: (width - spacing.xl * 2 - spacing.md) / 2,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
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
    marginBottom: spacing.sm,
  },
  languageText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  languageTextActive: {
    color: colors.primary,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emojiContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  stepEmojiLarge: {
    fontSize: 80,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  stepTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  stepDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  dotCompleted: {
    backgroundColor: colors.primary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  backButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  backButtonText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
