import type { Metadata } from 'next';
import LotinKirillTool from '@/components/tools/LotinKirillTool';
import AdBanner from '@/components/ads/AdBanner';

export const metadata: Metadata = {
  title: '3-Alifbo matn o‘girgich (Lotin, Eski Lotin, Kirill) + AI',
  description:
    'Hozirgi Lotin, Eski Lotin va Kirill alifbolari o‘rtasida xatosiz matn o‘girish va AI tartiblash.',
  alternates: {
    canonical: '/hujjat-rasm/lotin-kirill',
  },
};

export default function LotinKirillPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          3-Alifbo matn o‘girgich
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-1">
          Hozirgi Lotin, Eski Lotin va Kirill o‘rtasida matnni bir zumda o‘giring.
        </p>
      </div>

      <LotinKirillTool />

      <AdBanner slotId="lotin-kirill-mid" format="horizontal" />
    </div>
  );
}
