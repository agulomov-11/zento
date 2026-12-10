/**
 * Namoz vaqtlari.
 *
 * Safar rejalanganda vaqtlar internetdan (Aladhan, api.aladhan.com) yuklanib safarning o'zida
 * saqlanadi — keyin internetsiz ham ko'rinadi. Yuklab bo'lmasa — telefonda hisoblanadi
 * (o'sha usul va burchaklar bilan, bir-ikki daqiqa farq qilishi mumkin).
 *
 * Usul davlatga qarab: Saudiya — Umm al-Quro, Turkiya — Diyanet, BAA — Dubay, Malayziya — JAKIM,
 * Misr — Misr usuli, Rossiya — Rossiya muftiyati, qolganlar — Musulmon olami ligasi (MWL).
 * Asr — Hanafiy (o'zbeklar mazhabi); Makka va Madinada — Haramdagi jamoat vaqti (standart).
 * Shimoliy shaharlarda (yozda tun qisqa) — "burchakka asoslangan" qoida.
 */
import { CITY_TZ } from './flights';
import { PLACE_GEO } from './destinations/geo';
import { City } from './destinations/types';
import { cityCenter, LatLng } from './itinerary';
import { PrayerTimes, Trip, TripPrayers } from './types';
import { stopCity, stopOn } from './stops';
import { MADINA, UMRA_CITY } from './umra';
import { tripDays } from './utils';

export type { PrayerTimes, TripPrayers };
export const PRAYER_NAMES = ['Bomdod', 'Quyosh', 'Peshin', 'Asr', 'Shom', 'Xufton'] as const;

/** Hisoblash usuli: Aladhan raqami va burchaklari (xufton daqiqada bo'lsa — shomdan keyin) */
type Method = { id: number; fajr: number; isha: number | { min: number }; name?: string };
const METHODS: Record<string, Method> = {
  mwl: { id: 3, fajr: 18, isha: 17, name: 'Musulmon olami ligasi' },
  ummalqura: { id: 4, fajr: 18.5, isha: { min: 90 }, name: 'Umm al-Quro' },
  egypt: { id: 5, fajr: 19.5, isha: 17.5, name: 'Misr' },
  diyanet: { id: 13, fajr: 18, isha: 17, name: 'Diyanet' },
  russia: { id: 14, fajr: 16, isha: 15, name: 'Rossiya muftiyati' },
  dubai: { id: 16, fajr: 18.2, isha: 18.2, name: 'Dubay' },
  jakim: { id: 17, fajr: 20, isha: 18, name: 'JAKIM' },
};

/** Shu shahar uchun hisoblash usuli nomi (izoh uchun) */
export const prayerMethodName = (city: City) => METHODS[CITY_METHOD[city.id] ?? 'mwl'].name ?? '';
const CITY_METHOD: Record<string, keyof typeof METHODS> = {
  makka: 'ummalqura',
  istanbul: 'diyanet',
  antalya: 'diyanet',
  kapadokiya: 'diyanet',
  trabzon: 'diyanet',
  abudabi: 'dubai',
  doha: 'dubai',
  qohira: 'egypt',
  hurgada: 'egypt',
  qozon: 'russia',
  sanktpeterburg: 'russia',
  bali: 'jakim',
  singapur: 'jakim',
  jidda: 'ummalqura',
  shorja: 'dubai',
  alanya: 'diyanet',
  dubai: 'dubai',
  kualalumpur: 'jakim',
  sharm: 'egypt',
  moskva: 'russia',
};

/** Shu shaharda vaqtlar qaysi tashkilot taqvimiga yaqin — izoh uchun */
export const OFFICIAL_SOURCE: Record<string, string> = {
  samarqand: 'muslim.uz',
  buxoro: 'muslim.uz',
  xiva: 'muslim.uz',
  toshkent: 'muslim.uz',
  shahrisabz: 'muslim.uz',
  termiz: 'muslim.uz',
  fargona: 'muslim.uz',
  nukus: 'muslim.uz',
};

type Spot = { date: string; pos: LatLng; method: Method; school: 0 | 1; tz?: string; utc: number };

/**
 * Shu kuni namoz vaqti qaysi nuqta uchun: o'sha kuni turgan shahar (ko'p shaharli safarda — bosqich shahri),
 * Umra safarida — o'sha shahar masjidi
 */
