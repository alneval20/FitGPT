import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../store';
import { Card } from '../components';
import { useTheme } from '../theme';
import { Language } from '../types';

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius, shadows } = theme;

  const setLanguage = useUserStore((s) => s.setLanguage);
  const currentLanguage = i18n.language as Language;

  const handleLanguageChange = async (language: Language) => {
    if (language !== currentLanguage) {
      await i18n.changeLanguage(language);
      setLanguage(language);
    }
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
    sectionTitle: {
      ...typography.small,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
      marginLeft: spacing.xs,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.md,
    },
    rowContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowIcon: {
      fontSize: 20,
      marginRight: spacing.md,
    },
    rowText: {
      ...typography.body,
      color: colors.textPrimary,
    },
    rowArrow: {
      fontSize: 24,
      color: colors.textMuted,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
    languageContainer: {
      paddingVertical: spacing.md,
    },
    languageOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      borderRadius: borderRadius.md,
      marginBottom: spacing.sm,
      backgroundColor: colors.surfaceDark,
      borderWidth: 2,
      borderColor: colors.transparent,
    },
    languageOptionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryLight,
    },
    languageFlag: {
      fontSize: 24,
      marginRight: spacing.md,
    },
    languageLabel: {
      ...typography.body,
      color: colors.textPrimary,
    },
    languageLabelActive: {
      color: colors.primary,
      fontWeight: '600',
    },
    languageNative: {
      ...typography.caption,
      color: colors.textMuted,
      marginLeft: 'auto',
      marginRight: spacing.md,
    },
    languageCheck: {
      fontSize: 18,
      color: colors.primary,
    },
    aboutCard: {
      marginTop: spacing.lg,
    },
    aboutIcon: {
      fontSize: 48,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
    aboutTitle: {
      ...typography.h2,
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    aboutSubtitle: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    aboutFeatureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    aboutFeatureIcon: {
      fontSize: 16,
      marginRight: spacing.sm,
    },
    aboutFeatureText: {
      ...typography.small,
      color: colors.textSecondary,
    },
    versionRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: spacing.lg,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    versionText: {
      ...typography.caption,
      color: colors.textMuted,
    },
  });

  return (
    <SafeAreaView style={s.container}>
      <ScrollView style={s.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={s.header}>{t('settings.title')}</Text>

        <Text style={s.sectionTitle}>{t('settings.editProfile')}</Text>
        <Card>
          <TouchableOpacity
            style={s.row}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <View style={s.rowContent}>
              <Text style={s.rowIcon}>👤</Text>
              <Text style={s.rowText}>{t('profile.title')}</Text>
            </View>
            <Text style={s.rowArrow}>›</Text>
          </TouchableOpacity>
        </Card>

        <Text style={s.sectionTitle}>{t('settings.language')}</Text>
        <Card>
          <View style={s.languageContainer}>
            {LANGUAGES.map((lang) => {
              const isActive = currentLanguage === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    s.languageOption,
                    isActive && s.languageOptionActive,
                  ]}
                  onPress={() => handleLanguageChange(lang.code)}
                  activeOpacity={0.7}
                >
                  <Text style={s.languageFlag}>{lang.flag}</Text>
                  <Text
                    style={[
                      s.languageLabel,
                      isActive && s.languageLabelActive,
                    ]}
                  >
                    {lang.label}
                  </Text>
                  <Text
                    style={[
                      s.languageNative,
                      isActive && s.languageLabelActive,
                    ]}
                  >
                    {lang.code === 'tr' ? 'Turkish' : 'English'}
                  </Text>
                  {isActive && <Text style={s.languageCheck}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <Text style={s.sectionTitle}>{t('settings.about')}</Text>
        <Card style={s.aboutCard}>
          <Text style={s.aboutIcon}>💪</Text>
          <Text style={s.aboutTitle}>FıtGPT</Text>
          <Text style={s.aboutSubtitle}>{t('settings.aboutText')}</Text>

          <View style={s.aboutFeatureRow}>
            <Text style={s.aboutFeatureIcon}>📸</Text>
            <Text style={s.aboutFeatureText}>
              {t('onboarding.step1Title')}
            </Text>
          </View>
          <View style={s.aboutFeatureRow}>
            <Text style={s.aboutFeatureIcon}>🤖</Text>
            <Text style={s.aboutFeatureText}>
              {t('onboarding.step2Title')}
            </Text>
          </View>
          <View style={s.aboutFeatureRow}>
            <Text style={s.aboutFeatureIcon}>📊</Text>
            <Text style={s.aboutFeatureText}>
              {t('onboarding.step3Title')}
            </Text>
          </View>

          <View style={s.versionRow}>
            <Text style={s.versionText}>
              {t('settings.version')} 1.0.0
            </Text>
          </View>
        </Card>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}
