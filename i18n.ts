import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';

const STORAGE_KEY = 'nexpert_lang';

export const defaultNS = 'common';
export const resources = { en: { [defaultNS]: en }, zh: { [defaultNS]: zh } } as const;

const savedLang = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
const lng = savedLang === 'zh' || savedLang === 'en' ? savedLang : 'en';

i18n.use(initReactI18next).init({
  resources,
  lng,
  fallbackLng: 'en',
  defaultNS,
  ns: [defaultNS],
  interpolation: { escapeValue: false },
});

if (typeof document !== 'undefined' && document.documentElement) {
  document.documentElement.lang = lng === 'zh' ? 'zh-Hans' : 'en';
}

export function setStoredLanguage(language: 'en' | 'zh') {
  i18n.changeLanguage(language);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, language);
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
  }
}

export default i18n;
