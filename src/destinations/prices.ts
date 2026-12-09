/**
 * Safar narxini taxminiy hisoblash uchun shahar narxlari (dollarda, 2026-yil oxiri).
 * Uchta qiymat — sayohat uslubi bo'yicha: [tejamkor, o'rtacha, hashamatli].
 * Aniq narxlar emas: mo'ljal uchun. Mehmonxonalar bazasi kengaytirilganda aniqlashtiriladi.
 */
export type Tiered = [number, number, number];

export type CityPrices = {
  /** Mehmonxona: bir xona, bir kecha (2 kishilik) */
  hotel: Tiered;
  /** Ovqat: bir kishi, bir kun (nonushta, tushlik, kechki ovqat) */
  food: Tiered;
  /** Shahar ichida yurish: bir kishi, bir kun (metro, avtobus, ba'zan taksi) */
  transport: number;
  /** Aeroportdan mehmonxonagacha taksi: bir mashina, bir tomonga */
  airportTaxi: number;
  /** Davlat (viza va sug'urta uchun) */
  country: CountryCode;
};

export type CountryCode = 'uz' | 'tr' | 'ae' | 'schengen' | 'gb' | 'kr' | 'ge' | 'az' | 'my' | 'th' | 'eg' | 'sa' | 'ru' | 'kz';

/**
 * O'zbekiston fuqarosi uchun viza (bir kishi, taxminiy, xizmat haqi bilan) va sug'urta zarurmi.
 * Hujjatlar bo'limi qo'shilganda aniqlashtiriladi.
 */
export const COUNTRY_FEES: Record<CountryCode, { visa: number; insurance: boolean; note: string }> = {
  uz: { visa: 0, insurance: false, note: '' },
  tr: { visa: 0, insurance: true, note: 'Vizasiz (30 kungacha)' },
  ae: { visa: 100, insurance: true, note: 'Turistik viza' },
  schengen: { visa: 125, insurance: true, note: "Shengen vizasi, sug'urta majburiy" },
  gb: { visa: 160, insurance: true, note: 'Buyuk Britaniya vizasi' },
  kr: { visa: 60, insurance: true, note: 'Koreya vizasi' },
  ge: { visa: 0, insurance: true, note: 'Vizasiz' },
  az: { visa: 0, insurance: true, note: 'Vizasiz' },
  my: { visa: 0, insurance: true, note: 'Vizasiz (30 kungacha)' },
  th: { visa: 40, insurance: true, note: 'Elektron viza' },
  eg: { visa: 25, insurance: true, note: 'Aeroportda viza' },
  sa: { visa: 130, insurance: false, note: "Umra/turistik viza (sug'urta ichida)" },
  ru: { visa: 0, insurance: true, note: 'Vizasiz' },
  kz: { visa: 0, insurance: true, note: 'Vizasiz' },
};

/** Sug'urta: bir kishi, bir kun */
export const INSURANCE_PER_DAY = 1.5;

/** Madina — Makka shahrining 1-hudud guruhi, lekin narxlari alohida */
export const MADINA = 'madina';

export const CITY_PRICES: Record<string, CityPrices> = {
  istanbul: { hotel: [45, 95, 220], food: [20, 40, 80], transport: 5, airportTaxi: 35, country: 'tr' },
  antalya: { hotel: [40, 85, 200], food: [18, 35, 70], transport: 6, airportTaxi: 30, country: 'tr' },
  dubai: { hotel: [60, 130, 320], food: [25, 50, 110], transport: 8, airportTaxi: 30, country: 'ae' },
  samarqand: { hotel: [30, 60, 130], food: [8, 15, 30], transport: 3, airportTaxi: 5, country: 'uz' },
  buxoro: { hotel: [30, 60, 120], food: [8, 15, 30], transport: 2, airportTaxi: 5, country: 'uz' },
  xiva: { hotel: [25, 50, 100], food: [7, 13, 25], transport: 2, airportTaxi: 10, country: 'uz' },
  parij: { hotel: [110, 200, 450], food: [40, 70, 140], transport: 8, airportTaxi: 60, country: 'schengen' },
  rim: { hotel: [90, 170, 380], food: [35, 60, 120], transport: 7, airportTaxi: 55, country: 'schengen' },
  london: { hotel: [120, 220, 480], food: [40, 75, 150], transport: 12, airportTaxi: 80, country: 'gb' },
  xelsinki: { hotel: [90, 160, 300], food: [35, 60, 120], transport: 8, airportTaxi: 45, country: 'schengen' },
  barselona: { hotel: [90, 170, 380], food: [35, 60, 120], transport: 7, airportTaxi: 40, country: 'schengen' },
  seul: { hotel: [55, 110, 260], food: [20, 40, 80], transport: 6, airportTaxi: 60, country: 'kr' },
  tbilisi: { hotel: [30, 65, 160], food: [12, 25, 50], transport: 3, airportTaxi: 15, country: 'ge' },
  boku: { hotel: [40, 80, 200], food: [15, 30, 60], transport: 4, airportTaxi: 20, country: 'az' },
  kualalumpur: { hotel: [30, 70, 170], food: [12, 25, 55], transport: 5, airportTaxi: 25, country: 'my' },
  bangkok: { hotel: [30, 70, 180], food: [10, 22, 50], transport: 5, airportTaxi: 20, country: 'th' },
  sharm: { hotel: [40, 90, 220], food: [15, 30, 60], transport: 6, airportTaxi: 15, country: 'eg' },
  makka: { hotel: [70, 160, 400], food: [15, 30, 60], transport: 6, airportTaxi: 60, country: 'sa' },
  [MADINA]: { hotel: [50, 110, 260], food: [15, 30, 60], transport: 5, airportTaxi: 25, country: 'sa' },
  moskva: { hotel: [50, 100, 250], food: [20, 40, 80], transport: 5, airportTaxi: 35, country: 'ru' },
  olmaota: { hotel: [40, 80, 180], food: [15, 30, 60], transport: 4, airportTaxi: 12, country: 'kz' },
};

/** Bazada yo'q shahar uchun o'rtacha qiymatlar */
export const DEFAULT_PRICES: CityPrices = {
  hotel: [50, 100, 240],
  food: [20, 35, 70],
  transport: 5,
  airportTaxi: 30,
  country: 'tr',
};

/** Shaharlararo yo'l: bir kishi, bir tomonga (Umra: Haramayn poyezdi Madina ↔ Makka) */
export const INTERCITY: Record<string, number> = { 'madina-makka': 60, 'makka-madina': 60 };
