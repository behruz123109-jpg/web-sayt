'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

type ScriptMode = 'latin-modern' | 'latin-new' | 'cyrillic';
type CategoryId = 'all' | 'moliya' | 'hujjat' | 'hayot' | 'soglom';

interface ToolItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  icon: string;
  title: string;
  desc: string;
  badge?: string;
}

const TOOLS: ToolItem[] = [
  {
    id: 'lotin-kirill',
    category: 'hujjat',
    icon: '🔤',
    title: '3-Alifbo matn o‘girgich',
    desc: 'Amaldagi lotin, Yangi lotin (ç, ş, ğ, ö) va Kirill o‘rtasida tezkor o‘girish',
    badge: 'Top',
  },
  {
    id: 'soglom-norma',
    category: 'soglom',
    icon: '🥗',
    title: 'Kaloriya va tana normativi',
    desc: 'Bo‘y, vazn, yosh bo‘yicha BMI, kunlik kaloriya, KBJU, suv normasi va ovqat rasmi tahlili',
    badge: 'Yangi + AI',
  },
  {
    id: 'kredit',
    category: 'moliya',
    icon: '🏦',
    title: 'Kredit kalkulyatori',
    desc: 'Annuitet va differensial usulda oylik to‘lov va umumiy foiz hisobi',
    badge: 'Top',
  },
  {
    id: 'valyuta',
    category: 'moliya',
    icon: '💱',
    title: 'Valyuta konverteri',
    desc: 'USD, RUB, EUR va UZS o‘rtasida tezkor valyuta hisob-kitobi',
  },
  {
    id: 'son-soz',
    category: 'moliya',
    icon: '🧾',
    title: 'Sonni so‘z bilan yozish',
    desc: 'Shartnoma va kvitansiyalar uchun raqamni so‘z ko‘rinishiga o‘tkazish',
  },
  {
    id: 'chegirma-maosh',
    category: 'moliya',
    icon: '📊',
    title: 'Chegirma, QQS va Maosh',
    desc: 'Chegirma narxi, 12% QQS hamda qo‘lga tegadigan oylik hisobi',
  },
  {
    id: 'ariza-shablon',
    category: 'hujjat',
    icon: '📄',
    title: 'Tayyor ariza va CV shablon',
    desc: 'Ishga kirish, ta’til va o‘qish uchun tayyor arizalarni bir zumda tuzish',
  },
  {
    id: 'rasm-vosita',
    category: 'hujjat',
    icon: '🖼️',
    title: 'Rasm kichraytirish va 3x4',
    desc: 'Hujjatlar uchun rasm hajmini kamaytirish yoki 3x4 o‘lchamda qirqish',
  },
  {
    id: 'qr-generator',
    category: 'hujjat',
    icon: '📱',
    title: 'QR kod yaratish',
    desc: 'Havola, Telegram, Wi-Fi yoki matndan yuklab olinadigan QR kod yasash',
  },
  {
    id: 'yol-xarajati',
    category: 'hayot',
    icon: '🚗',
    title: 'Yo‘l xarajati (Benzin/Metan)',
    desc: 'Masofa va yoqilg‘i sarfi bo‘yicha safar xarajatini hisoblash',
  },
  {
    id: 'yosh-parol',
    category: 'hayot',
    icon: '🔐',
    title: 'Yosh kalkulyatori va Parol',
    desc: 'Aniq yoshni hisoblash hamda kuchli xavfsiz parol yaratish',
  },
];

