'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ScriptMode, uiText } from '@/utils/transliterate';

interface PortalPreferencesContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  fontScale: number;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  scriptMode: ScriptMode;
  setScriptMode: (mode: ScriptMode) => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  recentTools: string[];
  recordRecentTool: (toolId: string) => void;
  t: (modernText: string) => string;
}

const PortalPreferencesContext = createContext<PortalPreferencesContextValue | null>(
  null
);

const STORAGE_KEY = 'uzbtools_prefs_v1';

export function PortalPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [darkMode, setDarkMode] = useState(false);
  const [fontScale, setFontScale] = useState(100);
  const [scriptMode, setScriptMode] = useState<ScriptMode>('latin-modern');
  const [favorites, setFavorites] = useState<string[]>([
    'lotin-kirill',
    'kredit-kalkulyator',
  ]);
  const [recentTools, setRecentTools] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.darkMode === 'boolean') setDarkMode(parsed.darkMode);
        if (typeof parsed.fontScale === 'number') setFontScale(parsed.fontScale);
        if (
          parsed.scriptMode === 'latin-modern' ||
          parsed.scriptMode === 'latin-legacy' ||
          parsed.scriptMode === 'cyrillic'
        ) {
          setScriptMode(parsed.scriptMode);
        }
        if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
        if (Array.isArray(parsed.recentTools)) setRecentTools(parsed.recentTools);
      }
    } catch {
      // storage o'qilmasa sukut qiymatlar qoladi
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.style.fontSize = `${(fontScale / 100) * 16}px`;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          darkMode,
          fontScale,
          scriptMode,
          favorites,
          recentTools,
        })
      );
    } catch {
      // ignore write errors
    }
  }, [darkMode, fontScale, scriptMode, favorites, recentTools, hydrated]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const increaseFont = () => setFontScale((prev) => Math.min(125, prev + 5));
  const decreaseFont = () => setFontScale((prev) => Math.max(90, prev - 5));
  const resetFont = () => setFontScale(100);

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const recordRecentTool = (toolId: string) => {
    setRecentTools((prev) => [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 6));
  };

  const t = (modernText: string) => uiText(modernText, scriptMode);

  return (
    <PortalPreferencesContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        fontScale,
        increaseFont,
        decreaseFont,
        resetFont,
        scriptMode,
        setScriptMode,
        favorites,
        toggleFavorite,
        recentTools,
        recordRecentTool,
        t,
      }}
    >
      {children}
    </PortalPreferencesContext.Provider>
  );
}

export function usePortalPrefs() {
  const ctx = useContext(PortalPreferencesContext);
  if (!ctx) {
    throw new Error('usePortalPrefs must be used inside PortalPreferencesProvider');
  }
  return ctx;
}
