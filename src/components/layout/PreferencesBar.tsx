'use client';

import { useState } from 'react';
import { Sun, Moon, Share2, Check, Type } from 'lucide-react';
import { usePortalPrefs } from '@/context/PortalPreferencesContext';
import { ScriptMode } from '@/utils/transliterate';

export default function PreferencesBar() {
  const {
    darkMode,
    toggleDarkMode,
    fontScale,
    increaseFont,
    decreaseFont,
    resetFont,
    scriptMode,
    setScriptMode,
    t,
  } = usePortalPrefs();

  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://uzbtools.uz';
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'UzbTools.uz',
          text: t('Foydali onlayn vositalar va kalkulyatorlar portali'),
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // foydalanuvchi ulashish oynasini yopsa
    }
  };

  const scriptOptions: { value: ScriptMode; label: string }[] = [
    { value: 'latin-modern', label: t('Lotin') },
    { value: 'latin-legacy', label: t('Eski Lotin') },
    { value: 'cyrillic', label: t('Кирилл') },
  ];

  return (
    <div className="bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* 3 xil alifbo tanlovi */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          {scriptOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setScriptMode(opt.value)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                scriptMode === opt.value
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Yozuv o'lchami + Qorong'u rejim + Ulashish */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button
              type="button"
              onClick={decreaseFont}
              title={t('Yozuvni kichraytirish')}
              className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold"
            >
              A-
            </button>
            <button
              type="button"
              onClick={resetFont}
              title={t('Asl yozuv o‘lchami')}
              className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1 text-slate-600 dark:text-slate-300"
            >
              <Type className="w-3.5 h-3.5" />
              <span>{fontScale}%</span>
            </button>
            <button
              type="button"
              onClick={increaseFont}
              title={t('Yozuvni kattalashtirish')}
              className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={t('Rejimni almashtirish')}
            className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition-colors"
          >
            {shared ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('Ulashildi')}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('Ulashish')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
