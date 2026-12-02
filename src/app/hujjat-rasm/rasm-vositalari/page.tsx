import type { Metadata } from 'next';
import RasmTool from '@/components/tools/RasmTool';
import AdBanner from '@/components/ads/AdBanner';

export const metadata: Metadata = {
  title: 'Rasm hajmini kichraytirish va 3x4 rasm tayyorlash',
  description:
    'Rasm hajmini (KB/MB) kamaytirish va hujjatlar uchun 3x4 rasmni qirqib yuklab olish — bepul va brauzerda.',
};

export default function RasmVositalariPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Rasm siqish va 3x4 rasm tayyorlash
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1">
          Rasm tanlang — hajmini kichraytiring yoki 3x4 o‘lchamda qirqib yuklab oling.
        </p>
      </div>

      <RasmTool />

      <AdBanner slotId="rasm-vositalari-bottom" format="horizontal" />
    </div>
  );
}
