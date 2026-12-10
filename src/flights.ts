/**
 * Aviabiletlar: Supabase Edge Function ("flights") orqali Travelpayouts narxlari.
 * Server hali ulanmagan bo'lsa yoki javob bermasa — namuna reyslar (ekranda "namuna" deb ko'rsatiladi),
 * shunda reja tuzish to'xtab qolmaydi.
 */
import { backend, BackendConfig } from './backend';
import { AIRPORTS } from './destinations/geo';
import { City } from './destinations/types';
import { DEFAULT_MARKER } from '../supabase/functions/_shared/flights';
import type { Flight, Leg } from '../supabase/functions/_shared/flights';

export type { Flight, Leg };

/** Shaharlar vaqt mintaqasi: IANA nomi (server uchun) va qishki UTC farqi (namuna reyslar uchun) */
export const CITY_TZ: Record<string, { tz: string; utc: number }> = {
  istanbul: { tz: 'Europe/Istanbul', utc: 3 },
  antalya: { tz: 'Europe/Istanbul', utc: 3 },
  dubai: { tz: 'Asia/Dubai', utc: 4 },
  samarqand: { tz: 'Asia/Samarkand', utc: 5 },
  buxoro: { tz: 'Asia/Samarkand', utc: 5 },
  xiva: { tz: 'Asia/Samarkand', utc: 5 },
  toshkent: { tz: 'Asia/Tashkent', utc: 5 },
  kapadokiya: { tz: 'Europe/Istanbul', utc: 3 },
  trabzon: { tz: 'Europe/Istanbul', utc: 3 },
  abudabi: { tz: 'Asia/Dubai', utc: 4 },
  doha: { tz: 'Asia/Qatar', utc: 3 },
  qohira: { tz: 'Africa/Cairo', utc: 2 },
  hurgada: { tz: 'Africa/Cairo', utc: 2 },
  qozon: { tz: 'Europe/Moscow', utc: 3 },
  sanktpeterburg: { tz: 'Europe/Moscow', utc: 3 },
  bishkek: { tz: 'Asia/Bishkek', utc: 6 },
  issiqkol: { tz: 'Asia/Bishkek', utc: 6 },
  bali: { tz: 'Asia/Makassar', utc: 8 },
  phuket: { tz: 'Asia/Bangkok', utc: 7 },
  parij: { tz: 'Europe/Paris', utc: 1 },
  rim: { tz: 'Europe/Rome', utc: 1 },
  london: { tz: 'Europe/London', utc: 0 },
  xelsinki: { tz: 'Europe/Helsinki', utc: 2 },
  seul: { tz: 'Asia/Seoul', utc: 9 },
  tbilisi: { tz: 'Asia/Tbilisi', utc: 4 },
  boku: { tz: 'Asia/Baku', utc: 4 },
  kualalumpur: { tz: 'Asia/Kuala_Lumpur', utc: 8 },
  bangkok: { tz: 'Asia/Bangkok', utc: 7 },
  sharm: { tz: 'Africa/Cairo', utc: 2 },
  makka: { tz: 'Asia/Riyadh', utc: 3 },
  moskva: { tz: 'Europe/Moscow', utc: 3 },
  olmaota: { tz: 'Asia/Almaty', utc: 5 },
  barselona: { tz: 'Europe/Madrid', utc: 1 },
  jidda: { tz: 'Asia/Riyadh', utc: 3 },
  batumi: { tz: 'Asia/Tbilisi', utc: 4 },
  turkiston: { tz: 'Asia/Almaty', utc: 5 },
  shorja: { tz: 'Asia/Dubai', utc: 4 },
  alanya: { tz: 'Europe/Istanbul', utc: 3 },
  singapur: { tz: 'Asia/Singapore', utc: 8 },
  tokio: { tz: 'Asia/Tokyo', utc: 9 },
  maldiv: { tz: 'Indian/Maldives', utc: 5 },
  maskat: { tz: 'Asia/Muscat', utc: 4 },
  nyachang: { tz: 'Asia/Ho_Chi_Minh', utc: 7 },
  shahrisabz: { tz: 'Asia/Samarkand', utc: 5 },
  termiz: { tz: 'Asia/Samarkand', utc: 5 },
  fargona: { tz: 'Asia/Tashkent', utc: 5 },
  nukus: { tz: 'Asia/Samarkand', utc: 5 },
};

/** O'zbekiston aeroportlari — hammasi bitta mintaqada */
const ORIGIN_TZ = { tz: 'Asia/Tashkent', utc: 5 };

