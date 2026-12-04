import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();
    const imageBase64 = body?.imageBase64 ? String(body.imageBase64) : null;
    const mimeType = body?.mimeType ? String(body.mimeType) : 'image/jpeg';

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      if (imageBase64) {
        return NextResponse.json({
          reply:
            "Rasm qabul qilindi! Hozir demo (kalitsiz) rejim yoqilgan. Taxminiy baholash: 1 porsiya milliy taom o‘rtacha 450–650 kkal (oqsil ~18g, yog‘ ~22g, uglevod ~55g) bo‘ladi. Aniq rasm tahlili uchun Vercel Environment Variables bo‘limiga GEMINI_API_KEY qo‘shing.",
        });
      }

      const lower = prompt.toLowerCase();
      let fallback =
        "Assalomu alaykum! Men KundalikTools AI yordamchisiman. Sizga kredit hisoblash, alifbo o‘girish, ariza yozish yoki kunlik kaloriya normasini aniqlashda yordam bera olaman.";

      if (lower.includes('kredit') || lower.includes('foiz')) {
        fallback =
          "Kreditni kamroq foiz bilan yopish uchun differensial usul qulayroq, lekin boshida oylik to‘lovi kattaroq bo‘ladi. Annuitetda esa har oy bir xil summa to‘laysiz.";
      } else if (lower.includes('kaloriya') || lower.includes('ozish') || lower.includes('vazn')) {
        fallback =
          "Sog‘lom vazn tashlash uchun kunlik normangizdan 300–400 kkal kamroq iste’mol qiling, kuniga kamida 1.8–2.5 litr suv iching va kechki ovqatni yengilroq qiling.";
      } else if (lower.includes('ariza')) {
        fallback =
          "Ariza yozish uchun 'Hujjat va QR' bo‘limidagi tayyor ariza shablonini oching — ism-familiya va tashkilot nomini kiritsangiz, tayyor matn chiqadi.";
      }

      return NextResponse.json({ reply: fallback });
    }

    const parts: Array<Record<string, unknown>> = [];
    if (imageBase64) {
      const cleanBase64 = imageBase64.includes(',')
        ? imageBase64.split(',')[1]
        : imageBase64;
      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: cleanBase64,
        },
      });
      parts.push({
        text:
          prompt ||
          "Ushbu rasmdagi ovqat yoki mahsulotni aniqlang. O‘zbek tilida qisqa va aniq qilib: 1) Taom nomi, 2) Taxminiy porsiya grammi va kaloriyasi (kkal), 3) Oqsil, yog‘ va uglevod (KBJU) taxminiy miqdori, 4) Foydali tavsiya bering. Tibbiy tashxis emasligini eslating.",
      });
    } else {
      parts.push({
        text: `Siz O‘zbekistonlik foydalanuvchilar uchun yaratilgan KundalikTools portalining foydali, qisqa va aniq javob beruvchi o‘zbek tilidagi AI yordamchisisiz. Savol: ${prompt}`,
      });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
        }),
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Javob olishda kichik xatolik yuz berdi, qayta urinib ko‘ring.';

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { reply: 'Server bilan ulanishda xatolik bo‘ldi. Birozdan so‘ng urinib ko‘ring.' },
      { status: 200 }
    );
  }
}
