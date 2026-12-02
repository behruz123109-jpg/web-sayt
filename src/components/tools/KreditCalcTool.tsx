'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { usePortalPrefs } from '@/context/PortalPreferencesContext';

interface PaymentRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

const KREDIT_STATE_KEY = 'uzbtools_kredit_state_v1';

const PRESETS = [
  { label: '50 mln • 2 yil • 24%', amount: 50000000, months: 24, rate: 24 },
  { label: '100 mln • 3 yil • 22%', amount: 100000000, months: 36, rate: 22 },
  { label: '25 mln • 1 yil • 26%', amount: 25000000, months: 12, rate: 26 },
];

export default function KreditCalcTool() {
  const { recordRecentTool, t } = usePortalPrefs();

  const [amount, setAmount] = useState<number>(50000000);
  const [rate, setRate] = useState<number>(24);
  const [months, setMonths] = useState<number>(24);
  const [type, setType] = useState<'annuity' | 'differential'>('annuity');
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    recordRecentTool('kredit-kalkulyator');
    try {
      const raw = localStorage.getItem(KREDIT_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.amount === 'number') setAmount(parsed.amount);
        if (typeof parsed.rate === 'number') setRate(parsed.rate);
        if (typeof parsed.months === 'number') setMonths(parsed.months);
        if (parsed.type === 'annuity' || parsed.type === 'differential') {
          setType(parsed.type);
        }
      }
    } catch {
      // ignore
    }
  }, [recordRecentTool]);

  useEffect(() => {
    try {
      localStorage.setItem(
        KREDIT_STATE_KEY,
        JSON.stringify({ amount, rate, months, type })
      );
    } catch {
      // ignore
    }
  }, [amount, rate, months, type]);

  const formatMoney = (val: number) =>
    `${new Intl.NumberFormat('uz-UZ').format(Math.round(val))} ${t('so‘m')}`;

  const calculation = useMemo(() => {
    const P = Math.max(0, amount);
    const r = Math.max(0, rate) / 100 / 12;
    const n = Math.max(1, months);

    const schedule: PaymentRow[] = [];
    let totalPayment = 0;
    let balance = P;

    if (type === 'annuity') {
      const monthlyPayment =
        r === 0
          ? P / n
          : (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);

      for (let m = 1; m <= n; m++) {
        const interest = balance * r;
        const principal = monthlyPayment - interest;
        balance = Math.max(0, balance - principal);
        totalPayment += monthlyPayment;

        schedule.push({
          month: m,
          payment: monthlyPayment,
          principal,
          interest,
          balance,
        });
      }
    } else {
      const principalPart = P / n;
      for (let m = 1; m <= n; m++) {
        const interest = balance * r;
        const monthlyPayment = principalPart + interest;
        balance = Math.max(0, balance - principalPart);
        totalPayment += monthlyPayment;

        schedule.push({
          month: m,
          payment: monthlyPayment,
          principal: principalPart,
          interest,
          balance,
        });
      }
    }

    return {
      schedule,
      totalPayment,
      totalInterest: Math.max(0, totalPayment - P),
      firstMonthPayment: schedule[0]?.payment ?? 0,
      lastMonthPayment: schedule[schedule.length - 1]?.payment ?? 0,
    };
  }, [amount, rate, months, type]);

  const handleCopySummary = async () => {
    const summary = [
      `${t('Kredit summasi')}: ${formatMoney(amount)}`,
      `${t('Muddat')}: ${months} ${t('oy')} (${rate}%)`,
      `${type === 'annuity' ? t('Oylik to‘lov') : t('1-oy to‘lovi')}: ${formatMoney(
        calculation.firstMonthPayment
      )}`,
      `${t('Jami foiz')}: ${formatMoney(calculation.totalInterest)}`,
      `${t('Jami to‘lov')}: ${formatMoney(calculation.totalPayment)}`,
    ].join('\n');

    await navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-5">
        {/* Tezkor misollar */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setAmount(p.amount);
                setMonths(p.months);
                setRate(p.rate);
              }}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 transition-colors"
            >
              {t(p.label)}
            </button>
          ))}
        </div>

        {/* To'lov turi */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
          <button
            type="button"
            onClick={() => setType('annuity')}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
              type === 'annuity'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('Annuitet (Bir xil)')}
          </button>
          <button
            type="button"
            onClick={() => setType('differential')}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
              type === 'differential'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('Differensial (Kamayuvchi)')}
          </button>
        </div>

        {/* Inputlar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t('Kredit summasi (so‘m)')}
            </label>
            <input
              type="number"
              min={100000}
              step={1000000}
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold text-base"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              {formatMoney(amount)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t('Yillik foiz stavkasi (%)')}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={rate || ''}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold text-base"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t('Muddat (oy)')}
            </label>
            <input
              type="number"
              min={1}
              max={360}
              value={months || ''}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold text-base"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              {(months / 12).toFixed(1)} {t('yil')}
            </span>
          </div>
        </div>

        {/* Natija bloki */}
        <div className="bg-blue-50/80 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {type === 'annuity' ? t('Oylik to‘lov') : t('1-oy to‘lovi')}
            </p>
            <p className="text-xl font-extrabold text-blue-700 dark:text-blue-400 mt-0.5">
              {formatMoney(calculation.firstMonthPayment)}
            </p>
            {type === 'differential' && (
              <p className="text-xs text-slate-500 mt-0.5">
                {t('Oxirgi oy')}: {formatMoney(calculation.lastMonthPayment)}
              </p>
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('Jami foiz to‘lovi')}
            </p>
            <p className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {formatMoney(calculation.totalInterest)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('Umumiy qaytariladigan summa')}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {formatMoney(calculation.totalPayment)}
            </p>
          </div>
        </div>

        {/* Nusxa olish va jadval tugmalari */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex-1 py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {copiedSummary ? (
              <>
                <Check className="w-4 h-4" />
                <span>{t('Hisob nusxalandi!')}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{t('Xulosani nusxalash')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSchedule(!showSchedule)}
            className="flex-1 py-3.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>
              {showSchedule
                ? t('Jadvalni yashirish')
                : t('Oylik to‘lovlar jadvalini ko‘rish')}
            </span>
            {showSchedule ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {showSchedule && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-3">{t('Oy')}</th>
                  <th className="py-3 px-3">{t('Oylik to‘lov')}</th>
                  <th className="py-3 px-3">{t('Asosiy qarz')}</th>
                  <th className="py-3 px-3">{t('Foiz')}</th>
                  <th className="py-3 px-3">{t('Qoldiq qarz')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {calculation.schedule.map((row) => (
                  <tr
                    key={row.month}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="py-2.5 px-3 font-medium">{row.month}</td>
                    <td className="py-2.5 px-3 font-semibold text-blue-600 dark:text-blue-400">
                      {formatMoney(row.payment)}
                    </td>
                    <td className="py-2.5 px-3">{formatMoney(row.principal)}</td>
                    <td className="py-2.5 px-3 text-amber-600 dark:text-amber-400">
                      {formatMoney(row.interest)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {formatMoney(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