function spotOf(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, main: City, date: string): Spot {
  const stop = stopOn(trip, date);
  const city = (stop && stopCity(stop)) ?? main;
  const umra = city.id === UMRA_CITY;
  const region = umra ? (stop?.region ?? 0) : 0;
  const pos: LatLng = umra ? PLACE_GEO[region === MADINA ? 'mak-nabawi' : 'mak-haram'] : cityCenter(city);
  const tz = CITY_TZ[city.id];
  return {
    date,
    pos: [round4(pos[0]), round4(pos[1])],
    method: METHODS[CITY_METHOD[city.id] ?? 'mwl'],
    school: umra ? 0 : 1,
    tz: tz?.tz,
    utc: tz?.utc ?? 0,
  };
}

const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

const spotsOf = (trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, city: City) =>
  tripDays(trip.startDate, trip.endDate).map((d) => spotOf(trip, city, d));

/** Saqlangan vaqtlar shu safarga mosmi: joy, usul yoki sanalar o'zgarsa — yo'q */
export function prayerKey(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, city: City): string {
  const parts = spotsOf(trip, city).map((s) => `${s.pos.join(',')}/${s.method.id}/${s.school}`);
  // Ketma-ket bir xil joylar bitta yoziladi
  const runs: string[] = [];
  parts.forEach((p) => runs[runs.length - 1] !== p && runs.push(p));
  return `${city.id}|${trip.startDate}|${trip.endDate}|${runs.join(';')}`;
}

/** Safarning har kuni uchun namoz vaqtlari: saqlangani mos bo'lsa — o'sha, aks holda — hisoblangan */
export function tripPrayerTimes(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops' | 'prayers'>, city: City): TripPrayers {
  const key = prayerKey(trip, city);
  if (trip.prayers?.key === key) return trip.prayers;
  return calcTripPrayers(trip, city);
}

export function calcTripPrayers(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, city: City): TripPrayers {
  const days: Record<string, PrayerTimes> = {};
  for (const s of spotsOf(trip, city)) days[s.date] = computeDay(s);
  return { key: prayerKey(trip, city), source: 'calc', days };
}

type Fetcher = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/**
 * Internetdan yuklaydi (har joy va oy uchun bitta so'rov). Biror so'rov o'xshamasa — o'sha kunlar
 * telefonda hisoblanadi; umuman yuklanmasa — source: 'calc'.
 */
export async function loadTripPrayers(
  trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>,
  city: City,
  fetcher: Fetcher = fetch as unknown as Fetcher,
): Promise<TripPrayers> {
  const spots = spotsOf(trip, city);
  const groups = new Map<string, Spot[]>();
  for (const s of spots) {
    const g = `${s.pos.join(',')}|${s.method.id}|${s.school}|${s.date.slice(0, 7)}`;
    groups.set(g, [...(groups.get(g) ?? []), s]);
  }
  const days: Record<string, PrayerTimes> = {};
  let online = 0;
  await Promise.all(
    [...groups.values()].map(async (list) => {
      const got = await fetchMonth(list[0], fetcher).catch(() => null);
      for (const s of list) {
        const t = got?.[s.date];
        if (t) {
          days[s.date] = t;
          online++;
        } else days[s.date] = computeDay(s);
      }
    }),
  );
  return { key: prayerKey(trip, city), source: online === spots.length && online > 0 ? 'aladhan' : 'calc', days };
}

const ALADHAN = 'https://api.aladhan.com/v1/calendar';

