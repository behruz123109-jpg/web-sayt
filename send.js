const fs = require("fs");
const TEST_STORE_PATH = "/tmp/kt_test_results.json";
const TEST_DEFS_PATH = "/tmp/kt_test_defs.json";

globalThis.__ktResults = globalThis.__ktResults || null;
globalThis.__ktDefs = globalThis.__ktDefs || null;

function readJson(filePath, cacheKey) {
  if (globalThis[cacheKey]) return globalThis[cacheKey];
  try {
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, "utf8") || "{}");
      globalThis[cacheKey] = data;
      return data;
    }
  } catch (e) {}
  globalThis[cacheKey] = {};
  return globalThis[cacheKey];
}

function writeJson(filePath, cacheKey, store) {
  globalThis[cacheKey] = store;
  try {
    const keys = Object.keys(store);
    if (keys.length > 250) delete store[keys[0]];
    fs.writeFileSync(filePath, JSON.stringify(store));
  } catch (e) {}
}

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, reason: "no_telegram_env" };

  try {
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true })
    });
    const data = await resp.json();
    return { ok: Boolean(data && data.ok), data };
  } catch (e) {
    return { ok: false, reason: e.message };
  }
}

function buildAiSystemPrompt(mode, ratesInfo) {
  if (mode === "ocr") {
    return "Rasmdagi barcha matnni aniq va xatosiz o‘qib, faqat matnning o‘zini qaytar. Izoh yozma.";
  }
  if (mode === "parse_test") {
    return 'Rasmdagi yoki matndagi test savollarini ajratib, FAQAT quyidagi JSON massiv formatida qaytar (boshqa matn yozma): [{"q":"Savol matni","opts":["A variant","B variant","C variant","D variant"],"ans":0}]. Agar to‘g‘ri javob belgilanmagan bo‘lsa ans:0 qo‘y.';
  }
  if (mode === "food") {
    return 'Sen ovqat va kaloriya tahlilchisisiz. Rasmdagi taomni aniqlab, FAQAT quyidagi JSON formatda javob qaytar (markdown belgilarsiz): {"name":"Taom nomi","portion":"Taxminiy porsiya (g)","kcal":500,"p":20,"f":18,"c":60,"add":"O‘zbek tilida qisqa foydali tavsiya"}';
  }
  return `Sen KundalikTools portalining kuchli, aqlli va do‘stona o‘zbek tilidagi AI yordamchisisisan.
Qoidalar:
1. O‘zbekiston qonunchiligi va stavkalari: QQS = 12%, JShODS = 12%, Elektr ijtimoiy norma = 200 kVtgacha 450 so‘m (undan yuqori 900 so‘m), Gaz = 100 m³gacha 650 so‘m (undan yuqori 1500 so‘m).
2. Joriy CBU kurslar: ${ratesInfo || "1 USD ≈ 12850 so‘m, 1 EUR ≈ 13650 so‘m, 1 RUB ≈ 132.5 so‘m"}.
3. Aniq hisob-kitob qil, qisqa va tushunarli javob ber.
4. Agar foydalanuvchi biror vositani ochishni so‘rasa, javob oxirida [[OPEN:tool_id]] yoz (masalan: [[OPEN:mygov-dtm]], [[OPEN:anticheat-test]], [[OPEN:passport-tool]], [[OPEN:doc-scanner]], [[OPEN:signature-pad]], [[OPEN:loan]], [[OPEN:currency]], [[OPEN:templates]]).`;
}

async function callGroq({ prompt, imageBase64, mimeType, mode, history, ratesInfo }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const systemPrompt = buildAiSystemPrompt(mode, ratesInfo);
  const userText = mode === "ocr" ? "Rasmdagi matnni o‘qib ber." : mode === "parse_test" ? (prompt || "Test savollarini JSON qilib ajrat.") : mode === "food" ? "Taomni tahlil qil." : (prompt || "Yordam ber.");

  const messages = [{ role: "system", content: systemPrompt }];
  if (!imageBase64 && Array.isArray(history) && mode !== "ocr" && mode !== "parse_test" && mode !== "food") {
    for (const h of history.slice(-6)) {
      if (h && h.text && (h.role === "user" || h.role === "assistant")) {
        messages.push({ role: h.role, content: String(h.text).slice(0, 800) });
      }
    }
  }
  if (imageBase64) {
    messages.push({
      role: "user",
      content: [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: `data:${mimeType || "image/jpeg"};base64,${imageBase64}` } }
      ]
    });
  } else {
    messages.push({ role: "user", content: userText });
  }

  const model = imageBase64 ? "llama-3.2-11b-vision-preview" : "llama-3.3-70b-versatile";
  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, temperature: mode === "parse_test" || mode === "food" ? 0.2 : 0.45, max_tokens: 2000 })
  });

  if (!resp.ok) return null;
  const data = await resp.json();
  let reply = data?.choices?.[0]?.message?.content?.trim();
  if (reply && (mode === "food" || mode === "parse_test")) {
    reply = reply.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  }
  return reply || null;
}

