'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, Send, Bot, User, Copy, Check } from 'lucide-react';
import { usePortalPrefs } from '@/context/PortalPreferencesContext';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  link?: { label: string; href: string };
}

export default function AiAssistantWidget() {
  const { t } = usePortalPrefs();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Salom! Men UzbTools AI yordamchisiman. Kredit, alifbo o‘girish yoki kerakli vositani topishda yordam beraman.',
    },
  ]);

  const quickPrompts = [
    t('Kreditni qanday hisoblayman?'),
    t('3 xil alifbo qanday ishlaydi?'),
    t('Qaysi vositalar bor?'),
  ];

  const detectQuickLink = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('kredit')) {
      return {
        label: t('Kredit kalkulyatorini ochish'),
        href: '/moliya/kredit-kalkulyator',
      };
    }
    if (lower.includes('lotin') || lower.includes('kirill') || lower.includes('alifbo')) {
      return {
        label: t('Matn o‘girgichni ochish'),
        href: '/hujjat-rasm/lotin-kirill',
      };
    }
    return undefined;
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `${Date.now()}-u`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, mode: 'assistant' }),
      });
      const data = await res.json();
      const replyText: string =
        data?.reply || t('Hozircha javob qaytarib bo‘lmadi, qaytadan urinib ko‘ring.');

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: 'assistant',
          text: replyText,
          link: detectQuickLink(`${trimmed} ${replyText}`),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: 'assistant',
          text: t('Tarmoqda xatolik yuz berdi. Vositalardan bevosita foydalanishingiz mumkin.'),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReply = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-96 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <div>
                <p className="font-semibold text-sm leading-tight">UzbTools AI</p>
                <p className="text-[11px] text-blue-100">{t('Aqlli yordamchi')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t('Yopish')}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 pt-2.5 pb-1.5 flex gap-1.5 overflow-x-auto border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex-1 p-3.5 space-y-3 overflow-y-auto text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{t(m.text)}</p>

                  {m.link && (
                    <Link
                      href={m.link.href}
                      onClick={() => setIsOpen(false)}
                      className="mt-2 inline-block text-xs font-semibold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800"
                    >
                      {m.link.label} →
                    </Link>
                  )}

                  {m.role === 'assistant' && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopyReply(m.id, t(m.text))}
                        className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 inline-flex items-center gap-1"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>{t('Nusxalandi')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{t('Nusxa')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Bot className="w-4 h-4 text-blue-500 animate-pulse" />
                <span>{t('Javob tayyorlanmoqda...')}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('Savol yozing...')}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label={t('Yuborish')}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3.5 rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all font-semibold text-sm"
      >
        <Sparkles className="w-5 h-5" />
        <span>{t('AI Yordamchi')}</span>
      </button>
    </div>
  );
}
