'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  FileText,
  Car,
  Wallet,
  FileSignature,
  ShieldCheck,
  HeartPulse,
  ArrowRight,
  Sparkles,
  Star,
  Clock,
} from 'lucide-react';
import { ALL_TOOLS, CATEGORIES } from '@/config/toolsData';
import { usePortalPrefs } from '@/context/PortalPreferencesContext';
import AdBanner from '@/components/ads/AdBanner';

const ICON_MAP: Record<string, React.ReactNode> = {
  FileText: <FileText className="w-5 h-5 text-blue-600" />,
  Car: <Car className="w-5 h-5 text-emerald-600" />,
  Wallet: <Wallet className="w-5 h-5 text-amber-600" />,
  FileSignature: <FileSignature className="w-5 h-5 text-purple-600" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5 text-indigo-600" />,
  HeartPulse: <HeartPulse className="w-5 h-5 text-rose-600" />,
};

export default function HomePage() {
  const { favorites, toggleFavorite, recentTools, t } = usePortalPrefs();
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredCategories = CATEGORIES.map((category) => ({
    ...category,
    tools: category.tools.filter((tool) => {
      if (!q) return true;
      return (
        t(tool.title).toLowerCase().includes(q) ||
        t(tool.description).toLowerCase().includes(q) ||
        tool.title.toLowerCase().includes(q)
      );
    }),
  })).filter((category) => category.tools.length > 0);

  const favoriteItems = ALL_TOOLS.filter((tool) => favorites.includes(tool.id));
  const recentItems = recentTools
    .map((id) => ALL_TOOLS.find((tool) => tool.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="space-y-6">
      {/* Hero + Qidiruv */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('3-Alifbo • Qorong‘u rejim • AI Yordamchi')}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t('Kundalik onlayn vositalar va kalkulyatorlar')}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2 max-w-2xl mx-auto">
          {t(
            'Ro‘yxatdan o‘tishsiz, tez va barcha telefonlarga moslashgan kundalik xizmatlar.'
          )}
        </p>

        <div className="relative max-w-lg mx-auto mt-5">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Vosita qidirish (masalan: kredit, lotin)...')}
            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
          />
        </div>
      </section>

      <AdBanner slotId="home-top-banner" format="horizontal" />

      {/* Sevimlilar */}
      {!q && favoriteItems.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <h2 className="text-base sm:text-lg font-bold">{t('Sevimli vositalar')}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favoriteItems.map((tool) => (
              <div
                key={tool.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/40 flex items-center justify-between gap-3"
              >
                <Link href={tool.href} className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate hover:text-blue-600">
                    {t(tool.title)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {t(tool.description)}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavorite(tool.id)}
                  aria-label={t('Sevimlilardan olib tashlash')}
                  className="p-2 rounded-lg text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                >
                  <Star className="w-4 h-4 fill-amber-500" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* So'nggi ishlatilganlar */}
      {!q && recentItems.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <Clock className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300">
              {t('So‘nggi ochilgan vositalar')}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentItems.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                {t(tool.title)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Barcha 6 bo'lim */}
      <div id="katalog" className="space-y-8">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <p className="text-slate-500">
              “{searchQuery}” — {t('bo‘yicha vosita topilmadi.')}
            </p>
          </div>
        ) : (
          filteredCategories.map((category) => (
            <section key={category.id} className="space-y-3">
              <div className="flex items-center gap-2.5 px-1">
                <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  {ICON_MAP[category.iconName]}
                </div>
                <h2 className="text-lg sm:text-xl font-bold">{t(category.title)}</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {category.tools.map((tool) => {
                  const isFav = favorites.includes(tool.id);
                  return (
                    <div
                      key={tool.id}
                      className="group bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={tool.href}
                            className="font-semibold group-hover:text-blue-600 transition-colors"
                          >
                            {t(tool.title)}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(tool.id)}
                            aria-label={t('Sevimlilar')}
                            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                isFav
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-400'
                              }`}
                            />
                          </button>
                        </div>

                        {tool.badge && (
                          <span className="mt-1.5 inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900">
                            {t(tool.badge)}
                          </span>
                        )}

                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                          {t(tool.description)}
                        </p>
                      </div>

                      <Link
                        href={tool.href}
                        className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-medium text-blue-600 dark:text-blue-400"
                      >
                        <span>{t('Ochish')}</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>

      <AdBanner slotId="home-bottom-banner" format="horizontal" />
    </div>
  );
}
