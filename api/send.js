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
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: String(body.prompt || "") }] }],
            }),
          }
        );
        const d = await r.json();
        const reply = d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        return res.status(200).json({ ok: true, mode: "gemini", reply });
      }

      return res.status(400).json({ ok: false });
    } catch {
      return res.status(200).json({ ok: false });
    }
  }

  res.status(405).end();
}
