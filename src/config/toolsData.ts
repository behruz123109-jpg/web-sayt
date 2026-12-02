export interface ToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  badge?: string;
}

export interface CategorySection {
  id: string;
  title: string;
  iconName: string;
  tools: ToolItem[];
}

export const CATEGORIES: CategorySection[] = [
  {
    id: 'hujjat-rasm',
    title: 'Hujjat va rasm vositalari',
    iconName: 'FileText',
    tools: [
      {
        id: 'lotin-kirill',
        title: '3-Alifbo matn o‘girgich + AI',
        description:
          'Hozirgi Lotin, Eski Lotin (ç, ş, ğ, ö) va Kirill o‘rtasida xatosiz o‘girish va AI tartiblash.',
        href: '/hujjat-rasm/lotin-kirill',
        badge: 'AI + 3 Alifbo',
      },
      {
        id: 'rasm-kichraytirish',
        title: 'Rasm hajmini kichraytirish',
        description:
          'Sifatni saqlagan holda JPG, PNG, WebP rasmlar hajmini brauzerda siqish.',
        href: '/hujjat-rasm/lotin-kirill',
      },
      {
        id: 'rasm-3x4',
        title: '3x4 rasm tayyorlash',
        description:
          'Hujjatlar uchun rasmni aniq 3x4 o‘lchamda qirqish va chop etishga tayyorlash.',
        href: '/hujjat-rasm/lotin-kirill',
      },
      {
        id: 'pdf-word',
        title: 'PDF — Word konverter',
        description:
          'PDF hujjatlarni tahrirlanadigan Word (.docx) formatiga o‘tkazish.',
        href: '/hujjat-rasm/lotin-kirill',
      },
    ],
  },
  {
    id: 'avto',
    title: 'Avto yordamchi',
    iconName: 'Car',
    tools: [
      {
        id: 'rastamojka',
        title: 'Bojxona ("Rastamojka") kalkulyatori',
        description:
          'O‘zbekistonga chetdan olib kiriladigan avtomobillar bojxona to‘lovlarini hisoblash.',
        href: '/moliya/kredit-kalkulyator',
        badge: 'Tez kunda',
      },
      {
        id: 'yoqilgi-sarfi',
        title: 'Benzin va Metan sarfi hisoblagichi',
        description:
          'Masofa va yoqilg‘i narxiga qarab yo‘l xarajatlarini aniq hisoblash.',
        href: '/moliya/kredit-kalkulyator',
      },
      {
        id: 'yhq-jarimalar',
        title: 'YHQ jarimalari jadvali',
        description:
          'BHM bo‘yicha amaldagi yo‘l harakati jarimalari ma’lumotnomasi.',
        href: '/moliya/kredit-kalkulyator',
      },
    ],
  },
  {
    id: 'moliya',
    title: 'Moliya va kredit',
    iconName: 'Wallet',
    tools: [
      {
        id: 'kredit-kalkulyator',
        title: 'Kredit kalkulyatori',
        description:
          'Annuitet va differensial usulda oylik to‘lovlar va foizlar jadvalini hisoblash.',
        href: '/moliya/kredit-kalkulyator',
        badge: 'Mashhur',
      },
      {
        id: 'ish-haqi-soliq',
        title: 'Ish haqi va soliq kalkulyatori',
        description:
          'Oylik maoshdan daromad solig‘i (12%) va INPS ushlanmalarini hisoblash.',
        href: '/moliya/kredit-kalkulyator',
      },
      {
        id: 'valyuta-kurslari',
        title: 'Markaziy bank valyuta kurslari',
        description:
          'Dollar, Yevro, Rubl va boshqa valyutalarning rasmiy kursi va konverter.',
        href: '/moliya/kredit-kalkulyator',
      },
    ],
  },
  {
    id: 'shablonlar',
    title: 'Hujjat shablonlari',
    iconName: 'FileSignature',
    tools: [
      {
        id: 'hujjat-konstruktor',
        title: 'Ariza, Shartnoma va CV konstruktori',
        description:
          'Ma’lumotlarni kiriting va tayyor hujjatni yuklab olishga tayyorlang.',
        href: '/hujjat-rasm/lotin-kirill',
      },
    ],
  },
  {
    id: 'internet',
    title: 'Internet va xavfsizlik',
    iconName: 'ShieldCheck',
    tools: [
      {
        id: 'speed-test',
        title: 'Internet tezligini o‘lchash',
        description:
          'Yuklab olish (Download), yuklash (Upload) va Ping ko‘rsatkichlarini tekshirish.',
        href: '/',
      },
      {
        id: 'parol-generator',
        title: 'Kuchli parol yaratish',
        description:
          'Buzib bo‘lmaydigan xavfsiz parollarni bir bosishda generatsiya qilish.',
        href: '/',
      },
    ],
  },
  {
    id: 'kundalik',
    title: 'Kundalik hayot va sog‘liq',
    iconName: 'HeartPulse',
    tools: [
      {
        id: 'bmi-kaloriya',
        title: 'Ideal vazn (BMI) va kaloriya',
        description:
          'Bo‘y va vaznga qarab tana vazni indeksi va kunlik kaloriya me’yorini aniqlash.',
        href: '/',
      },
      {
        id: 'pochta-indekslari',
        title: 'O‘zbekiston pochta indekslari',
        description:
          'Toshkent va barcha viloyat tumanlari bo‘yicha tezkor pochta indekslari qidiruvi.',
        href: '/',
      },
      {
        id: 'namoz-vaqtlari',
        title: 'Namoz vaqtlari',
        description:
          'O‘zbekiston shaharlari bo‘yicha kunlik va oylik aniq namoz vaqtlari.',
        href: '/',
      },
    ],
  },
];

export const ALL_TOOLS: ToolItem[] = CATEGORIES.flatMap((c) => c.tools);
