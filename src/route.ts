import { Platform } from 'react-native';
import { Activity } from './types';
import { tripDays } from './utils';
import { City, Place, TransitMode } from './destinations/types';
import { MAP_NAMES, TRANSIT } from './destinations/transit';
import { searchName } from './links';
import {
  BEFORE_DEPARTURE,
  BusySlot,
  dayWindow,
  firstPlannableDay,
  freeTimeOfSlots,
  PlanInput,
  placeById,
  placeCity,
  regionOf,
  toMinutes,
} from './planner';
import { tr, tk } from './i18n';

/** Kun yo'nalishidagi bitta to'xtash joyi */
export type Stop = {
  activity: Activity;
  place: Place | null;
  /** Xaritada qidirish uchun matn */
  query: string;
  /** Hudud (bazadagi joy bo'lsa) */
  area: string | null;
  /** Joy shahri (ko'p shaharli safarda har joy o'z shahrida) */
  city: City | null;
  /** Shaharlararo yo'l (rejadagi "move-N") */
  move: boolean;
};

/** Rejadagi shaharlararo yo'lmi ("move-0" — 1-o'tish) */
export const isMove = (placeId?: string) => !!placeId && /^move-\d+$/.test(placeId);

/** Vokzal yoki aeroportgacha (va undan) — shahar ichidagi yo'l, xaritada */
const TO_STATION: Leg = { mode: 'taksi', line: tk('Vokzal yoki aeroportgacha — xaritada ko‘ring'), min: 0, cost: 0, approx: true };

/** Ikki joy orasidagi yo'l */
export type Leg = {
  /** null — bazada ma'lumot yo'q (foydalanuvchi qo'shgan joy) */
  mode: TransitMode | null;
  line: string;
  min: number;
  cost: number;
  /** Aniq yo'l topilmadi — umumiy tavsiya */
  approx: boolean;
};

export type DayRoute = { stops: Stop[]; legs: Leg[]; totalMin: number; totalCost: number };

/** Joyni xaritada topish uchun matn: inglizcha/mahalliy nom + shahar */
export function placeQuery(city: City, p: Place): string {
  return `${p.map ?? MAP_NAMES[p.id] ?? p.name}, ${searchName(city)}`;
}

const WALK_SAME_AREA = { mode: 'piyoda' as const, line: tk('Piyoda — bir hudud ichida'), min: 12, cost: 0, approx: false };

/** Ikki hudud orasida qanday borish */
export function legBetween(city: City | null, a: string | null, b: string | null): Leg {
  if (!city || !a || !b) return { mode: null, line: tk("Yo'lni xaritada ko'ring"), min: 0, cost: 0, approx: true };
  const t = TRANSIT[city.id];
  if (a === '*' || b === '*') return WALK_SAME_AREA;
  if (a === b) {
    // "Atrof" — shahar tashqarisi: joylar bir-biridan uzoq, piyoda emas
    if (!/atrof/i.test(a)) return WALK_SAME_AREA;
    return t ? { ...t.fallback, approx: true } : { mode: 'taksi', line: tk('Taksi'), min: 20, cost: 10, approx: true };
  }
  if (!t) return { mode: 'taksi', line: tk('Taksi'), min: 20, cost: 10, approx: true };
  const link = t.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  if (link) return { mode: link.mode, line: link.line, min: link.min, cost: link.cost, approx: false };
  // Uzoq hududlar (masalan, Makka ↔ Madina) orasida umumiy taksi taklif qilmaymiz
  if (city.regions && regionOf(city, a) !== regionOf(city, b)) {
    return { mode: 'taksi', line: tk("Shaharlararo yo'l — xaritada tekshiring"), min: 0, cost: 0, approx: true };
  }
  return { ...t.fallback, approx: true };
}

/** Kun rejasidan yo'nalish: vaqt tartibida joylar va ular orasidagi yo'llar */
export function dayRoute(city: City | null, activities: Activity[]): DayRoute {
  let last: City | null = null;
  const stops: Stop[] = activities
    .filter((a) => a.placeId || a.place.trim() || a.title.trim())
    .sort((x, y) => (x.time || '99:99').localeCompare(y.time || '99:99'))
    .map((a) => {
      const move = isMove(a.placeId);
      const place = city && a.placeId && !move ? placeById(city, a.placeId) : null;
      // Boshqa shahar joyi (ko'p shaharli safar) — xaritada o'sha shahar bilan qidiriladi
      // O'zi qo'shgan joy — oldingi joy shahrida deb olinadi
      const pc = (a.placeId && placeCity(a.placeId)) || (move ? null : last) || city;
      if (!move) last = pc;
      const text = a.place.trim() && !place ? `${a.title}, ${a.place}` : a.title;
      const query = place && pc ? placeQuery(pc, place) : pc ? `${text}, ${searchName(pc)}` : text;
      return { activity: a, place, query, area: place ? place.area : null, city: pc, move };
    });

  const legs: Leg[] = [];
  for (let i = 1; i < stops.length; i++) {
    // Shaharlararo yo'lga (vokzal, aeroport) va undan keyin — shahar ichida, xaritada
    if (stops[i].move || stops[i - 1].move || stops[i].city?.id !== stops[i - 1].city?.id) {
      legs.push(TO_STATION);
      continue;
    }
    let prevArea = stops[i - 1].area;
    // "*" — istalgan hudud: undan oldingi aniq hududni olamiz
    for (let j = i - 1; prevArea === '*' && j > 0; j--) prevArea = stops[j - 1].area;
    legs.push(legBetween(stops[i].city, prevArea, stops[i].area));
  }
  return {
    stops,
    legs,
    totalMin: legs.reduce((s, l) => s + l.min, 0),
    totalCost: legs.reduce((s, l) => s + l.cost, 0),
  };
}

