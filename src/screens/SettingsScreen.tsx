import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../store';
import { Card } from '../components';
import { colors, typography, spacing, borderRadius } from '../theme';

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const user = useUserStore((s) => s.user);
  const setLanguage = useUserStore((s) => s.setLanguage);

  const isTurkish = i18n.language === 'tr';

  const handleLanguageToggle = () => {
    const newLang = isTurkish ? 'en' : 'tr';
    i18n.changeLanguage(newLang);
    setLanguage(newLang);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{t('settings.title')}</Text>

        <Card>
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.rowText}>{t('settings.editProfile')}</Text>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowText}>{t('settings.language')}</Text>
            <View style={styles.languageToggle}>
              <Text
                style={[
                  styles.langLabel,
                  isTurkish && styles.langLabelActive,
                ]}
              >
                TR
              </Text>
              <Switch
                value={!isTurkish}
                onValueChange={handleLanguageToggle}
                trackColor={{ false: colors.primary, true: colors.surfaceDark }}
                thumbColor={colors.background}
              />
              <Text
                style={[
                  styles.langLabel,
                  !isTurkish && styles.langLabelActive,
                ]}
              >
                EN
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>{t('settings.about')}</Text>
          <Text style={styles.aboutText}>{t('settings.aboutText')}</Text>
          <Text style={styles.version}>{t('settings.version')} 1.0.0</Text>
        </Card>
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
    paddingHorizontal: spacing.md,
  },
  header: {
    ...typography.h1,
    color: colors.textPrimary,
    marginVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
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
    marginVertical: spacing.xs,
  },
  languageToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  langLabel: {
    ...typography.small,
    color: colors.textMuted,
  },
  langLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  aboutCard: {
    marginTop: spacing.lg,
  },
  aboutTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  aboutText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  version: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
});
