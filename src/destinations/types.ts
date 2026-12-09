/** Joy turlari */
export type PlaceKind = 'tarix' | 'din' | 'muzey' | 'bozor' | 'tabiat' | 'tajriba' | 'manzara' | 'sayr' | 'ovqat';

/** Kunning qaysi qismida borish yaxshiroq */
export type DayPart = 'ertalab' | 'kunduz' | 'kechqurun' | 'istalgan';

/** Byudjet uslubi: 1 — tejamkor, 2 — o'rtacha, 3 — hashamatli */
export type BudgetStyle = 1 | 2 | 3;

export type MealType = 'tushlik' | 'kechki' | 'shirinlik';

export type Place = {
  id: string;
  name: string;
  kind: PlaceKind;
  /** Hudud: bir kunda yaqin joylarni guruhlash uchun. "*" — istalgan hududda topiladi */
  area: string;
  /** Taxminiy davomiyligi (soat) */
  hours: number;
  /** Taxminiy narx, AQSh dollarida, 1 kishi uchun (0 — bepul) */
  cost: number;
  time: DayPart;
  /** 1 — albatta ko'rish kerak, 2 — tavsiya, 3 — vaqt bo'lsa */
  priority: 1 | 2 | 3;
  tip: string;
  /** Yopiq kunlar: 0 — yakshanba ... 6 — shanba */
  closed?: number[];
  icon?: string;
  /** Faqat ovqatlanish joylari uchun */
  tier?: BudgetStyle;
  meal?: MealType;
  /** Oldindan chipta olish tavsiya etiladi — rasmiy sayt manzili */
  ticket?: string;
  /** Xaritada qidirish uchun nom (lotin/mahalliy), agar o'zbekcha nomdan farq qilsa */
  map?: string;
  /** Joy haqida qisqa izoh (descriptions.ts dan qo'shiladi) */
  desc?: string;
};

/** Shahar ichidagi transport turi */
export type TransitMode = 'piyoda' | 'metro' | 'tramvay' | 'avtobus' | 'parom' | 'taksi' | 'poyezd' | 'funikulyor' | 'kanat' | 'monorels';

/** Ikki hudud orasida qanday borish mumkin */
export type TransitLink = {
  a: string;
  b: string;
  mode: TransitMode;
  /** Masalan: "T1 tramvay: Sultanahmet → Kabataş" */
  line: string;
  /** Taxminiy vaqt, daqiqa */
  min: number;
  /** Taxminiy narx, USD, 1 kishi */
  cost: number;
};

export type Transit = {
  /** Transport kartasi / chipta haqida bir jumla */
  card: string;
  tips: string[];
  links: TransitLink[];
  /** Aniq yo'l topilmasa */
  fallback: Omit<TransitLink, 'a' | 'b'>;
};

export type City = {
  id: string;
  name: string;
  country: string;
  flag: string;
  /** Foydalanuvchi yozishi mumkin bo'lgan nomlar (kichik harfda, apostrofsiz) */
  aliases: string[];
  /** Hududlar — yaqinlik tartibida (qo'shnilar yonma-yon) */
  areas: string[];
  intro: string;
  /** Aeroport/shahar IATA kodi (aviachipta havolalari uchun) */
  iata: string;
  /**
   * Bir-biridan uzoq hudud guruhlari (masalan, Makka va Madina). Bir kunda faqat bitta
   * guruhdagi joylar taklif qilinadi va kunlar guruhlar bo'yicha ketma-ket boradi.
   */
  regions?: string[][];
  places: Place[];
  /** Shaharning uzoq qismi alohida "shahar" sifatida (masalan, Madina): asl shahar va guruh indeksi */
  base?: { id: string; region: number };
};