export const AIRLINES: Record<string, string> = {
  HY: 'Uzbekistan Airways',
  C6: 'Centrum Air',
  HH: 'Qanot Sharq',
  TK: 'Turkish Airlines',
  PC: 'Pegasus',
  FZ: 'flydubai',
  J2: 'Azerbaijan Airlines',
  KC: 'Air Astana',
  QR: 'Qatar Airways',
  A9: 'Georgian Airways',
  XC: 'Corendon',
  OZ: 'Asiana',
  SV: 'Saudia',
  EY: 'Etihad',
  EK: 'Emirates',
  AI: 'Air India',
  WY: 'Oman Air',
  XQ: 'SunExpress',
  VF: 'AJet',
  G9: 'Air Arabia',
  J9: 'Jazeera Airways',
  GF: 'Gulf Air',
  XY: 'flynas',
  W6: 'Wizz Air',
  '5W': 'Wizz Air Abu Dhabi',
  SU: 'Aeroflot',
  S7: 'S7 Airlines',
  DP: 'Pobeda',
  U6: 'Ural Airlines',
  IQ: 'Qazaq Air',
  DV: 'SCAT',
  ZM: 'Air Manas',
  LH: 'Lufthansa',
  AF: 'Air France',
  KL: 'KLM',
  BA: 'British Airways',
  AZ: 'ITA Airways',
  LO: 'LOT',
  OS: 'Austrian',
  AY: 'Finnair',
  SK: 'SAS',
  IB: 'Iberia',
  VY: 'Vueling',
  KE: 'Korean Air',
  TG: 'Thai Airways',
  MH: 'Malaysia Airlines',
  AK: 'AirAsia',
  MS: 'EgyptAir',
  '6E': 'IndiGo',
  CZ: 'China Southern',
};
export const airlineName = (code: string) => AIRLINES[code] ?? code;

export type FlightQuery = { from: string; city: City; depart: string; ret: string };
export type FlightResult = { flights: Flight[]; sample: boolean };

/** Reyslarni qidiradi; narx bo'yicha arzondan qimmatga */
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

export async function searchFlights(
  q: FlightQuery,
  fetcher: Fetcher = fetch,
  cfg: BackendConfig | null = backend(),
): Promise<FlightResult> {
  const to = q.city.iata;
  if (!to || to === q.from) return { flights: [], sample: false };
  if (cfg) {
    const tz = CITY_TZ[q.city.id]?.tz;
    if (tz) {
      const params = new URLSearchParams({ origin: q.from, destination: to, depart: q.depart, return: q.ret, tz, originTz: ORIGIN_TZ.tz });
      try {
        const r = await fetcher(`${cfg.url}/functions/v1/flights?${params}`, {
          headers: { Authorization: `Bearer ${cfg.anonKey}`, apikey: cfg.anonKey },
        });
        if (r.ok) {
          // Server ishlayapti: bo'sh ro'yxat ham haqiqiy javob ("bu sanalarga narx topilmadi")
          const body = (await r.json()) as { flights?: Flight[] };
          return { flights: [...(body.flights ?? [])].sort((a, b) => a.price - b.price), sample: false };
        }
      } catch {
        // Internet yoki server javob bermadi — pastda namuna reyslar
      }
    }
  }
  return { flights: sampleFlights(q), sample: true };
}

/* ---------------- Namuna reyslar (server ulanmaguncha) ---------------- */

const TASHKENT: [number, number] = [41.2579, 69.2812];

