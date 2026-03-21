import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import tr from './tr';
import en from './en';
import { Language } from '../types';

export const SUPPORTED_LANGUAGES: Language[] = ['tr', 'en'];

export const LANGUAGE_NAMES: Record<Language, string> = {
  tr: 'Türkçe',
  en: 'English',
};

i18n.use(initReactI18next).init({
  resources: {
    tr: { translation: tr },
    en: { translation: en },
  },
  lng: 'tr',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: 'v4',
});

export const changeLanguage = async (language: Language): Promise<void> => {
  await i18n.changeLanguage(language);
};

export const getCurrentLanguage = (): Language => {
  return i18n.language as Language;
};

export const isLanguageSupported = (lang: string): lang is Language => {
  return SUPPORTED_LANGUAGES.includes(lang as Language);
};

export default i18n;
