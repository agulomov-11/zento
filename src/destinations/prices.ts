import bundled from '../../data/prices.json';

/**
 * Safar narxini taxminiy hisoblash uchun shahar narxlari (dollarda, 2026-yil oxiri).
 * Uchta qiymat — sayohat uslubi bo'yicha: [tejamkor, o'rtacha, hashamatli].
 * Aniq narxlar emas: mo'ljal uchun. Qiymatlar `data/prices.json` faylida.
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

/** Davlat kodi (viza va sug'urta uchun): uz, tr, ae, schengen, gb, ... */
export type CountryCode = string;

/** O'zbekiston fuqarosi uchun viza (bir kishi, taxminiy, xizmat haqi bilan) va sug'urta zarurmi */
export type CountryFees = { visa: number; insurance: boolean; note: string };

/**
 * Narx jadvali — `data/prices.json`. Ilova bilan birga keladi (internetsiz ishlaydi) va har ochilganda
 * GitHub'dagi eng yangi nusxasi yuklab olinadi (APK yangilamasdan narxlarni o'zgartirish mumkin).
 */
export type PriceTable = {
  /** Jadval qachon yangilangan (YYYY-MM-DD) */
  updated: string;
  /** Sug'urta: bir kishi, bir kun */
  insurancePerDay: number;
  countries: Record<string, CountryFees>;
  /** Bazada yo'q shahar uchun o'rtacha qiymatlar */
  default: CityPrices;
  /** Shaharlararo yo'l: bir kishi, bir tomonga ("madina-makka") */
  /** Eski (1.1.0 gacha) ilovalar uchun: Madina–Makka poyezd narxi. Yangi kod — routes */
  intercity: Record<string, number>;
  /** Shaharlararo yo'llar: "a-b" (ikki tomonga ham) → variantlar, birinchisi — tavsiya */
  routes: Record<string, RouteOption[]>;
  cities: Record<string, CityPrices>;
  /** Shahar hududlari: mehmonxona narxi koeffitsienti va Booking'da qidirish nomi */
  areas: Record<string, Record<string, HotelArea>>;
};

/** Hudud: markazda qimmatroq, chetda arzonroq; search — Booking'da shu nom bilan qidiriladi ('' — shahar bo'yicha) */
export type HotelArea = { factor: number; search: string };

/** Shaharlararo transport turi */
export type TransferMode = 'train' | 'bus' | 'flight' | 'car';
export const TRANSFER_MODES: TransferMode[] = ['train', 'bus', 'flight', 'car'];

/** Shaharlararo yo'l varianti: nomi (Afrosiyob, Eurostar), yo'lda daqiqa, 1 kishi uchun narx (USD), chipta havolasi */
export type RouteOption = { mode: TransferMode; name: string; min: number; usd: number; url: string };

/** Madina — Makka shahrining 1-hudud guruhi, lekin narxlari alohida */
export const MADINA = 'madina';

const num = (x: unknown, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max;
const tiered = (x: unknown): x is Tiered => Array.isArray(x) && x.length === 3 && x.every((v) => num(v, 5000));
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

function cityOk(x: unknown): x is CityPrices {
  if (!obj(x)) return false;
  return tiered(x.hotel) && tiered(x.food) && num(x.transport, 500) && num(x.airportTaxi, 1000) && typeof x.country === 'string';
}
function feesOk(x: unknown): x is CountryFees {
  return obj(x) && num(x.visa, 2000) && typeof x.insurance === 'boolean' && typeof x.note === 'string';
}
/** Yo'l variantlari: [tur, nom, daqiqa, narx, havola]; noto'g'risi tashlanadi */
function routesOf(x: unknown): RouteOption[] {
  if (!Array.isArray(x)) return [];
  const out: RouteOption[] = [];
  for (const v of x) {
    if (!Array.isArray(v)) continue;
    const [mode, name, min, usd, url] = v;
    if (!TRANSFER_MODES.includes(mode) || typeof name !== 'string' || !num(min, 48 * 60) || min < 10 || !num(usd, 2000)) continue;
    // Havola — faqat https (masofadan kelgan jadvalda boshqa narsa ochilmasin)
    out.push({ mode, name, min, usd, url: typeof url === 'string' && url.startsWith('https://') ? url : '' });
  }
  return out;
}
function areasOf(x: unknown): Record<string, HotelArea> {
  const out: Record<string, HotelArea> = {};
  if (obj(x))
    for (const [k, v] of Object.entries(x))
      if (Array.isArray(v) && typeof v[0] === 'number' && v[0] >= 0.3 && v[0] <= 3 && typeof v[1] === 'string')
        out[k] = { factor: v[0], search: v[1] };
  return out;
}

function pick<T>(x: unknown, ok: (v: unknown) => v is T): Record<string, T> {
  const out: Record<string, T> = {};
  if (obj(x)) for (const [k, v] of Object.entries(x)) if (ok(v)) out[k] = v;
  return out;
}

/**
 * Yuklab olingan jadvalni tekshiradi va ilovadagi jadval ustiga qo'yadi: noto'g'ri yozuvlar tashlab
 * yuboriladi, yo'q shaharlar ilovadagidan olinadi. Umuman yaroqsiz bo'lsa — null.
 */
export function parsePriceTable(x: unknown, base?: PriceTable): PriceTable | null {
  if (!obj(x) || typeof x.updated !== 'string') return null;
  const cities = pick(x.cities, cityOk);
  if (!base && !Object.keys(cities).length) return null;
  return {
    updated: x.updated,
    insurancePerDay: num(x.insurancePerDay, 100) ? x.insurancePerDay : (base?.insurancePerDay ?? 1.5),
    countries: { ...base?.countries, ...pick(x.countries, feesOk) },
    default: cityOk(x.default) ? x.default : (base?.default ?? Object.values(cities)[0]),
    intercity: { ...base?.intercity, ...pick(x.intercity, (v): v is number => num(v, 2000)) },
    routes: {
      ...base?.routes,
      ...Object.fromEntries(
        Object.entries(obj(x.routes) ? x.routes : {})
          .map(([k, v]) => [k, routesOf(v)] as const)
          .filter(([, v]) => v.length),
      ),
    },
    cities: { ...base?.cities, ...cities },
    areas: {
      ...base?.areas,
      ...Object.fromEntries(
        Object.entries(obj(x.areas) ? x.areas : {}).map(([city, a]) => [city, { ...base?.areas[city], ...areasOf(a) }]),
      ),
    },
  };
}

/** Ilova bilan birga kelgan jadval */
export const BUNDLED_PRICES: PriceTable = parsePriceTable(bundled)!;

let active = BUNDLED_PRICES;

/** Yangi jadvalni qo'llaydi (null — ilovadagisiga qaytadi) */
export function setPriceTable(t: PriceTable | null) {
  active = t ?? BUNDLED_PRICES;
}
export const priceTable = () => active;

export const cityPrices = (key: string): CityPrices => active.cities[key] ?? active.default;
export const countryFees = (code: string): CountryFees => active.countries[code] ?? { visa: 0, insurance: true, note: '' };
/** Mehmonxona hududi (shahar id — asosiy shahar, masalan Madina uchun ham "makka") */
export const hotelArea = (cityId: string, area: string | undefined): HotelArea | null => (area && active.areas[cityId]?.[area]) || null;
/** Ikki joy orasidagi ma'lum yo'llar (narx jadvali kalitlari bo'yicha, ikki tomonga ham); yo'q bo'lsa — [] */
export const routeOptions = (from: string, to: string): RouteOption[] =>
  active.routes[`${from}-${to}`] ?? active.routes[`${to}-${from}`] ?? [];