function km(a: [number, number], b: [number, number]): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Bir xil so'rovga har doim bir xil namuna (sahifa yangilanganda "sakramasin") */
function seeded(key: string): () => number {
  let s = 0;
  for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** "2027-05-03", 510 daqiqa → "2027-05-03T08:30" (sana o'tib ketsa — keyingi kun) */
function at(date: string, minutes: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + minutes * 60_000);
  return t.toISOString().slice(0, 16);
}

function airlinesFor(city: City): { direct: string[]; via: string[] } {
  const region: Record<string, { direct: string[]; via: string[] }> = {
    istanbul: { direct: ['HY', 'TK', 'PC'], via: ['J2'] },
    antalya: { direct: ['HY', 'XC'], via: ['TK', 'PC'] },
    kapadokiya: { direct: [], via: ['TK', 'PC'] },
    trabzon: { direct: [], via: ['TK', 'PC'] },
    abudabi: { direct: ['EY', 'HY'], via: ['FZ', 'QR'] },
    doha: { direct: ['QR'], via: ['FZ', 'TK'] },
    qohira: { direct: ['MS'], via: ['TK', 'FZ', 'QR'] },
    qozon: { direct: ['HY'], via: ['SU'] },
    sanktpeterburg: { direct: ['HY'], via: ['SU'] },
    bishkek: { direct: ['HY'], via: [] },
    issiqkol: { direct: ['HY'], via: [] },
    dubai: { direct: ['HY', 'FZ'], via: ['QR'] },
    boku: { direct: ['J2', 'HY'], via: ['TK'] },
    tbilisi: { direct: ['HY', 'A9'], via: ['J2'] },
    olmaota: { direct: ['KC', 'HY'], via: ['C6'] },
    makka: { direct: ['HY', 'SV'], via: ['FZ'] },
    seul: { direct: ['HY', 'OZ'], via: ['KC'] },
    jidda: { direct: ['HY', 'SV'], via: ['FZ', 'XY'] },
    batumi: { direct: ['HY'], via: ['A9', 'J2'] },
    turkiston: { direct: ['KC'], via: ['KC'] },
    shorja: { direct: ['G9', 'HY'], via: ['FZ'] },
    alanya: { direct: ['XC', 'HY'], via: ['TK', 'PC'] },
    singapur: { direct: ['QR', 'EK'], via: ['TK'] },
    tokio: { direct: ['TK'], via: ['OZ', 'KC'] },
    maldiv: { direct: ['HY'], via: ['FZ', 'QR', 'EK'] },
    maskat: { direct: ['WY'], via: ['FZ', 'QR'] },
    nyachang: { direct: ['HY'], via: ['KC'] },
  };
  if (region[city.id]) return region[city.id];
  if (['samarqand', 'buxoro', 'xiva', 'toshkent', 'shahrisabz', 'termiz', 'fargona', 'nukus'].includes(city.id))
    return { direct: ['HY', 'HH', 'C6'], via: [] };
  return { direct: ['HY'], via: ['TK', 'PC', 'FZ', 'J2'] };
}

export function sampleFlights({ from, city, depart, ret }: FlightQuery): Flight[] {
  const to = city.iata;
  const dest = AIRPORTS[city.id]?.pos;
  if (!to || !dest || to === from) return [];
  const rnd = seeded(`${from}-${to}-${depart}-${ret}`);
  const dist = km(TASHKENT, dest);
  const direct = Math.round((35 + (dist / 780) * 60) / 5) * 5;
  const shift = ((CITY_TZ[city.id]?.utc ?? ORIGIN_TZ.utc) - ORIGIN_TZ.utc) * 60;
  const { direct: dAir, via } = airlinesFor(city);
  const domestic = via.length === 0;
  // Uchish vaqtlari (Toshkent vaqti) va qaytish (manzil vaqti)
  const slots = domestic ? [7 * 60 + 10, 13 * 60 + 40, 19 * 60 + 25] : [2 * 60 + 35, 8 * 60 + 40, 12 * 60 + 15, 18 * 60 + 50, 23 * 60 + 30];
  const backSlots = domestic ? [9 * 60, 16 * 60 + 20, 21 * 60 + 5] : [4 * 60 + 15, 10 * 60 + 30, 15 * 60 + 45, 20 * 60 + 10];
  const base = 60 + dist * 0.085;
  const out: Flight[] = slots.map((dep, i) => {
    const transfers = !domestic && i % 2 === 1 && via.length ? 1 : 0;
    const airline = transfers ? via[i % via.length] : dAir[i % dAir.length];
    const outMin = direct + transfers * (150 + Math.round(rnd() * 8) * 15);
    const backDep = backSlots[(i + 1) % backSlots.length];
    const backMin = direct + 10 + transfers * (165 + Math.round(rnd() * 6) * 15);
    const out: Leg = { depart: at(depart, dep), arrive: at(depart, dep + outMin + shift), minutes: outMin, transfers };
    const back: Leg | null = ret
      ? { depart: at(ret, backDep), arrive: at(ret, backDep + backMin - shift), minutes: backMin, transfers }
      : null;
    const price = Math.round((base * (transfers ? 0.82 : 1) * (0.85 + rnd() * 0.4)) / 5) * 5 * (ret ? 2 : 1);
    const num = String(100 + Math.floor(rnd() * 800));
    return {
      id: `sample-${airline}${num}-${out.depart}`,
      airline,
      flightNumber: num,
      price,
      out,
      back,
      link: searchLink(from, to, depart, ret),
    };
  });
  return out.sort((a, b) => a.price - b.price);
}

/**
 * Reys tanlanmagan bo'lsa — taxminiy aviabilet narxi: bir kishi, borish-qaytish, dollarda.
 * Namuna reyslar bilan bir xil hisob (masofaga qarab). Uchish shahrining o'zi bo'lsa — 0.
 */
export function estimateFlightUsd(from: string, city: City): number {
  const dest = AIRPORTS[city.id]?.pos;
  if (!city.iata || !dest) return 0;
  return oneWayFlightUsd(from, city.iata, dest) * 2;
}

/** Bir tomonga taxminiy narx (bir kishi): shu aeroportga yoki undan. Uchish aeroportining o'zi — 0 */
export function oneWayFlightUsd(from: string, code: string, pos: [number, number]): number {
  if (code === from) return 0;
  const base = 60 + km(TASHKENT, pos) * 0.085;
  return Math.round((base * 1.05) / 5) * 5;
}

/** Aviasales'da shu sanalarga qidiruv (hamkor raqami bilan) */
export function searchLink(from: string, to: string, depart: string, ret: string, adults = 1): string {
  const ddmm = (iso: string) => iso.slice(8, 10) + iso.slice(5, 7);
  const n = Math.max(1, Math.min(9, Math.round(adults)));
  return `https://www.aviasales.com/search/${from}${ddmm(depart)}${to}${ret ? ddmm(ret) : ''}${n}?marker=${DEFAULT_MARKER}`;
}

/** "2027-05-03T08:40" → "08:40" */
export const hhmm = (iso: string) => iso.slice(11, 16);
/** "2027-05-03T08:40" → "2027-05-03" */
export const dayOf = (iso: string) => iso.slice(0, 10);
