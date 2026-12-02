import { NextRequest, NextResponse } from 'next/server';

interface AiRequestBody {
  prompt?: string;
  mode?: 'assistant' | 'polish-uzbek';
}

function buildSmartFallback(prompt: string, mode: string): string {
  const clean = prompt.trim();
  const lower = clean.toLowerCase();

  if (mode === 'polish-uzbek') {
    const normalized = clean
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,!?;:])/g, '$1')
      .trim();
    if (!normalized) return '';
    return `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}`;
  }

  if (lower.includes('kredit') || lower.includes('foiz') || lower.includes('oylik')) {
    return (
      'Kredit oylik to‘lovini hisoblash uchun Kredit kalkulyatori sahifasiga o‘ting. ' +
      'Annuitet usulida har oy bir xil summa to‘lanadi, differensial usulda esa asosiy qarz teng bo‘linadi va oylik to‘lov kamayib boradi.'
    );
  }

  if (lower.includes('lotin') || lower.includes('kirill') || lower.includes('alifbo')) {
    return (
      '3-Alifbo matn o‘girgich yordamida Hozirgi Lotin, Eski Lotin (ç, ş, ğ, ö) va Kirill o‘rtasida matnni bir zumda o‘girishingiz mumkin.'
    );
  }

  return (
    `Savolingiz qabul qilindi: "${clean}". ` +
    'Portal vositalaridan ro‘yxatdan o‘tmasdan bepul foydalanishingiz mumkin. ' +
    'To‘liq AI javoblari uchun .env fayliga GEMINI_API_KEY kiriting.'
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const prompt = (body.prompt ?? '').trim();
    const mode = body.mode ?? 'assistant';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Savol yoki matn bo‘sh bo‘lmasligi kerak.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return NextResponse.json({
        reply: buildSmartFallback(prompt, mode),
        source: 'smart-fallback',
      });
    }

    const systemInstruction =
      mode === 'polish-uzbek'
        ? 'Sen o‘zbek tilidagi matnlarning imlo, tinish belgilari va uslubini to‘g‘rilovchi yordamchisan. Faqat to‘g‘rilangan, ravon o‘zbekcha matnni qaytar, ortiqcha izoh yozma.'
        : 'Sen UzbTools.uz kundalik onlayn vositalar portalining qisqa, aniq va foydali javob beruvchi o‘zbek tilidagi AI yordamchisan.';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      return NextResponse.json({
        reply: buildSmartFallback(prompt, mode),
        source: 'smart-fallback',
      });
    }

    const data = await response.json();
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({
      reply: text?.trim() || buildSmartFallback(prompt, mode),
      source: 'gemini',
    });
  } catch {
    return NextResponse.json({
      reply:
        'Vaqtinchalik aloqa uzildi, ammo barcha kalkulyator va konverterlar qurilmangizda ishlamoqda.',
      source: 'smart-fallback',
    });
  }
}
