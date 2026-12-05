export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const r = await fetch("https://cbu.uz/uz/arkhiv-kursov-valyut/json/");
      const data = await r.json();
      const rates = { USD: "12057.03", EUR: "13060.17", RUB: "145.76", UZS: "1" };
      let date = "";
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item.Ccy === "USD" || item.Ccy === "EUR" || item.Ccy === "RUB") {
            const nom = parseFloat(item.Nominal || "1") || 1;
            const rt = parseFloat(item.Rate || "0");
            if (rt > 0) rates[item.Ccy] = (rt / nom).toFixed(2);
            if (item.Date) date = item.Date;
          }
        }
      }
      return res.status(200).json({ ok: true, live: true, date, rates });
    } catch {
      return res.status(200).json({
        ok: true,
        live: false,
        date: "2026-12-03",
        rates: { USD: "12057.03", EUR: "13060.17", RUB: "145.76", UZS: "1" },
      });
    }
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

      if (body.action === "admin_login") {
        const expected = process.env.ADMIN_PIN || "2026";
        const ok = String(body.pin || "") === String(expected);
        return res.status(200).json({ ok });
      }

      if (body.action === "feedback") {
        const text = String(body.text || "").trim();
        if (!text) return res.status(400).json({ ok: false });
        const bot = process.env.TELEGRAM_BOT_TOKEN;
        const chat = process.env.TELEGRAM_CHAT_ID;
        if (bot && chat) {
          await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chat,
              text: `💡 KundalikTools — Yangi taklif!\n\n👤 ${body.userEmail || "Mehmon"}\n💬 ${text}`,
            }),
          });
        }
        return res.status(200).json({ ok: true, telegramSent: Boolean(bot && chat) });
      }

      if (body.action === "ai") {
        const key = process.env.GEMINI_API_KEY;
        if (!key) return res.status(200).json({ ok: true, mode: "internal" });

        const parts = [];
        if (body.mode === "food") {
          parts.push({
            text:
              "Sen O‘zbekiston taomlari va ovqatlanish bo‘yicha mutaxassissan. Rasmdagi yoki nomdagi taomni tahlil qilib FAQAT JSON qaytar: " +
              '{"name":"Taom nomi","portion":"1 porsiya","kcal":number,"p":number,"f":number,"c":number,"add":"Yoniga nima qo‘shish va qancha yeyish bo‘yicha qisqa tavsiya"}. ' +
              (body.prompt ? `Izoh: ${body.prompt}` : ""),
          });
        } else if (body.mode === "ocr") {
          parts.push({
            text: "Rasmdagi barcha matnni (o‘zbekcha lotin yoki kirill bo‘lsa ham) xatosiz, asl holicha matn ko‘rinishida chiqarib ber. Ortiqcha izoh yozma.",
          });
        } else {
          parts.push({
            text:
              "Sen KundalikTools portalining kuchli o‘zbek tilidagi AI yordamchisisan. Hujjat yozish (O‘z DSt), moliya/soliq (QQS 12%, JShODS), dasturlash, tarjima, sog‘lom turmush va rasm tahlili (agar rasm yuborilgan bo‘lsa) bo‘yicha aniq, amaliy va tushunarli javob ber.\nSavol: " +
              String(body.prompt || "Ushbu rasmni tahlil qilib tushuntirib ber."),
          });
        }

        if (body.imageBase64) {
          parts.push({
            inlineData: { mimeType: body.mimeType || "image/jpeg", data: body.imageBase64 },
          });
        }

        const payload = {
          contents: [{ role: "user", parts }],
          ...(body.mode === "food" ? { generationConfig: { responseMimeType: "application/json" } } : {}),
        };

        const models = ["gemini-2.0-flash", "gemini-1.5-flash"];
        for (const model of models) {
          const r = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            }
          );
          if (!r.ok) continue;
          const d = await r.json();
          const reply = d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          if (reply) return res.status(200).json({ ok: true, mode: "gemini", reply });
        }
        return res.status(200).json({ ok: true, mode: "internal" });
      }

      return res.status(400).json({ ok: false });
    } catch {
      return res.status(200).json({ ok: false });
    }
  }

  res.status(405).end();
}