// --- 3-ALIFBO TRANSLITERATSIYA FUNKSIYASI ---
function convertText(input: string, target: ScriptMode): string {
  if (!input) return '';

  // Avval matnni amaldagi lotinga keltirib olamiz (agar kirill yoki yangi lotin bo'lsa)
  let modern = input
    // Yangi lotindan -> Amaldagi lotinga
    .replace(/Ç/g, 'Ch')
    .replace(/ç/g, 'ch')
    .replace(/Ş/g, 'Sh')
    .replace(/ş/g, 'sh')
    .replace(/Ğ/g, "G'")
    .replace(/ğ/g, "g'")
    .replace(/Ö/g, "O'")
    .replace(/ö/g, "o'")
    // Kirilldan -> Amaldagi lotinga
    .replace(/Ё/g, 'Yo')
    .replace(/ё/g, 'yo')
    .replace(/Ж/g, 'J')
    .replace(/ж/g, 'j')
    .replace(/Ц/g, 'Ts')
    .replace(/ц/g, 'ts')
    .replace(/Ч/g, 'Ch')
    .replace(/ч/g, 'ch')
    .replace(/Ш/g, 'Sh')
    .replace(/ш/g, 'sh')
    .replace(/Щ/g, 'Sh')
    .replace(/щ/g, 'sh')
    .replace(/Ю/g, 'Yu')
    .replace(/ю/g, 'yu')
    .replace(/Я/g, 'Ya')
    .replace(/я/g, 'ya')
    .replace(/Ў/g, "O'")
    .replace(/ў/g, "o'")
    .replace(/Қ/g, 'Q')
    .replace(/қ/g, 'q')
    .replace(/Ғ/g, "G'")
    .replace(/ғ/g, "g'")
    .replace(/Ҳ/g, 'H')
    .replace(/ҳ/g, 'h')
    .replace(/Ъ/g, "'")
    .replace(/ъ/g, "'")
    .replace(/Ь/g, '')
    .replace(/ь/g, '');

  const cyrMap: Record<string, string> = {
    А: 'A', а: 'a', Б: 'B', б: 'b', В: 'V', в: 'v', Г: 'G', г: 'g',
    Д: 'D', д: 'd', Е: 'E', е: 'e', З: 'Z', з: 'z', И: 'I', и: 'i',
    Й: 'Y', й: 'y', К: 'K', к: 'k', Л: 'L', л: 'l', М: 'M', м: 'm',
    Н: 'N', н: 'n', О: 'O', о: 'o', П: 'P', п: 'p', Р: 'R', р: 'r',
    С: 'S', с: 's', Т: 'T', т: 't', У: 'U', у: 'u', Ф: 'F', ф: 'f',
    Х: 'X', х: 'x', Э: 'E', э: 'e', Ы: 'I', ы: 'i',
  };

  modern = modern
    .split('')
    .map((ch) => cyrMap[ch] ?? ch)
    .join('');

  if (target === 'latin-modern') {
    return modern;
  }

  if (target === 'latin-new') {
    return modern
      .replace(/O['‘’`]/g, 'Ö')
      .replace(/o['‘’`]/g, 'ö')
      .replace(/G['‘’`]/g, 'Ğ')
      .replace(/g['‘’`]/g, 'ğ')
      .replace(/SH/g, 'Ş')
      .replace(/Sh/g, 'Ş')
      .replace(/sh/g, 'ş')
      .replace(/CH/g, 'Ç')
      .replace(/Ch/g, 'Ç')
      .replace(/ch/g, 'ç');
  }

  // target === 'cyrillic'
  let cyr = modern
    .replace(/O['‘’`]/g, 'Ў')
    .replace(/o['‘’`]/g, 'ў')
    .replace(/G['‘’`]/g, 'Ғ')
    .replace(/g['‘’`]/g, 'ғ')
    .replace(/SH/g, 'Ш')
    .replace(/Sh/g, 'Ш')
    .replace(/sh/g, 'ш')
    .replace(/CH/g, 'Ч')
    .replace(/Ch/g, 'Ч')
    .replace(/ch/g, 'ч')
    .replace(/YO/g, 'Ё')
    .replace(/Yo/g, 'Ё')
    .replace(/yo/g, 'ё')
    .replace(/YU/g, 'Ю')
    .replace(/Yu/g, 'Ю')
    .replace(/yu/g, 'ю')
    .replace(/YA/g, 'Я')
    .replace(/Ya/g, 'Я')
    .replace(/ya/g, 'я')
    .replace(/TS/g, 'Ц')
    .replace(/Ts/g, 'Ц')
    .replace(/ts/g, 'ц')
    .replace(/['‘’`]/g, 'ъ');

  const latToCyr: Record<string, string> = {
    A: 'А', a: 'а', B: 'Б', b: 'б', D: 'Д', d: 'д', E: 'Е', e: 'е',
    F: 'Ф', f: 'ф', G: 'Г', g: 'г', H: 'Ҳ', h: 'ҳ', I: 'И', i: 'и',
    J: 'Ж', j: 'ж', K: 'К', k: 'к', L: 'Л', l: 'л', M: 'М', m: 'м',
    N: 'Н', n: 'н', O: 'О', o: 'о', P: 'П', p: 'п', Q: 'Қ', q: 'қ',
    R: 'Р', r: 'р', S: 'С', s: 'с', T: 'Т', t: 'т', U: 'У', u: 'у',
    V: 'В', v: 'в', X: 'Х', x: 'х', Y: 'Й', y: 'й', Z: 'З', z: 'з',
  };

  cyr = cyr
    .split('')
    .map((ch) => latToCyr[ch] ?? ch)
    .join('');

  return cyr;
}

// --- SONNI SO'Z BILAN YOZISH ---
function numberToUzbekWords(num: number): string {
  if (!Number.isFinite(num) || num < 0) return 'Musbat son kiriting';
  if (num === 0) return 'nol';

  const ones = ['', 'bir', 'ikki', 'uch', 'to‘rt', 'besh', 'olti', 'yetti', 'sakkiz', 'to‘qqiz'];
  const tens = ['', 'o‘n', 'yigirma', 'o‘ttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'to‘qson'];
  const scales = ['', 'ming', 'million', 'milliard', 'trillion'];

  function threeDigits(n: number): string {
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    const parts: string[] = [];
    if (h > 0) parts.push(`${ones[h]} yuz`);
    if (t > 0) parts.push(tens[t]);
    if (o > 0) parts.push(ones[o]);
    return parts.join(' ');
  }

  let n = Math.floor(num);
  let idx = 0;
  const result: string[] = [];

  while (n > 0) {
    const chunk = n % 1000;
    if (chunk > 0) {
      const label = scales[idx] ? ` ${scales[idx]}` : '';
      result.unshift(`${threeDigits(chunk)}${label}`.trim());
    }
    n = Math.floor(n / 1000);
    idx++;
  }

  const text = result.join(' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function HomePage() {
  // --- QULAYLIKLAR HOLATI ---
  const [scriptMode, setScriptMode] = useState<ScriptMode>('latin-modern');
  const [darkMode, setDarkMode] = useState(false);
  const [fontScale, setFontScale] = useState(100);
  const [favorites, setFavorites] = useState<string[]>(['lotin-kirill', 'soglom-norma', 'kredit']);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTool, setSelectedTool] = useState<string>('lotin-kirill');

  // --- 1. ALIFBO O'GIRGICH ---
  const [alphaInput, setAlphaInput] = useState(
    "O'zbekiston — kelajagi buyuk davlat. Shuningdek, yangi alifbo va kirill yozuviga bir soniyada o'girish mumkin!"
  );
  const [alphaTarget, setAlphaTarget] = useState<ScriptMode>('latin-new');

  // --- 2. SOG'LOM TURMUSH TARZI + OVQAT RASMI ---
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState(22);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [activity, setActivity] = useState(1.375);
  const [waterGlasses, setWaterGlasses] = useState(3);
  const [foodPreview, setFoodPreview] = useState<string | null>(null);
  const [foodMime, setFoodMime] = useState('image/jpeg');
  const [foodNote, setFoodNote] = useState('');
  const [foodResult, setFoodResult] = useState('');
  const [foodLoading, setFoodLoading] = useState(false);

  // --- 3. KREDIT KALKULYATORI ---
  const [loanAmount, setLoanAmount] = useState(20000000);
  const [loanRate, setLoanRate] = useState(24);
  const [loanMonths, setLoanMonths] = useState(12);
  const [loanType, setLoanType] = useState<'annuity' | 'diff'>('annuity');

  // --- 4. VALYUTA KONVERTERI ---
  const [currAmount, setCurrAmount] = useState(100);
  const [currType, setCurrType] = useState<'USD' | 'RUB' | 'EUR'>('USD');
  const [usdRate, setUsdRate] = useState(12850);
  const [rubRate, setRubRate] = useState(135);
  const [eurRate, setEurRate] = useState(13900);

  // --- 5. SONNI SO'Z BILAN YOZISH ---
  const [numInput, setNumInput] = useState('1450000');

  // --- 6. CHEGIRMA / QQS / MAOSH ---
  const [priceBase, setPriceBase] = useState(500000);
  const [discountPct, setDiscountPct] = useState(20);
  const [grossSalary, setGrossSalary] = useState(5000000);

  // --- 7. ARIZA SHABLONI ---
  const [arizaType, setArizaType] = useState<'ish' | 'tatil' | 'oqish'>('ish');
  const [orgName, setOrgName] = useState('“TexnoSoft” MChJ direktori A.Karimovga');
  const [fullName, setFullName] = useState('Abdumannofov Behruz');

  // --- 8. RASM VOSITALARI (3x4 va Siqish) ---
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgQuality, setImgQuality] = useState(0.75);
  const [imgMode, setImgMode] = useState<'compress' | '3x4'>('3x4');
  const [processedImg, setProcessedImg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- 9. QR KOD ---
  const [qrText, setQrText] = useState('https://t.me/');

  // --- 10. YO'L XARAJATI ---
  const [distanceKm, setDistanceKm] = useState(140);
  const [fuelPer100, setFuelPer100] = useState(8);
  const [fuelPrice, setFuelPrice] = useState(10500);

  // --- 11. YOSH VA PAROL ---
  const [birthDate, setBirthDate] = useState('2009-12-31');
  const [passLen, setPassLen] = useState(12);
  const [generatedPass, setGeneratedPass] = useState('UzB#2026!Pro99');

  // --- 12. SUZUVCHI AI YORDAMCHI ---
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([
    {
      role: 'ai',
      text: 'Assalomu alaykum! Kredit, alifbo, ariza yoki sog‘lom turmush tarzi bo‘yicha savolingizni yozing.',
    },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  const t = (text: string) => convertText(text, scriptMode);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kundalik_prefs_v2');
      if (saved) {
        const p = JSON.parse(saved);
        if (typeof p.darkMode === 'boolean') setDarkMode(p.darkMode);
        if (typeof p.fontScale === 'number') setFontScale(p.fontScale);
        if (p.scriptMode) setScriptMode(p.scriptMode);
        if (Array.isArray(p.favorites)) setFavorites(p.favorites);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = `${(fontScale / 100) * 16}px`;
    try {
      localStorage.setItem(
        'kundalik_prefs_v2',
        JSON.stringify({ darkMode, fontScale, scriptMode, favorites })
      );
    } catch {
      // ignore
    }
  }, [darkMode, fontScale, scriptMode, favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // --- HISOB-KITOBLAR ---
  const healthStats = useMemo(() => {
    const hM = Math.max(1, heightCm) / 100;
    const bmi = weightKg / (hM * hM);
    let status = 'Normal vazn';
    if (bmi < 18.5) status = 'Vazn yetishmovchiligi';
    else if (bmi >= 25 && bmi < 30) status = 'Ortiqcha vazn';
    else if (bmi >= 30) status = 'Semizlik darajasi';

    const idealMin = Math.round(18.5 * hM * hM);
    const idealMax = Math.round(24.9 * hM * hM);
    const bmr =
      gender === 'male'
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const dailyCalories = Math.round(bmr * activity);
    const protein = Math.round((dailyCalories * 0.25) / 4);
    const fat = Math.round((dailyCalories * 0.25) / 9);
    const carbs = Math.round((dailyCalories * 0.5) / 4);
    const waterLiters = (weightKg * 0.032).toFixed(1);

    return {
      bmi: bmi.toFixed(1),
      status,
      idealMin,
      idealMax,
      dailyCalories,
      protein,
      fat,
      carbs,
      waterLiters,
    };
  }, [gender, age, heightCm, weightKg, activity]);

  const loanStats = useMemo(() => {
    const P = Math.max(0, loanAmount);
    const n = Math.max(1, loanMonths);
    const r = Math.max(0, loanRate) / 100 / 12;

    if (r === 0) {
      return { monthly: Math.round(P / n), total: Math.round(P), interest: 0 };
    }

    if (loanType === 'annuity') {
      const m = (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
      const total = m * n;
      return {
        monthly: Math.round(m),
        total: Math.round(total),
        interest: Math.round(total - P),
      };
    } else {
      const principal = P / n;
      const firstMonth = principal + P * r;
      let total = 0;
      for (let i = 0; i < n; i++) {
        total += principal + (P - principal * i) * r;
      }
      return {
        monthly: Math.round(firstMonth),
        total: Math.round(total),
        interest: Math.round(total - P),
      };
    }
  }, [loanAmount, loanRate, loanMonths, loanType]);

  const ageStats = useMemo(() => {
    const b = new Date(birthDate);
    const now = new Date();
    if (Number.isNaN(b.getTime())) return 'To‘g‘ri sana tanlang';
    let years = now.getFullYear() - b.getFullYear();
    let months = now.getMonth() - b.getMonth();
    let days = now.getDate() - b.getDate();
    if (days < 0) {
      months -= 1;
      days += 30;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return `${years} yosh, ${months} oy, ${days} kun`;
  }, [birthDate]);

  // --- OVQAT RASMI AI TAHLILI ---
  const handleFoodFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFoodMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => setFoodPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const analyzeFoodImage = async () => {
    if (!foodPreview) return;
    setFoodLoading(true);
    setFoodResult('');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: foodPreview,
          mimeType: foodMime,
          prompt: foodNote
            ? `Taom haqida qo‘shimcha izoh: ${foodNote}. Taxminiy kaloriya va KBJU tahlilini bering.`
            : '',
        }),
      });
      const data = await res.json();
      setFoodResult(data.reply || 'Natija topilmadi.');
    } catch {
      setFoodResult('Tahlil vaqtida xatolik yuz berdi.');
    } finally {
      setFoodLoading(false);
    }
  };

  // --- RASM QIRQISH / SIQISH ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImgSrc(String(reader.result));
      setProcessedImg(null);
    };
    reader.readAsDataURL(file);
  };

  const processImage = () => {
    if (!imgSrc) return;
    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (imgMode === '3x4') {
        const targetW = 600;
        const targetH = 800;
        canvas.width = targetW;
        canvas.height = targetH;
        const srcRatio = image.width / image.height;
        const dstRatio = targetW / targetH;
        let sx = 0,
          sy = 0,
          sw = image.width,
          sh = image.height;
        if (srcRatio > dstRatio) {
          sw = image.height * dstRatio;
          sx = (image.width - sw) / 2;
        } else {
          sh = image.width / dstRatio;
          sy = (image.height - sh) / 2;
        }
        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, targetW, targetH);
      } else {
        const maxW = 1200;
        const scale = image.width > maxW ? maxW / image.width : 1;
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      }
      setProcessedImg(canvas.toDataURL('image/jpeg', imgQuality));
    };
    image.src = imgSrc;
  };

  // --- PAROL GENERATOR ---
  const makePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
    let out = '';
    for (let i = 0; i < passLen; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    setGeneratedPass(out);
  };

  // --- AI CHAT YUBORISH ---
  const sendAiMessage = async () => {
    const q = aiInput.trim();
    if (!q || aiLoading) return;
    setAiMessages((prev) => [...prev, { role: 'user', text: q }]);
    setAiInput('');
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q }),
      });
      const data = await res.json();
      setAiMessages((prev) => [...prev, { role: 'ai', text: data.reply }]);
    } catch {
      setAiMessages((prev) => [...prev, { role: 'ai', text: 'Ulanishda xatolik.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const filteredTools = TOOLS.filter((item) => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q || item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const arizaTemplates = {
    ish: `${orgName}\n${fullName} tomonidan\n\nARIZA\n\nMeni o‘z mutaxassisligim bo‘yicha ishga qabul qilishingizni so‘rayman. Mehnat intizomi va ichki tartib-qoidalarga to‘liq rioya qilishga kafolat beraman.\n\nSana: ${new Date().toLocaleDateString('uz-UZ')}\nImzo: ___________ / ${fullName}`,
    tatil: `${orgName}\n${fullName} tomonidan\n\nARIZA\n\nOilaviy sharoitim tufayli menga joriy yilning ____-sanasidan boshlab ____ kun muddatga mehnat (yoki o‘z hisobimdan) ta’tili berishingizni so‘rayman.\n\nSana: ${new Date().toLocaleDateString('uz-UZ')}\nImzo: ___________ / ${fullName}`,
    oqish: `${orgName}\n${fullName} tomonidan\n\nARIZA\n\nMenga o‘qish joyimdan tasdiqlangan ma’lumotnoma berishingizni so‘rayman.\n\nSana: ${new Date().toLocaleDateString('uz-UZ')}\nImzo: ___________ / ${fullName}`,
  };

  return (
    <div
      className={`min-h-screen transition-colors ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* 1. ENG TEPADAGI QULAYLIKLAR PANELI */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur ${
          darkMode
            ? 'border-slate-800 bg-slate-900/95'
            : 'border-slate-200 bg-white/95'
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              K
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">KundalikTools.uz</div>
              <div className="text-[11px] opacity-70">{t('Bepul onlayn vositalar')}</div>
            </div>
          </div>

          {/* 3-Alifbo, Tungi rejim, Shrift */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              className={`flex rounded-lg p-0.5 text-xs ${
                darkMode ? 'bg-slate-800' : 'bg-slate-100'
              }`}
            >
              {(
                [
                  { id: 'latin-modern', label: 'Lotin' },
                  { id: 'latin-new', label: 'Yangi (ç,ş)' },
                  { id: 'cyrillic', label: 'Кирилл' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setScriptMode(m.id)}
                  className={`rounded-md px-2 py-1 font-medium transition ${
                    scriptMode === m.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setFontScale((s) => Math.max(90, s - 5))}
              className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'
              }`}
              title="Matnni kichraytirish"
            >
              A-
            </button>
            <button
              onClick={() => setFontScale((s) => Math.min(120, s + 5))}
              className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'
              }`}
              title="Matnni kattalashtirish"
            >
              A+
            </button>

            <button
              onClick={() => setDarkMode((d) => !d)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'
              }`}
            >
              {darkMode ? '☀️ Kun' : '🌙 Tun'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-3 py-4 pb-24">
        {/* REKLAMA BANNER JOYI (ADSENSE READY) */}
        <div
          className={`rounded-xl border border-dashed p-2.5 text-center text-xs opacity-70 ${
            darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-white'
          }`}
        >
          {t('Reklama maydoni (Google AdSense 728x90 / Mobil banner)')}
        </div>

        {/* QIDIRUV VA KATEGORIYALAR */}
        <section className="space-y-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Vosita qidirish: kredit, alifbo, kaloriya, QR, ariza...')}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 ${
              darkMode
                ? 'border-slate-700 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-900'
            }`}
          />

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'hujjat', label: 'Hujjat va Alifbo' },
                { id: 'soglom', label: 'Sog‘lom turmush' },
                { id: 'moliya', label: 'Moliya' },
                { id: 'hayot', label: 'Hayotiy' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat.id
                    ? 'bg-blue-600 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {t(cat.label)}
              </button>
            ))}
          </div>
        </section>

        {/* VOSITALAR RO'YXATI (TEZKOR TANLASH) */}
        <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {filteredTools.map((tool) => {
            const isSelected = selectedTool === tool.id;
            const isFav = favorites.includes(tool.id);
            return (
              <div
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`cursor-pointer rounded-2xl border p-3 transition ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : darkMode
                    ? 'border-slate-800 bg-slate-900 hover:border-slate-700'
                    : 'border-slate-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{tool.icon}</span>
                  <div className="flex items-center gap-1">
                    {tool.badge && (
                      <span className="rounded-full bg-blue-600/15 px-2 py-0.5 text-[10px] font-semibold text-blue-500">
                        {t(tool.badge)}
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(tool.id);
                      }}
                      className="text-sm"
                    >
                      {isFav ? '⭐' : '☆'}
                    </button>
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-bold leading-snug">{t(tool.title)}</h3>
                <p className="mt-1 line-clamp-2 text-xs opacity-75">{t(tool.desc)}</p>
              </div>
            );
          })}
        </section>

        {/* TANLANGAN VOSITA ISHCHI OYNASI */}
        <section
          className={`rounded-2xl border p-4 shadow-sm ${
            darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
          }`}
        >
          {/* 1. 3-ALIFBO MATN O'GIRGICH */}
          {selectedTool === 'lotin-kirill' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🔤 {t('3-Alifbo matn o‘girgich')}</h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'latin-modern', label: 'Amaldagi lotin' },
                    { id: 'latin-new', label: 'Yangi lotin (ç, ş, ğ, ö)' },
                    { id: 'cyrillic', label: 'Kirill (Ў, Қ, Ғ, Ҳ)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setAlphaTarget(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      alphaTarget === opt.id
                        ? 'bg-blue-600 text-white'
                        : darkMode
                        ? 'bg-slate-800'
                        : 'bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={alphaInput}
                onChange={(e) => setAlphaInput(e.target.value)}
                placeholder={t('Matnni shu yerga yozing yoki joylashtiring...')}
                className={`w-full rounded-xl border p-3 text-sm outline-none ${
                  darkMode ? 'border-slate-700 bg-slate-950' : 'border-slate-300 bg-slate-50'
                }`}
              />

              <div
                className={`rounded-xl border p-3 text-sm ${
                  darkMode ? 'border-slate-700 bg-slate-800/60' : 'border-blue-100 bg-blue-50/60'
                }`}
              >
                <div className="mb-1 text-xs font-semibold opacity-70">{t('Natija:')}</div>
                <div className="whitespace-pre-wrap">{convertText(alphaInput, alphaTarget)}</div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard?.writeText(convertText(alphaInput, alphaTarget))}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  📋 {t('Nusxa olish')}
                </button>
                <button
                  onClick={() => setAlphaInput('')}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
                >
                  {t('Tozalash')}
                </button>
              </div>
            </div>
          )}

          {/* 2. SOG'LOM TURMUSH TARZI + OVQAT RASMI TAHLILI */}
          {selectedTool === 'soglom-norma' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold">
                🥗 {t('Sog‘lom turmush tarzi: Normativ va Ovqat kaloriyasi')}
              </h2>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <div>
                  <label className="text-xs opacity-75">{t('Jins')}</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                    className={`mt-1 w-full rounded-xl border p-2 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="male">{t('Erkak')}</option>
                    <option value="female">{t('Ayol')}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Yosh')}</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Bo‘y (sm)')}</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Vazn (kg)')}</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs opacity-75">{t('Faollik')}</label>
                  <select
                    value={activity}
                    onChange={(e) => setActivity(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value={1.2}>{t('Kam harakat')}</option>
                    <option value={1.375}>{t('O‘rtacha')}</option>
                    <option value={1.55}>{t('Faol sport')}</option>
                  </select>
                </div>
              </div>

              {/* Normativ natijalari */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl bg-emerald-500/10 p-3">
                  <div className="text-xs opacity-75">BMI ({t(healthStats.status)})</div>
                  <div className="text-lg font-bold text-emerald-500">{healthStats.bmi}</div>
                  <div className="text-[11px] opacity-75">
                    {t('Ideal')}: {healthStats.idealMin}–{healthStats.idealMax} kg
                  </div>
                </div>
                <div className="rounded-xl bg-blue-500/10 p-3">
                  <div className="text-xs opacity-75">{t('Kunlik kaloriya')}</div>
                  <div className="text-lg font-bold text-blue-500">
                    {healthStats.dailyCalories} kkal
                  </div>
                  <div className="text-[11px] opacity-75">{t('Vaznni saqlash uchun')}</div>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-3">
                  <div className="text-xs opacity-75">KBJU ({t('kunlik')})</div>
                  <div className="text-xs font-bold text-amber-500">
                    O: {healthStats.protein}g | Y: {healthStats.fat}g | U: {healthStats.carbs}g
                  </div>
                </div>
                <div className="rounded-xl bg-cyan-500/10 p-3">
                  <div className="text-xs opacity-75">{t('Suv normasi')}</div>
                  <div className="text-lg font-bold text-cyan-500">
                    {healthStats.waterLiters} L
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs">
                    <button
                      onClick={() => setWaterGlasses((w) => Math.max(0, w - 1))}
                      className="rounded bg-cyan-600 px-1.5 text-white"
                    >
                      -
                    </button>
                    <span>{waterGlasses} stakan</span>
                    <button
                      onClick={() => setWaterGlasses((w) => w + 1)}
                      className="rounded bg-cyan-600 px-1.5 text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Ovqat rasmini yuklab AI tahlil qilish */}
              <div
                className={`space-y-2.5 rounded-xl border p-3 ${
                  darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="text-sm font-bold">
                  📸 {t('Yeyayotgan ovqat rasmini yuklang — kaloriyasini aniqlaymiz')}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFoodFile}
                  className="block w-full text-xs"
                />
                {foodPreview && (
                  <img
                    src={foodPreview}
                    alt="Ovqat rasmi"
                    className="max-h-44 rounded-xl object-cover"
                  />
                )}
                <input
                  type="text"
                  value={foodNote}
                  onChange={(e) => setFoodNote(e.target.value)}
                  placeholder={t('Ixtiyoriy izoh: masalan, 1 kosa osh va salat')}
                  className={`w-full rounded-xl border p-2 text-xs ${
                    darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-white'
                  }`}
                />
                <button
                  onClick={analyzeFoodImage}
                  disabled={!foodPreview || foodLoading}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {foodLoading ? t('Tahlil qilinmoqda...') : t('Kaloriyani aniqlash (AI)')}
                </button>
                {foodResult && (
                  <div className="whitespace-pre-wrap rounded-xl bg-emerald-500/10 p-3 text-xs leading-relaxed">
                    {foodResult}
                  </div>
                )}
                <p className="text-[11px] opacity-65">
                  {t(
                    'Eslatma: Hisob-kitoblar va rasm tahlili faqat kundalik ma’lumot uchun mo‘ljallangan, tibbiy tavsiya o‘rnini bosmaydi.'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* 3. KREDIT KALKULYATORI */}
          {selectedTool === 'kredit' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🏦 {t('Kredit kalkulyatori')}</h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="text-xs opacity-75">{t('Kredit summasi (so‘m)')}</label>
                  <input
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2.5 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Yillik foiz (%)')}</label>
                  <input
                    type="number"
                    value={loanRate}
                    onChange={(e) => setLoanRate(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2.5 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Muddat (oy)')}</label>
                  <input
                    type="number"
                    value={loanMonths}
                    onChange={(e) => setLoanMonths(Number(e.target.value))}
                    className={`mt-1 w-full rounded-xl border p-2.5 text-sm ${
                      darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                    }`}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLoanType('annuity')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    loanType === 'annuity' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  {t('Annuitet (bir xil)')}
                </button>
                <button
                  onClick={() => setLoanType('diff')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    loanType === 'diff' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  {t('Differensial (kamayuvchi)')}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-blue-500/10 p-3 text-center">
                <div>
                  <div className="text-[11px] opacity-75">
                    {loanType === 'annuity' ? t('Oylik to‘lov') : t('1-oy to‘lovi')}
                  </div>
                  <div className="text-sm font-bold text-blue-500">
                    {loanStats.monthly.toLocaleString('uz-UZ')} so‘m
                  </div>
                </div>
                <div>
                  <div className="text-[11px] opacity-75">{t('Jami foiz')}</div>
                  <div className="text-sm font-bold text-amber-500">
                    {loanStats.interest.toLocaleString('uz-UZ')} so‘m
                  </div>
                </div>
                <div>
                  <div className="text-[11px] opacity-75">{t('Umumiy to‘lov')}</div>
                  <div className="text-sm font-bold">
                    {loanStats.total.toLocaleString('uz-UZ')} so‘m
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. VALYUTA KONVERTERI */}
          {selectedTool === 'valyuta' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">💱 {t('Valyuta konverteri')}</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  value={currAmount}
                  onChange={(e) => setCurrAmount(Number(e.target.value))}
                  className={`rounded-xl border p-2.5 text-sm ${
                    darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                  }`}
                />
                <select
                  value={currType}
                  onChange={(e) => setCurrType(e.target.value as 'USD' | 'RUB' | 'EUR')}
                  className={`rounded-xl border p-2.5 text-sm ${
                    darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                  }`}
                >
                  <option value="USD">USD ($)</option>
                  <option value="RUB">RUB (₽)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label>1 USD =</label>
                  <input
                    type="number"
                    value={usdRate}
                    onChange={(e) => setUsdRate(Number(e.target.value))}
                    className="mt-1 w-full rounded border p-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label>1 RUB =</label>
                  <input
                    type="number"
                    value={rubRate}
                    onChange={(e) => setRubRate(Number(e.target.value))}
                    className="mt-1 w-full rounded border p-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label>1 EUR =</label>
                  <input
                    type="number"
                    value={eurRate}
                    onChange={(e) => setEurRate(Number(e.target.value))}
                    className="mt-1 w-full rounded border p-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 p-3 text-base font-bold text-emerald-500">
                {currAmount} {currType} ={' '}
                {(
                  currAmount *
                  (currType === 'USD' ? usdRate : currType === 'RUB' ? rubRate : eurRate)
                ).toLocaleString('uz-UZ')}{' '}
                so‘m
              </div>
            </div>
          )}

          {/* 5. SONNI SO'Z BILAN YOZISH */}
          {selectedTool === 'son-soz' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🧾 {t('Sonni so‘z bilan yozish')}</h2>
              <input
                type="number"
                value={numInput}
                onChange={(e) => setNumInput(e.target.value)}
                className={`w-full rounded-xl border p-2.5 text-sm ${
                  darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-300 bg-white'
                }`}
              />
              <div className="rounded-xl bg-blue-500/10 p-3 text-sm font-semibold">
                {numberToUzbekWords(Number(numInput))} so‘m
              </div>
            </div>
          )}

          {/* 6. CHEGIRMA / QQS / MAOSH */}
          {selectedTool === 'chegirma-maosh' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">📊 {t('Chegirma, 12% QQS va Maosh hisobi')}</h2>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs opacity-75">{t('Asl narx (so‘m)')}</label>
                  <input
                    type="number"
                    value={priceBase}
                    onChange={(e) => setPriceBase(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border p-2 text-sm dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-75">{t('Chegirma (%)')}</label>
                  <input
                    type="number"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border p-2 text-sm dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/10 p-2.5 text-xs">
                {t('Chegirmali narx')}:{' '}
                <b>{Math.round(priceBase * (1 - discountPct / 100)).toLocaleString('uz-UZ')} so‘m</b>{' '}
                | 12% QQS bilan:{' '}
                <b>{Math.round(priceBase * 1.12).toLocaleString('uz-UZ')} so‘m</b>
              </div>
              <div>
                <label className="text-xs opacity-75">{t('Brutto oylik maosh (so‘m)')}</label>
                <input
                  type="number"
                  value={grossSalary}
                  onChange={(e) => setGrossSalary(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border p-2 text-sm dark:bg-slate-800"
                />
                <div className="mt-1.5 text-xs font-semibold text-emerald-500">
                  {t('Qo‘lga tegadigan (12% daromad solig‘idan keyin)')}:{' '}
                  {Math.round(grossSalary * 0.88).toLocaleString('uz-UZ')} so‘m
                </div>
              </div>
            </div>
          )}

          {/* 7. ARIZA SHABLONI */}
          {selectedTool === 'ariza-shablon' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">📄 {t('Tayyor ariza shablonlari')}</h2>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'ish', label: 'Ishga kirish' },
                    { id: 'tatil', label: 'Ta’til olish' },
                    { id: 'oqish', label: 'Ma’lumotnoma' },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setArizaType(a.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      arizaType === a.id ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  >
                    {t(a.label)}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full rounded-xl border p-2 text-xs dark:bg-slate-800"
              />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border p-2 text-xs dark:bg-slate-800"
              />
              <pre className="whitespace-pre-wrap rounded-xl border p-3 font-sans text-xs dark:border-slate-700 dark:bg-slate-950">
                {arizaTemplates[arizaType]}
              </pre>
              <button
                onClick={() => navigator.clipboard?.writeText(arizaTemplates[arizaType])}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
              >
                📋 {t('Ariza matnini nusxalash')}
              </button>
            </div>
          )}

          {/* 8. RASM KICHRAYTIRISH VA 3x4 */}
          {selectedTool === 'rasm-vosita' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🖼️ {t('Rasm hajmini kichraytirish va 3x4')}</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setImgMode('3x4')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    imgMode === '3x4' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  3x4 {t('hujjat rasmi')}
                </button>
                <button
                  onClick={() => setImgMode('compress')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    imgMode === 'compress' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  {t('Hajmni kichraytirish')}
                </button>
              </div>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
              <div className="text-xs">
                {t('Sifat')}: {Math.round(imgQuality * 100)}%
                <input
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={imgQuality}
                  onChange={(e) => setImgQuality(Number(e.target.value))}
                  className="ml-2"
                />
              </div>
              <button
                onClick={processImage}
                disabled={!imgSrc}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {t('Rasmni tayyorlash')}
              </button>
              <canvas ref={canvasRef} className="hidden" />
              {processedImg && (
                <div className="space-y-2">
                  <img src={processedImg} alt="Tayyor rasm" className="max-h-52 rounded-xl border" />
                  <a
                    href={processedImg}
                    download={`kundaliktools-${imgMode}.jpg`}
                    className="inline-block rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    ⬇️ {t('Yuklab olish')}
                  </a>
                </div>
              )}
            </div>
          )}

          {/* 9. QR KOD YARATISH */}
          {selectedTool === 'qr-generator' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">📱 {t('QR kod yaratish')}</h2>
              <input
                type="text"
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                placeholder="https://t.me/username yoki matn"
                className="w-full rounded-xl border p-2.5 text-sm dark:bg-slate-800"
              />
              {qrText && (
                <div className="flex flex-col items-start gap-2">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                      qrText
                    )}`}
                    alt="QR Code"
                    className="rounded-xl border bg-white p-2"
                  />
                </div>
              )}
            </div>
          )}

          {/* 10. YO'L XARAJATI */}
          {selectedTool === 'yol-xarajati' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🚗 {t('Yo‘l xarajati kalkulyatori')}</h2>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label>{t('Masofa (km)')}</label>
                  <input
                    type="number"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border p-2 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label>{t('100 km ga sarf')}</label>
                  <input
                    type="number"
                    value={fuelPer100}
                    onChange={(e) => setFuelPer100(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border p-2 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label>{t('1 litr/kub narxi')}</label>
                  <input
                    type="number"
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border p-2 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-blue-500/10 p-3 text-sm font-bold text-blue-500">
                {t('Jami sarf')}: {((distanceKm / 100) * fuelPer100).toFixed(1)} L/m³ →{' '}
                {Math.round((distanceKm / 100) * fuelPer100 * fuelPrice).toLocaleString('uz-UZ')}{' '}
                so‘m
              </div>
            </div>
          )}

          {/* 11. YOSH VA PAROL */}
          {selectedTool === 'yosh-parol' && (
            <div className="space-y-3">
              <h2 className="text-base font-bold">🔐 {t('Yosh kalkulyatori va Parol yaratish')}</h2>
              <div>
                <label className="text-xs opacity-75">{t('Tug‘ilgan sana')}</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border p-2 text-sm dark:bg-slate-800"
                />
                <div className="mt-1.5 text-xs font-bold text-emerald-500">
                  {t('Aniq yoshingiz')}: {ageStats}
                </div>
              </div>
              <div className="border-t pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span>
                    {t('Parol uzunligi')}: {passLen}
                  </span>
                  <button
                    onClick={makePassword}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white"
                  >
                    {t('Yangi parol')}
                  </button>
                </div>
                <input
                  type="range"
                  min={8}
                  max={24}
                  value={passLen}
                  onChange={(e) => setPassLen(Number(e.target.value))}
                  className="mt-1 w-full"
                />
                <div className="mt-1 flex items-center justify-between rounded-xl bg-slate-100 p-2.5 font-mono text-xs dark:bg-slate-800">
                  <span>{generatedPass}</span>
                  <button
                    onClick={() => navigator.clipboard?.writeText(generatedPass)}
                    className="text-blue-500 underline"
                  >
                    {t('Nusxa')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* SUZUVCHI AI YORDAMCHI TUGMASI VA OYNASI */}
      <div className="fixed bottom-4 right-4 z-50">
        {aiOpen ? (
          <div
            className={`flex h-96 w-80 flex-col rounded-2xl border shadow-2xl ${
              darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between rounded-t-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white">
              <span>🤖 KundalikTools AI</span>
              <button onClick={() => setAiOpen(false)}>✕</button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
              {aiMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-2.5 ${
                    m.role === 'user'
                      ? 'ml-6 bg-blue-600 text-white'
                      : darkMode
                      ? 'mr-6 bg-slate-800'
                      : 'mr-6 bg-slate-100'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {aiLoading && <div className="text-[11px] opacity-60">Yozmoqda...</div>}
            </div>
            <div className="flex gap-1.5 border-t p-2 dark:border-slate-800">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendAiMessage()}
                placeholder={t('Savol yozing...')}
                className="flex-1 rounded-xl border px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                onClick={sendAiMessage}
                className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                →
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAiOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-lg"
          >
            🤖 {t('AI Yordamchi')}
          </button>
        )}
      </div>
    </div>
  );
    }