async function fetchMonth(s: Spot, fetcher: Fetcher): Promise<Record<string, PrayerTimes>> {
  const [y, m] = s.date.split('-');
  const q = `latitude=${s.pos[0]}&longitude=${s.pos[1]}&method=${s.method.id}&school=${s.school}&latitudeAdjustmentMethod=3`;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
  try {
    const res = await fetcher(`${ALADHAN}/${y}/${Number(m)}?${q}`, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error('aladhan');
    return parseAladhan(await res.json());
  } finally {
    if (timer) clearTimeout(timer);
  }
}

type AladhanDay = { timings?: Record<string, string>; date?: { gregorian?: { date?: string } } };

/** Aladhan javobi: data[].timings.Fajr = "05:38 (+03)", date.gregorian.date = "05-01-2027" */
export function parseAladhan(body: unknown): Record<string, PrayerTimes> {
  const out: Record<string, PrayerTimes> = {};
  const data = (body as { data?: AladhanDay[] })?.data;
  if (!Array.isArray(data)) return out;
  const hm = (v?: string) => /^(\d{2}):(\d{2})/.exec(v ?? '')?.[0] ?? null;
  for (const d of data) {
    const g = /^(\d{2})-(\d{2})-(\d{4})$/.exec(d.date?.gregorian?.date ?? '');
    const t = d.timings;
    if (!g || !t) continue;
    const list = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((k) => hm(t[k]));
    if (list.every(Boolean)) out[`${g[3]}-${g[2]}-${g[1]}`] = list as PrayerTimes;
  }
  return out;
}

// ───────────── Telefonda hisoblash (praytimes.org algoritmi asosida) ─────────────

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
const asin = (x: number) => deg(Math.asin(x));
const acos = (x: number) => deg(Math.acos(x));
const atan2 = (y: number, x: number) => deg(Math.atan2(y, x));
const acot = (x: number) => deg(Math.atan(1 / x));
const fix = (a: number, b: number) => {
  const r = a - b * Math.floor(a / b);
  return r < 0 ? r + b : r;
};

function julian(y: number, m: number, d: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
  return { declination: asin(sin(e) * sin(L)), equation: q / 15 - RA };
}

/** Shahar vaqt mintaqasi shu sanada (yozgi vaqt bilan); Intl bo'lmasa — doimiy siljish */
export function utcOffset(tz: string | undefined, date: string, fallback: number): number {
  if (!tz) return fallback;
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(
      new Date(`${date}T12:00:00Z`),
    );
    const name = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
    if (name === 'GMT') return 0;
    const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
    if (!m) return fallback;
    return (m[1] === '-' ? -1 : 1) * (Number(m[2]) + Number(m[3] ?? 0) / 60);
  } catch {
    return fallback;
  }
}

/** Bir kunlik vaqtlar: hisoblash */
export function computeDay(s: Pick<Spot, 'date' | 'pos' | 'method' | 'school' | 'tz' | 'utc'>): PrayerTimes {
  const [y, m, d] = s.date.split('-').map(Number);
  const [lat, lng] = s.pos;
  const zone = utcOffset(s.tz, s.date, s.utc);
  const jDate = julian(y, m, d) - lng / (15 * 24);

  const midDay = (t: number) => fix(12 - sunPosition(jDate + t).equation, 24);
  const angleTime = (angle: number, t: number, ccw: boolean) => {
    const decl = sunPosition(jDate + t).declination;
    const noon = midDay(t);
    const T = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
    return noon + (ccw ? -T : T);
  };
  const asrTime = (factor: number, t: number) => {
    const decl = sunPosition(jDate + t).declination;
    return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t, false);
  };

  // Ikki marta yaqinlashtirish (boshlang'ich taxmin → aniqroq)
  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    const f = (h: number) => h / 24;
    t = {
      fajr: angleTime(s.method.fajr, f(t.fajr), true),
      sunrise: angleTime(0.833, f(t.sunrise), true),
      dhuhr: midDay(f(t.dhuhr)),
      asr: asrTime(s.school === 1 ? 2 : 1, f(t.asr)),
      sunset: angleTime(0.833, f(t.sunset), false),
      isha: typeof s.method.isha === 'number' ? angleTime(s.method.isha, f(t.isha), false) : t.isha,
    };
  }
  let isha = typeof s.method.isha === 'number' ? t.isha : t.sunset + s.method.isha.min / 60;
  let fajr = t.fajr;
  // Shimoliy shaharlar: burchakka asoslangan qoida (tunning burchak/60 qismi)
  const night = fix(t.sunrise - t.sunset, 24);
  const fajrMax = (s.method.fajr / 60) * night;
  if (Number.isNaN(fajr) || fix(t.sunrise - fajr, 24) > fajrMax) fajr = t.sunrise - fajrMax;
  if (typeof s.method.isha === 'number') {
    const ishaMax = (s.method.isha / 60) * night;
    if (Number.isNaN(isha) || fix(isha - t.sunset, 24) > ishaMax) isha = t.sunset + ishaMax;
  }

  const adjust = (h: number) => h + zone - lng / 15;
  // Peshin — zavoldan biroz keyin (1 daqiqa), Aladhan kabi
  const list = [fajr, t.sunrise, t.dhuhr + 1 / 60, t.asr, t.sunset, isha].map(adjust);
  return list.map(hhmm) as PrayerTimes;
}

const hhmm = (h: number) => {
  const total = Math.round(fix(h, 24) * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
