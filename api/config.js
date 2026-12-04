export default function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate");
  res.status(200).json({
    adsenseId: process.env.NEXT_PUBLIC_ADSENSE_ID || "",
    adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT || "1234567890",
    adminEmail: process.env.NEXT_PUBLIC_ADMIN_EMAIL || "",
    firebase: {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
    },
  });
}
