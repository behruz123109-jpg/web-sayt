module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  return res.status(200).json({
    adsenseId: process.env.ADSENSE_ID || "",
    monetagZone: process.env.MONETAG_ZONE || "12419672",
    monetagSrc: process.env.MONETAG_SRC || "https://nap5k.com/tag.min.js",
    directLinkUrl: process.env.DIRECT_LINK_URL || "https://uplcm.com/4/12419682",
    hasAi: Boolean(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY),
    hasTelegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)
  });
};
