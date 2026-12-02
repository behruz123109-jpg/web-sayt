import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { Wrench } from 'lucide-react';
import { PortalPreferencesProvider } from '@/context/PortalPreferencesContext';
import PreferencesBar from '@/components/layout/PreferencesBar';
import AiAssistantWidget from '@/components/ai/AiAssistantWidget';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'cyrillic'], display: 'swap' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export const metadata: Metadata = {
  title: {
    default: 'UzbTools.uz — Kundalik Onlayn Vositalar va Kalkulyatorlar Portali',
    template: '%s | UzbTools.uz',
  },
  description:
    'O‘zbekistonliklar uchun bepul onlayn vositalar: 3-alifbo matn o‘girgich, kredit kalkulyatori, AI yordamchi, qorong‘u rejim va sevimli vositalar.',
  openGraph: {
    locale: 'uz_UZ',
    type: 'website',
    siteName: 'UzbTools.uz',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased min-h-screen flex flex-col`}
      >
        <PortalPreferencesProvider>
          <PreferencesBar />

          <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
              <Link
                href="/"
                className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white"
              >
                <span className="bg-blue-600 text-white p-1.5 rounded-lg">
                  <Wrench className="w-5 h-5" />
                </span>
                <span>
                  Uzb<span className="text-blue-600">Tools</span>
                </span>
              </Link>

              <nav className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                <Link
                  href="/hujjat-rasm/lotin-kirill"
                  className="hover:text-blue-600 transition-colors hidden sm:inline"
                >
                  3-Alifbo
                </Link>
                <Link
                  href="/moliya/kredit-kalkulyator"
                  className="hover:text-blue-600 transition-colors hidden sm:inline"
                >
                  Kredit
                </Link>
                <Link
                  href="/#katalog"
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Katalog
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
            {children}
          </main>

          <AiAssistantWidget />

          <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-12">
            <div className="max-w-5xl mx-auto px-4 py-6 text-center sm:flex sm:items-center sm:justify-between text-sm text-slate-500 dark:text-slate-400">
              <p>© {new Date().getFullYear()} UzbTools.uz</p>
              <p className="mt-2 sm:mt-0 text-xs">
                Barcha sozlamalar va hisoblar qurilmangizda qulay saqlanadi.
              </p>
            </div>
          </footer>
        </PortalPreferencesProvider>
      </body>
    </html>
  );
}
