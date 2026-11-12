import React from 'react';
import { useTranslation } from 'react-i18next';
import { setStoredLanguage } from '../i18n';
export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="flex items-center gap-1 rounded-lg border border-[#e2ddd1] bg-white/70 p-0.5">
      <button
        type="button"
        onClick={() => setStoredLanguage('en')}
        className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
          i18n.language === 'en'
            ? 'bg-[#1B5E4A] text-white'
            : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
        }`}
        aria-label="English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setStoredLanguage('zh')}
        className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
          i18n.language === 'zh'
            ? 'bg-[#1B5E4A] text-white'
            : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
        }`}
        aria-label="中文"
      >
        中文
      </button>
    </div>
  );
}
