import type { Metadata } from 'next';
import OddiyCalcTool from '@/components/tools/OddiyCalcTool';
import AdBanner from '@/components/ads/AdBanner';

export const metadata: Metadata = {
  title: 'Onlayn oddiy kalkulyator',
  description:
    'Tezkor onlayn kalkulyator: qo‘shish, ayirish, ko‘paytirish, bo‘lish va foiz hisoblash.',
};

export default function OddiyKalkulyatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Onlayn kalkulyator
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1">
          Kundalik hisob-kitoblar uchun tezkor kalkulyator.
        </p>
      </div>

      <OddiyCalcTool />

      <AdBanner slotId="oddiy-kalkulyator-bottom" format="horizontal" />
    </div>
  );
}
