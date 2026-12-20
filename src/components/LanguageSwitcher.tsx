import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGE_OPTIONS } from '../lib/i18n';

interface LanguageSwitcherProps {
  compact?: boolean;
  showFullNames?: boolean;
}

export default function LanguageSwitcher({
  compact = false,
  showFullNames = false,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.languageLabel}
      className="inline-flex items-center rounded-full bg-surface-light border border-rui-grey-20 p-1 gap-0.5"
    >
      {!compact && <Globe size={14} className="text-[#505a63] ml-2 mr-1 shrink-0" />}
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            title={opt.label}
            className={`rounded-full font-medium transition-colors cursor-pointer ${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1 text-xs'
            } ${
              active
                ? 'bg-revolut-dark text-white'
                : 'text-[#505a63] hover:text-revolut-dark'
            }`}
          >
            {showFullNames ? opt.label : opt.short}
          </button>
        );
      })}
    </div>
  );
}
