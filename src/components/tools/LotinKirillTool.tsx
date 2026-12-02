'use client';

import { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  Trash2,
  ArrowLeftRight,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  ScriptMode,
  convertBetweenScripts,
} from '@/utils/transliterate';
import { usePortalPrefs } from '@/context/PortalPreferencesContext';

const TOOL_STATE_KEY = 'uzbtools_lotin_kirill_state_v1';

const SAMPLE_TEXTS: Record<ScriptMode, string> = {
  'latin-modern':
    "O'zbekiston Respublikasida raqamli xizmatlar jadal rivojlanmoqda. Har bir fuqaro tez va qulay vositalardan foydalanishi mumkin.",
  'latin-legacy':
    "Özbəkiston Rəspublikasida raqamli xizmatlar jadal rivojlanmoqda. Har bir fuqaro təz va qulay vositalardan foydalanishi mumkin.",
  cyrillic:
    'Ўзбекистон Республикасида рақамли хизматлар жадал ривожланмоқда. Ҳар бир фуқаро тез ва қулай воситалардан фойдаланиши мумкин.',
};

export default function LotinKirillTool() {
  const { scriptMode, recordRecentTool, t } = usePortalPrefs();

  const [sourceText, setSourceText] = useState('');
  const [fromScript, setFromScript] = useState<ScriptMode>('latin-modern');
  const [toScript, setToScript] = useState<ScriptMode>('cyrillic');
  const [copied, setCopied] = useState(false);
  const [polishing, setPolishing] = useState(false);

  useEffect(() => {
    recordRecentTool('lotin-kirill');
    try {
      const raw = localStorage.getItem(TOOL_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.sourceText === 'string') setSourceText(parsed.sourceText);
        if (parsed.fromScript) setFromScript(parsed.fromScript);
        if (parsed.toScript) setToScript(parsed.toScript);
      }
    } catch {
      // ignore
    }
  }, [recordRecentTool]);

  useEffect(() => {
    try {
      localStorage.setItem(
        TOOL_STATE_KEY,
        JSON.stringify({ sourceText, fromScript, toScript })
      );
    } catch {
      // ignore
    }
  }, [sourceText, fromScript, toScript]);

  const convertedText = convertBetweenScripts(sourceText, fromScript, toScript);

  const handleCopy = async () => {
    if (!convertedText) return;
    await navigator.clipboard.writeText(convertedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSwap = () => {
    setFromScript(toScript);
    setToScript(fromScript);
    setSourceText(convertedText);
  };

  const handleAiPolish = async () => {
    if (!sourceText.trim() || polishing) return;
    setPolishing(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: sourceText, mode: 'polish-uzbek' }),
      });
      const data = await res.json();
      if (data?.reply) {
        setSourceText(data.reply);
      }
    } finally {
      setPolishing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
      {/* Alifbo yo'nalish paneli */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl">
        <select
          value={fromScript}
          onChange={(e) => setFromScript(e.target.value as ScriptMode)}
          aria-label={t('Manba alifbosi')}
          className="flex-1 px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold"
        >
          <option value="latin-modern">{t('Hozirgi Lotin (O‘, G‘, Sh, Ch)')}</option>
          <option value="latin-legacy">{t('Eski Lotin (ç, ş, ğ, ö)')}</option>
          <option value="cyrillic">{t('Кириллча (Ў, Ғ, Ш, Ч)')}</option>
        </select>

        <button
          type="button"
          onClick={handleSwap}
          title={t('Alifbolarni almashtirish')}
          className="self-center p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:scale-95 transition-all"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <select
          value={toScript}
          onChange={(e) => setToScript(e.target.value as ScriptMode)}
          aria-label={t('Natija alifbosi')}
          className="flex-1 px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-blue-600 dark:text-blue-400"
        >
          <option value="cyrillic">{t('Кириллча (Ў, Ғ, Ш, Ч)')}</option>
          <option value="latin-modern">{t('Hozirgi Lotin (O‘, G‘, Sh, Ch)')}</option>
          <option value="latin-legacy">{t('Eski Lotin (ç, ş, ğ, ö)')}</option>
        </select>
      </div>

      {/* Tezkor namuna tugmasi */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSourceText(SAMPLE_TEXTS[fromScript])}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-blue-600" />
          <span>{t('Namuna matn qo‘yish')}</span>
        </button>
        <span className="text-xs text-slate-400">
          {t('Kiritilgan matn avtomatik saqlanadi')}
        </span>
      </div>

      {/* Matn maydonlari */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Matnni kiriting')}</span>
            <span>{sourceText.length}</span>
          </div>
          <textarea
            rows={6}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder={t('Matnni shu yerga yozing yoki joylang...')}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none text-base resize-y"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Tayyor natija')}</span>
            <span>{convertedText.length}</span>
          </div>
          <textarea
            rows={6}
            readOnly
            value={convertedText}
            placeholder={t('Natija shu yerda ko‘rinadi...')}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-blue-50/40 dark:bg-blue-950/20 focus:outline-none text-base resize-y"
          />
        </div>
      </div>

      {/* Katta qulay tugmalar */}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!convertedText}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-semibold text-base transition-all active:scale-[0.99]"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              <span>{t('Nusxa olindi!')}</span>
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              <span>{t('Natijadan nusxa olish')}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleAiPolish}
          disabled={!sourceText.trim() || polishing}
          className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 disabled:opacity-50 text-indigo-700 dark:text-indigo-300 font-semibold text-sm sm:text-base transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>{polishing ? t('Tartiblanmoqda...') : t('AI Tartiblash')}</span>
        </button>

        <button
          type="button"
          onClick={() => setSourceText('')}
          disabled={!sourceText}
          className="sm:w-auto flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 font-medium text-base transition-all"
        >
          <Trash2 className="w-5 h-5" />
          <span>{t('Tozalash')}</span>
        </button>
      </div>
    </div>
  );
}
