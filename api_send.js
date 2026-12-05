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
        return res.status(200).json({ ok: String(body.pin || "") === String(expected) });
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
        const sysPrompt =
          body.mode === "food"
            ? 'Sen O‘zbekiston taomlari mutaxassisisisan. FAQAT JSON qaytar: {"name":"Taom nomi","portion":"1 porsiya","kcal":number,"p":number,"f":number,"c":number,"add":"Qisqa tavsiya"}.'
            : body.mode === "ocr"
            ? "Rasmdagi barcha matnni (lotin yoki kirill) xatosiz, asl holicha matn ko‘rinishida chiqarib ber."
            : "Sen KundalikTools portalining o‘zbek tilidagi aqlli AI yordamchisisan. Hujjat, moliya (QQS 12%, JShODS), tarjima, sog‘lom turmush va rasm tahlili bo‘yicha aniq va qisqa javob ber.";

        const groqKey = process.env.GROQ_API_KEY;
        if (groqKey) {
          const userContent = body.imageBase64
            ? [
                { type: "text", text: String(body.prompt || "Ushbu rasmni tahlil qilib ber.") },
                { type: "image_url", image_url: { url: `data:${body.mimeType || "image/jpeg"};base64,${body.imageBase64}` } },
              ]
            : String(body.prompt || "");

          const groqModels = body.imageBase64
            ? ["meta-llama/llama-4-scout-17b-16e-instruct"]
            : ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

          for (const gm of groqModels) {
            const gr = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${groqKey}`,
              },
              body: JSON.stringify({
                model: gm,
                messages: [
                  { role: "system", content: sysPrompt },
                  { role: "user", content: userContent },
                ],
                ...(body.mode === "food" ? { response_format: { type: "json_object" } } : {}),
              }),
            });
            if (!gr.ok) continue;
            const gd = await gr.json();
            const reply = gd?.choices?.[0]?.message?.content || "";
            if (reply) return res.status(200).json({ ok: true, mode: "gemini", reply });
          }
        }

        const gemKey = process.env.GEMINI_API_KEY;
        if (gemKey) {
          const parts = [{ text: sysPrompt + "\nSavol: " + String(body.prompt || "Rasmni tahlil qil.") }];
          if (body.imageBase64) {
            parts.push({ inlineData: { mimeType: body.mimeType || "image/jpeg", data: body.imageBase64 } });
          }
          const payload = {
            contents: [{ role: "user", parts }],
            ...(body.mode === "food" ? { generationConfig: { responseMimeType: "application/json" } } : {}),
          };
          for (const model of ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite"]) {
            const r = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${gemKey}`,
              { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
            );
            if (!r.ok) continue;
            const d = await r.json();
            const reply = d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            if (reply) return res.status(200).json({ ok: true, mode: "gemini", reply });
          }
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
