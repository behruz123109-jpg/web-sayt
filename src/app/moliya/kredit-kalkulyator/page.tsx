import type { Metadata } from 'next';
import KreditCalcTool from '@/components/tools/KreditCalcTool';
import AdBanner from '@/components/ads/AdBanner';

export const metadata: Metadata = {
  title: 'Kredit kalkulyatori — Annuitet va Differensial hisob-kitob',
  description:
    'Kredit summasi, foiz va muddat bo‘yicha oylik to‘lovlar va to‘lovlar jadvalini hisoblang.',
  alternates: {
    canonical: '/moliya/kredit-kalkulyator',
  },
};

export default function KreditKalkulyatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          Onlayn kredit kalkulyatori
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-1">
          Tayyor misollarni tanlang yoki o‘z qiymatlaringizni kiriting — natija saqlanadi.
        </p>
      </div>

      <KreditCalcTool />

      <AdBanner slotId="kredit-calc-bottom" format="horizontal" />
    </div>
  );
}
