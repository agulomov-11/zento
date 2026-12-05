/**
 * Zento aqlli rejalashtiruvchisi.
 *
 * - Foydalanuvchi faqat shahar nomini yozadi — bazadan mos shahar topiladi.
 * - Har bir kun uchun bitta hudud tanlanadi, shunda joylar bir-biriga yaqin bo'ladi.
 * - Kuniga nechta ish taklif qilinishi ("temp") foydalanuvchi oldingi kuni nechtasiga
 *   ulgurganiga qarab o'zgaradi. Ulgurilmagan joylar keyingi kunga o'tkaziladi.
 * - Tushlik va kechki ovqat byudjet uslubiga mos joylardan tanlanadi.
 */
import { CITIES } from './destinations/data';
import { BudgetStyle, City, MealType, Place } from './destinations/types';
import { Activity, Trip } from './types';
import { parseDate, todayISO, tripDays, uid } from './utils';

export const DEFAULT_PACE = 4;
export const MIN_PACE = 2;
export const MAX_PACE = 6;

export const STYLE_INFO: Record<BudgetStyle, { label: string; icon: string; hint: string }> = {
  1: { label: 'Tejamkor', icon: '🎒', hint: 'Bepul joylar va arzon mahalliy taomlar' },
  2: { label: "O'rtacha", icon: '🧳', hint: 'Asosiy pullik joylar va yaxshi restoranlar' },
  3: { label: 'Hashamatli', icon: '💎', hint: 'Eng yaxshi tajribalar va mashhur restoranlar' },
};

export const KIND_ICON: Record<string, string> = {
  tarix: '🏛️',
  din: '🕌',
  muzey: '🖼️',
  bozor: '🛍️',
  tabiat: '🌳',
  tajriba: '✨',
  manzara: '🌇',
  sayr: '🚶',
  ovqat: '🍽️',
};

export const placeIcon = (p: Place) => p.icon ?? KIND_ICON[p.kind] ?? '📍';

export const MEAL_LABEL: Record<MealType, string> = { tushlik: 'Tushlik', kechki: 'Kechki ovqat', shirinlik: 'Shirinlik' };

// ───────────── Shaharni topish ─────────────

