'use client';

import { usePortalPrefs } from '@/context/PortalPreferencesContext';

interface AdBannerProps {
  slotId?: string;
  format?: 'horizontal' | 'rectangle';
  className?: string;
}

export default function AdBanner({
  slotId = '0000000000',
  format = 'horizontal',
  className = '',
}: AdBannerProps) {
  const { t } = usePortalPrefs();

  const heightClass =
    format === 'horizontal'
      ? 'min-h-[90px] sm:min-h-[100px]'
      : 'min-h-[250px]';

  return (
    <div
      className={`w-full overflow-hidden rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-col items-center justify-center text-center my-4 ${heightClass} ${className}`}
      aria-label={t('Reklama maydoni')}
    >
      <span className="text-[11px] uppercase tracking-wider text-slate-400">
        {t('Reklama')} • {slotId}
      </span>
      <p className="text-xs text-slate-400 mt-0.5">
        {t('Google AdSense / Yandex Direct banner joyi')}
      </p>
    </div>
  );
}