async function callGemini({ prompt, imageBase64, mimeType, mode, history, ratesInfo }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const instruction = buildAiSystemPrompt(mode, ratesInfo);
  const userText = mode === "ocr" ? "Rasmdagi matnni o‘qib ber." : mode === "parse_test" ? (prompt || "Test savollarini JSON qilib ajrat.") : mode === "food" ? "Taomni tahlil qil." : (prompt || "Yordam ber.");

  let histText = "";
  if (!imageBase64 && Array.isArray(history) && mode !== "ocr" && mode !== "parse_test" && mode !== "food") {
    histText = history.slice(-6).map(h => `${h.role === "user" ? "Foydalanuvchi" : "AI"}: ${String(h.text || "").slice(0, 500)}`).join("\n") + "\n";
  }

  const parts = [{ text: `${instruction}\n\n${histText}Foydalanuvchi: ${userText}` }];
  if (imageBase64) parts.push({ inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } });

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts }] }) }
  );

  if (!resp.ok) return null;
  const data = await resp.json();
  let reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (reply && (mode === "food" || mode === "parse_test")) {
    reply = reply.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  }
  return reply || null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    const code = req.query && req.query.code ? String(req.query.code).trim() : "";
    if (code) {
      const defs = readJson(TEST_DEFS_PATH, "__ktDefs");
      return res.status(200).json({ ok: Boolean(defs[code]), test: defs[code] || null });
    }
    const testId = req.query && req.query.testId ? String(req.query.testId).trim() : "";
    if (testId) {
      const store = readJson(TEST_STORE_PATH, "__ktResults");
      return res.status(200).json({ testId, entries: store[testId] || [] });
    }
    try {
      const cbuResp = await fetch("https://cbu.uz/uz/arkhiv-kursov-valyut/json/");
      if (cbuResp.ok) {
        const arr = await cbuResp.json();
        const wanted = ["USD", "EUR", "RUB", "GBP", "KZT", "TRY", "CNY"];
        const rates = { UZS: "1" };
        let date = "";
        for (const item of arr) {
          if (wanted.includes(item.Ccy)) {
            const nom = parseFloat(item.Nominal || "1") || 1;
            const rt = parseFloat(item.Rate || "0");
            if (rt > 0) rates[item.Ccy] = (rt / nom).toFixed(2);
            if (!date && item.Date) date = item.Date;
          }
        }
        return res.status(200).json({ live: true, date, rates });
      }
    } catch (e) {}
    return res.status(200).json({
      live: false,
      date: "Offline zaxira",
      rates: { USD: "12850.00", EUR: "13650.00", RUB: "132.50", UZS: "1" }
    });
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { action } = body;

    if (action === "admin_login") {
      const expected = process.env.ADMIN_PIN || "2026";
      return res.status(200).json({ ok: String(body.pin || "") === String(expected) });
    }

    if (action === "feedback") {
      const txt = String(body.text || "").trim().slice(0, 1000);
      if (!txt) return res.status(400).json({ ok: false });
      const msg = `💡 <b>KundalikTools — Yangi taklif</b>\n\n📝 ${txt}\n🕒 ${new Date().toISOString().slice(0, 16).replace("T", " ")}`;
      const tg = await sendTelegram(msg);
      return res.status(200).json({ ok: true, telegram: tg.ok });
    }

    if (action === "save_test") {
      const code = String(body.code || "").trim();
      const test = body.test;
      if (!code || !test) return res.status(400).json({ ok: false });
      const defs = readJson(TEST_DEFS_PATH, "__ktDefs");
      defs[code] = test;
      writeJson(TEST_DEFS_PATH, "__ktDefs", defs);
      return res.status(200).json({ ok: true, code });
    }

    if (action === "test_start") {
      const { testId = "default", studentName = "Noma’lum", studentGroup = "-" } = body;
      const store = readJson(TEST_STORE_PATH, "__ktResults");
      const list = store[testId] || [];
      if (!list.find(x => x.studentName === studentName && x.status === "active")) {
        list.unshift({
          studentName, studentGroup, status: "active",
          score: 0, total: 0, percent: 0, timeSpent: "00:00",
          updatedAt: new Date().toISOString().slice(11, 19)
        });
      }
      store[testId] = list.slice(0, 100);
      writeJson(TEST_STORE_PATH, "__ktResults", store);
      return res.status(200).json({ ok: true });
    }

    if (action === "test_result") {
      const { testId = "default", testTitle = "Onlayn Test", studentName = "Noma’lum", studentGroup = "-", score = 0, total = 0, percent = 0, timeSpent = "00:00" } = body;
      const store = readJson(TEST_STORE_PATH, "__ktResults");
      const list = store[testId] || [];
      const idx = list.findIndex(x => x.studentName === studentName && x.status === "active");
      const entry = {
        studentName, studentGroup, status: "done", score, total, percent, timeSpent,
        updatedAt: new Date().toISOString().slice(11, 19)
      };
      if (idx >= 0) list[idx] = entry;
      else list.unshift(entry);
      store[testId] = list.slice(0, 100);
      writeJson(TEST_STORE_PATH, "__ktResults", store);

      const msg = `📝 <b>Onlayn Test (${testId})</b>\n📚 ${testTitle}\n👤 ${studentName} (${studentGroup})\n🎯 ${score}/${total} (${percent}%) • ⏱ ${timeSpent}`;
      await sendTelegram(msg);
      return res.status(200).json({ ok: true });
    }

    if (action === "ai") {
      const { prompt, imageBase64, mimeType, mode, history, ratesInfo } = body;
      let reply = null;
      if (process.env.GROQ_API_KEY) reply = await callGroq({ prompt, imageBase64, mimeType, mode, history, ratesInfo });
      if (!reply && process.env.GEMINI_API_KEY) reply = await callGemini({ prompt, imageBase64, mimeType, mode, history, ratesInfo });
      if (reply) return res.status(200).json({ mode: "gemini", reply });
      return res.status(200).json({ mode: "local" });
    }

    return res.status(400).json({ error: "Unknown action" });
  }

  return res.status(405).json({ error: "Method not allowed" });
};