const COUNTRY_WORDS = new Set([
  'turkiya',
  'turkey',
  'turkiye',
  'турция',
  'baa',
  'uae',
  'birlashgan arab amirliklari',
  'оаэ',
  'fransiya',
  'france',
  'франция',
  'italiya',
  'italy',
  'italia',
  'италия',
  'angliya',
  'england',
  'buyuk britaniya',
  'uk',
  'britaniya',
  'англия',
  'finlandiya',
  'finland',
  'suomi',
  'финляндия',
  'fillandiya',
  'finlyandiya',
]);

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ʻʼ'’`‘]/g, '')
    .replace(/[^0-9a-zа-яёçğıöşüâ\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Foydalanuvchi yozgan manzil bo'yicha bazadagi shaharni topadi */
export function matchCity(destination: string): City | null {
  const text = ` ${norm(destination)} `;
  if (text.trim() === '') return null;
  let best: { city: City; score: number } | null = null;
  for (const city of CITIES) {
    for (const alias of city.aliases) {
      const a = norm(alias);
      if (!a || !text.includes(` ${a} `)) continue;
      const score = (COUNTRY_WORDS.has(a) ? 1 : 2) * 100 + a.length;
      if (!best || score > best.score) best = { city, score };
    }
  }
  return best?.city ?? null;
}

export const cityById = (id: string) => CITIES.find((c) => c.id === id) ?? null;

export const placeById = (city: City, id: string) => city.places.find((p) => p.id === id) ?? null;

// ───────────── Temp (kuniga nechta ish) ─────────────

export type PaceInfo = { pace: number; note: string | null };

const isSight = (a: Activity) => !!a.placeId && a.kind !== 'ovqat';

/** Rejalashtirish uchun sayohatdan faqat shu maydonlar kerak (jomadon, xarajatlar va h.k. ta'sir qilmaydi) */
export type PlanInput = Pick<Trip, 'activities' | 'startDate' | 'endDate' | 'style'>;

/**
 * Oldingi kunlarda nechta ishga ulgurganiga qarab yangi tempni hisoblaydi.
 * Hammasiga ulgurgan bo'lsa — bittaga ko'proq; ulgurmagan bo'lsa — ulgurgancha.
 */
export function computePace(trip: PlanInput, date: string): PaceInfo {
  const today = todayISO();
  const ref = date < today ? date : today;
  const pastDays = tripDays(trip.startDate, trip.endDate)
    .filter((d) => d < ref)
    .reverse();
  for (const d of pastDays) {
    const acts = trip.activities.filter((a) => a.date === d && isSight(a));
    if (acts.length === 0) continue;
    const done = acts.filter((a) => a.done).length;
    const all = done === acts.length;
    const pace = all ? Math.min(MAX_PACE, acts.length + 1) : Math.max(MIN_PACE, done);
    const note = all
      ? `Oldingi kuni ${acts.length} ta ishning hammasiga ulgurdingiz 👏 Endi ${pace} ta taklif qilamiz.`
      : `Oldingi kuni ${acts.length} ta ishdan ${done} tasiga ulgurdingiz. Endi kuniga ${pace} ta ish taklif qilamiz — qolganlari keyingi kunlarga o'tdi.`;
    return { pace, note };
  }
  return { pace: DEFAULT_PACE, note: null };
}

// ───────────── Yordamchi funksiyalar ─────────────

/** Joy bir kunda nechta "o'rin" egallaydi (uzoq safarlar ko'proq) */
const slots = (p: Place) => (p.hours >= 5 ? 3 : p.hours >= 3.5 ? 2 : 1);

const PART_ORDER: Record<string, number> = { ertalab: 0, kunduz: 1, istalgan: 1, kechqurun: 2 };

const weekday = (date: string) => parseDate(date)?.getDay() ?? -1;

const isOpen = (p: Place, date: string) => !p.closed?.includes(weekday(date));

/** Hudud qaysi uzoq guruhga tegishli (guruhlar bo'lmasa — 0) */
export const regionOf = (city: City, area: string) => {
  if (!city.regions || area === '*') return 0;
  const i = city.regions.findIndex((r) => r.includes(area));
  return i < 0 ? 0 : i;
};

/** Ikki hudud bir kunda birlasha oladimi */
const sameRegion = (city: City, a: string | null, b: string) => !a || !city.regions || regionOf(city, a) === regionOf(city, b);

const areaDistance = (city: City, a: string, b: string) => {
  if (a === '*' || b === '*') return 0;
  if (!sameRegion(city, a, b)) return 99;
  const i = city.areas.indexOf(a);
  const j = city.areas.indexOf(b);
  return i < 0 || j < 0 ? 3 : Math.abs(i - j);
};

const fmtTime = (min: number) => {
  const m = Math.min(Math.round(min / 15) * 15, 23 * 60 + 45);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Sayohatning reja tuzish mumkin bo'lgan birinchi kuni (bugun yoki boshlanish kuni) */
export function firstPlannableDay(trip: PlanInput): string | null {
  const today = todayISO();
  if (today > trip.endDate) return null;
  return today < trip.startDate ? trip.startDate : today;
}

/** Allaqachon rejaga kiritilgan (yoki bajarilgan) joylar */
function plannedPlaceIds(trip: PlanInput): Set<string> {
  const today = todayISO();
  return new Set(trip.activities.filter((a) => a.placeId && (a.done || a.date >= today)).map((a) => a.placeId as string));
}

/** O'tgan kunlarda ulgurilmagan joylar — keyingi kunga o'tkaziladi */
export function missedActivities(trip: PlanInput): Activity[] {
  const today = todayISO();
  return trip.activities.filter((a) => isSight(a) && !a.done && a.date < today);
}

// ───────────── Kunlik reja ─────────────

export type PlanItem = {
  key: string;
  place: Place;
  time: string;
  meal?: MealType;
  /** Ulgurilmagan ish boshqa kundan o'tkazilsa — o'sha ishning id'si */
  carriedActivityId?: string;
};

export type DayPlan = {
  date: string;
  area: string | null;
  pace: PaceInfo;
  items: PlanItem[];
  /** Almashtirish uchun boshqa variantlar */
  alternatives: Place[];
  mealAlternatives: Place[];
  estCost: number;
};

type Used = { places: Set<string>; meals: Set<string>; /** oldingi kunning uzoq guruhi */ region?: number };

function chooseMeal(city: City, meal: MealType, style: BudgetStyle, area: string | null, used: Set<string>): Place | null {
  // Ball qancha kichik bo'lsa, shuncha yaxshi:
  // byudjetdan qimmat joy — katta jarima, arzonroq joy — kichik jarima,
  // uzoq hudud — har qadam uchun jarima, takror joy — o'rtacha jarima.
  const pool = city.places.filter((p) => p.kind === 'ovqat' && p.meal === meal && sameRegion(city, area, p.area));
  let best: Place | null = null;
  let bestScore = Infinity;
  for (const p of pool) {
    const tier = p.tier ?? 2;
    const tierScore = tier > style ? (tier - style) * 13 : (style - tier) * 4;
    const score = tierScore + (area ? areaDistance(city, area, p.area) * 3 : 0) + (used.has(p.id) ? 6 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

/**
 * Tanlangan joylar va ovqatlardan kun jadvalini tuzadi: ertalabkilar oldin, kechqurungilar
 * oxirida, tushlik ~12:00–13:00 da, kechki ovqat 19:00 dan keyin.
 */
export function scheduleDay(sights: PlanItem[], lunch: Place | null, dinner: Place | null): PlanItem[] {
  const ordered = [...sights].map((it) => ({ ...it })).sort((a, b) => PART_ORDER[a.place.time] - PART_ORDER[b.place.time]);
  const day: PlanItem[] = [];
  let t = 9 * 60;
  let lunchDone = false;
  const pushLunch = () => {
    if (lunch && !lunchDone) {
      day.push({ key: `m-${lunch.id}`, place: lunch, time: fmtTime(Math.max(t, 12 * 60)), meal: 'tushlik' });
      t = Math.max(t, 12 * 60) + 75;
    }
    lunchDone = true;
  };
  for (const it of ordered) {
    if (it.place.time === 'kechqurun') {
      pushLunch();
      t = Math.max(t, 17 * 60);
    } else if (!lunchDone && t >= 12 * 60 + 30) {
      pushLunch();
    }
    it.time = fmtTime(t);
    day.push(it);
    t += it.place.hours * 60 + 30;
  }
  pushLunch();
  if (dinner) day.push({ key: `m-${dinner.id}`, place: dinner, time: fmtTime(Math.max(t, 19 * 60)), meal: 'kechki' });
  return day;
}

/**
 * Tanlangan joylar yaqinidagi ovqatlanish joylari (byudjetga mos, takrorlanmaganlari oldin).
 * Bir kunda boshqa uzoq guruhdagi (masalan, Madina) joylar chiqmaydi.
 */
export function nearbyMeals(city: City, meal: MealType, areas: string[], style: BudgetStyle, avoid: Set<string> = new Set()): Place[] {
  const ref = areas.filter((a) => a !== '*');
  const dist = (p: Place) => (ref.length ? Math.min(...ref.map((a) => areaDistance(city, a, p.area))) : 0);
  return city.places
    .filter((p) => p.kind === 'ovqat' && p.meal === meal && (ref.length === 0 || dist(p) < 99))
    .map((p) => {
      const tier = p.tier ?? 2;
      const score = dist(p) * 3 + (tier > style ? (tier - style) * 13 : (style - tier) * 4) + (avoid.has(p.id) ? 6 : 0);
      return { p, score };
    })
    .sort((a, b) => a.score - b.score)
    .map((x) => x.p);
}

/** Bitta kun uchun taklif tuzadi */
export function suggestDay(trip: PlanInput, city: City, date: string, used?: Used, paceOverride?: PaceInfo): DayPlan {
  const style: BudgetStyle = trip.style ?? 2;
  const pace = paceOverride ?? computePace(trip, date);
  const usedPlaces = new Set([...plannedPlaceIds(trip), ...(used?.places ?? [])]);
  const usedMeals = new Set([
    ...(used?.meals ?? []),
    ...trip.activities.filter((a) => a.kind === 'ovqat' && a.placeId).map((a) => a.placeId as string),
  ]);
  /** Byudjetga qarab ustuvorlik: tejamkorga qimmat joylar pastroq, hashamatliga tajribalar yuqoriroq */
  const eff = (p: Place) => p.priority + (style === 1 && p.cost >= 30 ? 1.5 : 0) - (style === 3 && p.kind === 'tajriba' ? 0.5 : 0);

  // Shu kunda allaqachon rejalashtirilgan joylar
  const existing = trip.activities.filter((a) => a.date === date && isSight(a));
  let freeSlots = pace.pace - existing.length;

  const items: PlanItem[] = [];
  const chosen: Place[] = [];

  // 1) Ulgurilmaganlarni birinchi kunga o'tkazish
  if (date === firstPlannableDay(trip)) {
    for (const a of missedActivities(trip)) {
      const p = a.placeId ? placeById(city, a.placeId) : null;
      if (!p || freeSlots <= 0 || !isOpen(p, date) || usedPlaces.has(p.id)) continue;
      chosen.push(p);
      usedPlaces.add(p.id);
      items.push({ key: `c-${a.id}`, place: p, time: '', carriedActivityId: a.id });
      freeSlots -= slots(p);
    }
  }

  // 2) Yangi joylar: eng qimmatli hudud + qo'shni hududlar
  const candidates = city.places.filter(
    (p) =>
      p.kind !== 'ovqat' &&
      !usedPlaces.has(p.id) &&
      isOpen(p, date) &&
      // Tejamkor uslubda juda qimmat, majburiy bo'lmagan joylar taklif qilinmaydi
      !(style === 1 && p.cost >= 50 && p.priority > 1),
  );
  const maxHours = Math.min(11, 2.2 * pace.pace + 1);
  let hours = chosen.reduce((h, p) => h + p.hours, 0) + existing.length * 1.5;

  let area: string | null = chosen[0]?.area ?? null;
  if (!area && freeSlots > 0 && candidates.length) {
    const score = (a: string) =>
      candidates
        .filter((p) => p.area === a)
        .sort((x, y) => eff(x) - eff(y))
        .slice(0, Math.max(1, freeSlots))
        .reduce((sum, p) => sum + Math.max(0.5, 4 - eff(p)) ** 2, 0);
    // Uzoq guruhlar bo'lsa — joy qolguncha oldingi kundagi guruhda davom etamiz
    let pool = city.areas;
    if (city.regions) {
      const cur = used?.region ?? 0;
      const inCur = city.areas.filter((a) => regionOf(city, a) === cur && score(a) > 0);
      pool = inCur.length ? inCur : city.areas.filter((a) => score(a) > 0);
    }
    area = [...pool].sort((a, b) => score(b) - score(a) || city.areas.indexOf(a) - city.areas.indexOf(b))[0] ?? null;
  }
  if (used && area && city.regions) used.region = regionOf(city, area);

  if (area && freeSlots > 0) {
    const ordered = [...candidates].sort(
      (a, b) =>
        areaDistance(city, area as string, a.area) - areaDistance(city, area as string, b.area) || eff(a) - eff(b) || a.hours - b.hours,
    );
    // Avval tanlangan va qo'shni hududlar, joy qolsa — bir qadam uzoqroqlari ham
    for (const maxDist of [1, 2]) {
      for (const p of ordered) {
        if (freeSlots <= 0) break;
        if (usedPlaces.has(p.id) || areaDistance(city, area, p.area) > maxDist) continue;
        const cost = slots(p);
        if (cost > freeSlots && chosen.length > 0) continue;
        if (hours + p.hours > maxHours && chosen.length > 0) continue;
        chosen.push(p);
        usedPlaces.add(p.id);
        items.push({ key: `p-${p.id}`, place: p, time: '' });
        freeSlots -= cost;
        hours += p.hours;
      }
    }
  }

  // 3) Vaqt bo'yicha tartiblash va ovqatlarni joylash
  const lunch = items.length ? chooseMeal(city, 'tushlik', style, area, usedMeals) : null;
  const dinner = items.length ? chooseMeal(city, 'kechki', style, area, usedMeals) : null;
  const day = scheduleDay(items, lunch, dinner);
  for (const m of [lunch, dinner]) if (m) usedMeals.add(m.id);
  if (used) {
    chosen.forEach((p) => used.places.add(p.id));
    [lunch, dinner].forEach((m) => m && used.meals.add(m.id));
  }

  // 4) Almashtirish uchun variantlar
  const alternatives = candidates
    .filter((p) => !usedPlaces.has(p.id) && sameRegion(city, area, p.area))
    .sort((a, b) => (area ? areaDistance(city, area, a.area) - areaDistance(city, area, b.area) : 0) || eff(a) - eff(b))
    .slice(0, 6);
  const mealAlternatives = city.places
    .filter(
      (p) =>
        p.kind === 'ovqat' &&
        p.id !== lunch?.id &&
        p.id !== dinner?.id &&
        (p.tier ?? 2) <= Math.max(style, 1) &&
        sameRegion(city, area, p.area),
    )
    .sort((a, b) => Math.abs((a.tier ?? 2) - style) - Math.abs((b.tier ?? 2) - style))
    .slice(0, 6);

  return {
    date,
    area,
    pace,
    items: day,
    alternatives,
    mealAlternatives,
    estCost: day.reduce((sum, it) => sum + it.place.cost, 0),
  };
}

/** Butun sayohat uchun (bo'sh kunlarga) reja taklifi */
export function suggestTrip(trip: PlanInput, city: City): DayPlan[] {
  const first = firstPlannableDay(trip);
  if (!first) return [];
  const used: Used = { places: new Set(), meals: new Set() };
  const pace = computePace(trip, first);
  return tripDays(trip.startDate, trip.endDate)
    .filter((d) => d >= first && !trip.activities.some((a) => a.date === d && isSight(a)))
    .map((d) => suggestDay(trip, city, d, used, pace))
    .filter((p) => p.items.length > 0);
}

/**
 * Bitta kun uchun taklif, lekin butun sayohat kontekstida: oldingi (hali rejasiz)
 * kunlarga taklif qilinadigan joylar va restoranlar bu kunga takrorlanmaydi.
 */
export function suggestDayInTrip(trip: PlanInput, city: City, date: string): DayPlan {
  const first = firstPlannableDay(trip);
  if (!first || date <= first) return suggestDay(trip, city, date);
  const used: Used = { places: new Set(), meals: new Set() };
  const pace = computePace(trip, first);
  for (const d of tripDays(trip.startDate, trip.endDate)) {
    if (d < first || d >= date) continue;
    if (trip.activities.some((a) => a.date === d && isSight(a))) {
      // O'z rejasi bor kunning restoranlari ham takrorlanmasin
      trip.activities.filter((a) => a.date === d && a.kind === 'ovqat' && a.placeId).forEach((a) => used.meals.add(a.placeId as string));
      continue;
    }
    suggestDay(trip, city, d, used, pace);
  }
  return suggestDay(trip, city, date, used);
}

/** Kun hududi uchun o'qishli yozuv: "Eski shahar atrofida", "Shahar tashqarisida" */
export function areaLabel(area: string): string {
  if (area === 'Atrof') return 'Shahar tashqarisida';
  if (/atrofi$/i.test(area)) return area.replace(/atrofi$/i, 'atrofida');
  return `${area} atrofida`;
}

/** Taklif qilingan elementni rejadagi ishga aylantiradi */
export function toActivity(item: PlanItem, date: string): Activity {
  const p = item.place;
  return {
    id: uid(),
    date,
    time: item.time,
    title: item.meal ? `${MEAL_LABEL[item.meal]}: ${p.name}` : p.name,
    place: p.area === '*' ? '' : p.area,
    note: p.tip,
    done: false,
    placeId: p.id,
    kind: p.kind,
    cost: p.cost,
  };
}

/** Tanlangan takliflarni sayohatga qo'shadi (o'tkazilganlarini ko'chiradi) */
export function applyPlan(trip: Trip, date: string, items: PlanItem[]): Trip {
  const moved = new Map(items.filter((i) => i.carriedActivityId).map((i) => [i.carriedActivityId as string, i]));
  const activities = trip.activities.map((a) =>
    moved.has(a.id) ? { ...a, date, time: (moved.get(a.id) as PlanItem).time, done: false } : a,
  );
  const added = items.filter((i) => !i.carriedActivityId).map((i) => toActivity(i, date));
  return { ...trip, activities: [...activities, ...added] };
}

export const formatUsd = (n: number) => (n === 0 ? 'Bepul' : `~$${Math.round(n)}`);
