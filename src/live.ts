import AsyncStorage from '@react-native-async-storage/async-storage';
import { Rates } from './currency';
import { BUNDLED_PRICES, parsePriceTable, PriceTable } from './destinations/prices';

/**
 * Internetdan yangilanadigan ma'lumotlar: valyuta kursi va narx jadvali.
 * Oxirgi olingani qurilmada saqlanadi — internet bo'lmasa ham ishlaydi.
 */

export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/** O'zbekiston Markaziy banki: kunlik rasmiy kurslar */
export const CBU_URL = 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/';
/** Zaxira manba (Markaziy bank ochilmasa) */
export const ER_URL = 'https://open.er-api.com/v6/latest/USD';
/** Narx jadvali: GitHub'dagi eng yangi nusxa, ochilmasa — CDN */
export const PRICES_URLS = [
  'https://raw.githubusercontent.com/agulomov-11/zento/main/data/prices.json',
  'https://cdn.jsdelivr.net/gh/agulomov-11/zento@main/data/prices.json',
];

const KEY = 'zento.live.v1';

export type LiveCache = {
  rates?: Rates & { at: number };
  prices?: { table: PriceTable; at: number };
};

const sane = (r: Rates) => r.uzs > 3000 && r.uzs < 100000 && r.rub > 20 && r.rub < 500;

/** "08.12.2026" → "2026-12-08" */
const isoDate = (d: unknown) => {
  const m = typeof d === 'string' ? d.match(/^(\d{2})\.(\d{2})\.(\d{4})$/) : null;
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};

/** Markaziy bank javobidan: 1 dollar — necha so'm, necha rubl */
export function parseCbu(x: unknown): Rates | null {
  if (!Array.isArray(x)) return null;
  const rate = (ccy: string) => {
    const row = x.find((r) => r && r.Ccy === ccy);
    const v = row ? Number(row.Rate) / (Number(row.Nominal) || 1) : NaN;
    return { v, date: isoDate(row?.Date) };
  };
  const usd = rate('USD');
  const rub = rate('RUB');
  if (!(usd.v > 0) || !(rub.v > 0)) return null;
  const r = { uzs: usd.v, rub: Math.round((usd.v / rub.v) * 100) / 100, date: usd.date };
  return sane(r) ? r : null;
}

/** Zaxira manba javobidan */
export function parseErApi(x: unknown): Rates | null {
  const rates = (x as { rates?: Record<string, number> } | null)?.rates;
  const unix = (x as { time_last_update_unix?: number } | null)?.time_last_update_unix;
  if (!rates || !(rates.UZS > 0) || !(rates.RUB > 0)) return null;
  const r = { uzs: rates.UZS, rub: rates.RUB, date: unix ? new Date(unix * 1000).toISOString().slice(0, 10) : '' };
  return sane(r) ? r : null;
}

async function getJson(fetcher: Fetcher, url: string): Promise<unknown> {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => ctl?.abort(), 10000);
  try {
    const r = await fetcher(url, { signal: ctl?.signal, headers: { Accept: 'application/json' } });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Bugungi kurs: avval Markaziy bank, bo'lmasa zaxira manba */
export async function fetchRates(fetcher: Fetcher = fetch): Promise<Rates | null> {
  return parseCbu(await getJson(fetcher, CBU_URL)) ?? parseErApi(await getJson(fetcher, ER_URL));
}

/** Eng yangi narx jadvali (ilovadagisi ustiga qo'yilgan) */
export async function fetchPriceTable(fetcher: Fetcher = fetch): Promise<PriceTable | null> {
  for (const url of PRICES_URLS) {
    const t = parsePriceTable(await getJson(fetcher, url), BUNDLED_PRICES);
    if (t) return t;
  }
  return null;
}

export async function loadLive(): Promise<LiveCache> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const c = raw ? (JSON.parse(raw) as LiveCache) : {};
    // Saqlangan jadval ham tekshiriladi; ilova yangilanib, unga yangiroq jadval kelgan bo'lsa — o'shanisi
    const table = c.prices ? parsePriceTable(c.prices.table, BUNDLED_PRICES) : null;
    if (table && table.updated < BUNDLED_PRICES.updated) return { rates: c.rates && sane(c.rates) ? c.rates : undefined };
    return { rates: c.rates && sane(c.rates) ? c.rates : undefined, prices: table && c.prices ? { table, at: c.prices.at } : undefined };
  } catch {
    return {};
  }
}

export async function saveLive(c: LiveCache): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    // keyingi yangilanishda qayta saqlanadi
  }
}