const enc = encodeURIComponent;

/** Ikki joy orasidagi yo'nalish: iPhone'da Apple Maps, boshqalarida Google Maps */
export function directionsUrl(from: string, to: string, mode: TransitMode | null): string {
  const walk = mode === 'piyoda';
  if (Platform.OS === 'ios') {
    return `https://maps.apple.com/?saddr=${enc(from)}&daddr=${enc(to)}&dirflg=${walk ? 'w' : 'r'}`;
  }
  const travel = walk ? 'walking' : mode === 'taksi' ? 'driving' : 'transit';
  return `https://www.google.com/maps/dir/?api=1&origin=${enc(from)}&destination=${enc(to)}&travelmode=${travel}`;
}

/** Butun kun marshruti (Google Maps oraliq nuqtalarni qo'llaydi) */
export function wholeDayUrl(queries: string[]): string | null {
  const q = queries.slice(0, 10);
  if (q.length < 2) return q.length ? placeUrl(q[0]) : null;
  const way = q.slice(1, -1);
  return (
    `https://www.google.com/maps/dir/?api=1&origin=${enc(q[0])}&destination=${enc(q[q.length - 1])}` +
    (way.length ? `&waypoints=${enc(way.join('|'))}` : '') +
    '&travelmode=walking'
  );
}

/** Butun safar yo'nalishi (shaharlar ketma-ketligi) Google Maps'da: transport turini xarita o'zi tanlaydi */
export function tripMapUrl(places: string[]): string | null {
  const q = places.slice(0, 10);
  if (q.length < 2) return null;
  const way = q.slice(1, -1);
  return (
    `https://www.google.com/maps/dir/?api=1&origin=${enc(q[0])}&destination=${enc(q[q.length - 1])}` +
    (way.length ? `&waypoints=${enc(way.join('|'))}` : '')
  );
}

/** Bitta joyni xaritada ko'rsatish */
export function placeUrl(query: string): string {
  if (Platform.OS === 'ios') return `https://maps.apple.com/?q=${enc(query)}`;
  return `https://www.google.com/maps/search/?api=1&query=${enc(query)}`;
}

/** Daqiqani "1 soat 20 daq" ko'rinishiga */
export function formatMin(min: number): string {
  if (min < 60) return tr('{min} daq', { min });
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? tr('{h} soat {m} daq', { h, m }) : tr('{h} soat', { h });
}

// ───────────── Butun sayohat yo'nalishi ─────────────

/** Yo'nalish ochilishi uchun: qaysi kunlar rejalangan, qaysilari hali bo'sh */
export type Readiness = { days: string[]; ready: string[]; missing: string[] };

/**
 * Har bir kun rejalanganmi (kamida bitta ish bor). O'tib ketgan kunlar va sayr uchun
 * vaqt qolmagan kunlar (masalan, kechasi yetib kelish) hisobga olinmaydi.
 */
export function routeReadiness(trip: PlanInput): Readiness {
  const from = firstPlannableDay(trip);
  const all = tripDays(trip.startDate, trip.endDate);
  const days = all.filter(
    (d) =>
      (!from || d >= from) &&
      (() => {
        const w = dayWindow(trip, d);
        return w.end - w.start >= 90;
      })(),
  );
  const has = new Set(trip.activities.map((a) => a.date));
  return { days, ready: days.filter((d) => has.has(d)), missing: days.filter((d) => !has.has(d)) };
}

/** Kun vaqt chizig'idagi reys: yetib kelish (1-kun) yoki ketish (oxirgi kun) */
export type Flight = { kind: 'arrival' | 'departure'; time: string; /** ketish kuni — aeroportga yo'lga chiqish */ leaveAt?: string };

const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function dayFlights(trip: Pick<PlanInput, 'startDate' | 'endDate' | 'arrival' | 'departure'>, date: string): Flight[] {
  const out: Flight[] = [];
  const arr = toMinutes(trip.arrival);
  const dep = toMinutes(trip.departure);
  if (date === trip.startDate && arr !== null) out.push({ kind: 'arrival', time: hhmm(arr) });
  if (date === trip.endDate && dep !== null)
    out.push({ kind: 'departure', time: hhmm(dep), leaveAt: hhmm(Math.max(0, dep - BEFORE_DEPARTURE)) });
  return out;
}

/** Kun rejasidagi bo'sh vaqt (joylar kam bo'lgan kunda) */
export function dayFreeTime(trip: PlanInput, route: DayRoute, date: string): { from: string; to: string } | null {
  const slots: BusySlot[] = route.stops
    .filter((s) => s.activity.time)
    .map((s) => ({
      time: s.activity.time,
      min: s.place ? (s.place.kind === 'ovqat' ? 75 : s.place.hours * 60 + 30) : 90,
      meal: s.place?.kind === 'ovqat' ? s.place.meal : undefined,
    }));
  return freeTimeOfSlots(slots, dayWindow(trip, date));
}

/** Kunda borilgan hududlar (tartib bilan, takrorsiz) */
export function dayAreas(route: DayRoute): string[] {
  const out: string[] = [];
  for (const s of route.stops) {
    if (s.place && s.place.kind !== 'ovqat' && s.area && s.area !== '*' && !out.includes(s.area)) out.push(s.area);
  }
  return out;
}
