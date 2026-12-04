import { Platform } from 'react-native';
import { Activity } from './types';
import { City, Place, TransitMode } from './destinations/types';
import { MAP_NAMES, TRANSIT } from './destinations/transit';
import { searchName } from './links';
import { placeById, regionOf } from './planner';

/** Kun yo'nalishidagi bitta to'xtash joyi */
export type Stop = {
  activity: Activity;
  place: Place | null;
  /** Xaritada qidirish uchun matn */
  query: string;
  /** Hudud (bazadagi joy bo'lsa) */
  area: string | null;
};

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

const WALK_SAME_AREA = { mode: 'piyoda' as const, line: 'Piyoda — bir hudud ichida', min: 12, cost: 0, approx: false };

/** Ikki hudud orasida qanday borish */
export function legBetween(city: City | null, a: string | null, b: string | null): Leg {
  if (!city || !a || !b) return { mode: null, line: "Yo'lni xaritada ko'ring", min: 0, cost: 0, approx: true };
  const t = TRANSIT[city.id];
  if (a === '*' || b === '*') return WALK_SAME_AREA;
  if (a === b) {
    // "Atrof" — shahar tashqarisi: joylar bir-biridan uzoq, piyoda emas
    if (!/atrof/i.test(a)) return WALK_SAME_AREA;
    return t ? { ...t.fallback, approx: true } : { mode: 'taksi', line: 'Taksi', min: 20, cost: 10, approx: true };
  }
  if (!t) return { mode: 'taksi', line: 'Taksi', min: 20, cost: 10, approx: true };
  const link = t.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  if (link) return { mode: link.mode, line: link.line, min: link.min, cost: link.cost, approx: false };
  // Uzoq hududlar (masalan, Makka ↔ Madina) orasida umumiy taksi taklif qilmaymiz
  if (city.regions && regionOf(city, a) !== regionOf(city, b)) {
    return { mode: 'taksi', line: 'Shaharlararo yo\'l — xaritada tekshiring', min: 0, cost: 0, approx: true };
  }
  return { ...t.fallback, approx: true };
}

/** Kun rejasidan yo'nalish: vaqt tartibida joylar va ular orasidagi yo'llar */
export function dayRoute(city: City | null, activities: Activity[]): DayRoute {
  const stops: Stop[] = activities
    .filter((a) => a.placeId || a.place.trim() || a.title.trim())
    .sort((x, y) => (x.time || '99:99').localeCompare(y.time || '99:99'))
    .map((a) => {
      const place = city && a.placeId ? placeById(city, a.placeId) : null;
      const text = a.place.trim() && !place ? `${a.title}, ${a.place}` : a.title;
      const query = place && city ? placeQuery(city, place) : city ? `${text}, ${searchName(city)}` : text;
      return { activity: a, place, query, area: place ? place.area : null };
    });

  const legs: Leg[] = [];
  for (let i = 1; i < stops.length; i++) {
    let prevArea = stops[i - 1].area;
    // "*" — istalgan hudud: undan oldingi aniq hududni olamiz
    for (let j = i - 1; prevArea === '*' && j > 0; j--) prevArea = stops[j - 1].area;
    legs.push(legBetween(city, prevArea, stops[i].area));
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

/** Bitta joyni xaritada ko'rsatish */
export function placeUrl(query: string): string {
  if (Platform.OS === 'ios') return `https://maps.apple.com/?q=${enc(query)}`;
  return `https://www.google.com/maps/search/?api=1&query=${enc(query)}`;
}

/** Daqiqani "1 soat 20 daq" ko'rinishiga */
export function formatMin(min: number): string {
  if (min < 60) return `${min} daq`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} soat ${m} daq` : `${h} soat`;
}
