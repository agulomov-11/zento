/**
 * Zento aqlli rejalashtiruvchisi.
 *
 * - Foydalanuvchi faqat shahar nomini yozadi — bazadan mos shahar topiladi.
 * - Har bir kun uchun bitta hudud tanlanadi, shunda joylar bir-biriga yaqin bo'ladi.
 * - Kuniga nechta ish taklif qilinishi ("temp") foydalanuvchi oldingi kuni nechtasiga
 *   ulgurganiga qarab o'zgaradi. Ulgurilmagan joylar keyingi kunga o'tkaziladi.
 * - Tushlik va kechki ovqat byudjet uslubiga mos joylardan tanlanadi.
 */
import { RITES } from './destinations/rites';
import { CITIES } from './destinations/data';
import { BudgetStyle, City, MealType, Place } from './destinations/types';
import { Activity, Trip } from './types';
import { parseDate, todayISO, tripDays, uid } from './utils';
import { tr, tk } from './i18n';

export const DEFAULT_PACE = 4;
export const MIN_PACE = 2;
export const MAX_PACE = 6;

export const STYLE_INFO: Record<BudgetStyle, { label: string; icon: string; hint: string }> = {
  1: { label: tk('Tejamkor'), icon: '🎒', hint: tk('Bepul joylar va arzon mahalliy taomlar') },
  2: { label: tk("O'rtacha"), icon: '🧳', hint: tk('Asosiy pullik joylar va yaxshi restoranlar') },
  3: { label: tk('Hashamatli'), icon: '💎', hint: tk('Eng yaxshi tajribalar va mashhur restoranlar') },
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

export const MEAL_LABEL: Record<MealType, string> = { tushlik: tk('Tushlik'), kechki: tk('Kechki ovqat'), shirinlik: tk('Shirinlik') };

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

let allPlaces: Map<string, { place: Place; city: City }> | null = null;
const placeIndex = () => (allPlaces ??= new Map(CITIES.flatMap((c) => c.places.map((p) => [p.id, { place: p, city: c }] as const))));
/** Joy id bo'yicha: avval shu shahardan, so'ng Umra amallari va boshqa shaharlardan (ko'p shaharli safar) */
export const placeById = (city: City, id: string): Place | null =>
  city.places.find((p) => p.id === id) ?? RITES[id] ?? placeIndex().get(id)?.place ?? null;
/** Joy qaysi shaharda (bazadagi joy bo'lsa) */
export const placeCity = (id: string): City | null => placeIndex().get(id)?.city ?? null;

// ───────────── Temp (kuniga nechta ish) ─────────────

export type PaceInfo = { pace: number; note: string | null };

const isSight = (a: Activity) => !!a.placeId && a.kind !== 'ovqat';

/** Rejalashtirish uchun sayohatdan faqat shu maydonlar kerak (jomadon, xarajatlar va h.k. ta'sir qilmaydi) */
export type PlanInput = Pick<Trip, 'activities' | 'startDate' | 'endDate' | 'style' | 'arrival' | 'departure'>;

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
      ? tr('Oldingi kuni {length} ta ishning hammasiga ulgurdingiz 👏 Endi {pace} ta taklif qilamiz.', { length: acts.length, pace })
      : tr(
          "Oldingi kuni {length} ta ishdan {done} tasiga ulgurdingiz. Endi kuniga {pace} ta ish taklif qilamiz — qolganlari keyingi kunlarga o'tdi.",
          { length: acts.length, done, pace },
        );
    return { pace, note };
  }
  return { pace: DEFAULT_PACE, note: null };
}

// ───────────── Yordamchi funksiyalar ─────────────

/** Joy bir kunda nechta "o'rin" egallaydi (uzoq safarlar ko'proq) */
const slots = (p: Place) => (p.hours >= 5 ? 3 : p.hours >= 3.5 ? 2 : 1);

export const PART_ORDER: Record<string, number> = { ertalab: 0, kunduz: 1, istalgan: 1, kechqurun: 2 };

const weekday = (date: string) => parseDate(date)?.getDay() ?? -1;

export const isOpen = (p: Place, date: string) => !p.closed?.includes(weekday(date));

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

/** "HH:MM" → daqiqa (noto'g'ri bo'lsa null) */
export const toMinutes = (t?: string): number | null => {
  const m = t ? /^(\d{1,2}):(\d{2})$/.exec(t.trim()) : null;
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** Kun ichidagi namoz: qaysi (RITES id), qachon boshlanadi va qancha vaqt oladi (daqiqa) */
export type PrayerSlot = { id: string; at: number; dur: number };

/** Kun boshi va oxiri (daqiqa) */
export type DayWindow = {
  start: number;
  end: number;
  /** Shu kuni rejaga kiradigan namozlar (sozlamada yoqilgan bo'lsa) */
  prayers?: PrayerSlot[];
};

export const DAY_START = 9 * 60;
export const DAY_END = 22 * 60;
/** Aeroportdan shaharga, mehmonxonaga joylashish */
export const AFTER_ARRIVAL = 90;
/** Reysdan oldin aeroportga yetib borish */
export const BEFORE_DEPARTURE = 180;

/**
 * Shu kuni sayr uchun qancha vaqt bor: birinchi kuni yetib kelgandan keyin,
 * oxirgi kuni reysdan oldin aeroportga borguncha.
 */
export function dayWindow(trip: Pick<PlanInput, 'startDate' | 'endDate' | 'arrival' | 'departure'>, date: string): DayWindow {
  let start = DAY_START;
  let end = DAY_END;
  const arr = toMinutes(trip.arrival);
  const dep = toMinutes(trip.departure);
  if (date === trip.startDate && arr !== null) start = Math.max(start, arr + AFTER_ARRIVAL);
  if (date === trip.endDate && dep !== null) end = Math.min(end, dep - BEFORE_DEPARTURE);
  return { start, end: Math.max(start, end) };
}

export const fmtTime = (min: number) => {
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
export function plannedPlaceIds(trip: PlanInput): Set<string> {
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
  /** Namoz (sayr joyi emas) */
  prayer?: true;
};

export type DayPlan = {
  date: string;
  area: string | null;
  pace: PaceInfo;
  /** Sayr uchun vaqt oralig'i (yetib kelish / ketish kunida qisqaroq) */
  window: DayWindow;
  items: PlanItem[];
  /** Joylar kam bo'lgan kundagi bo'sh vaqt */
  free: { from: string; to: string } | null;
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
 * `win` berilsa (yetib kelish / ketish kuni), kun shu oraliqda boshlanib tugaydi:
 * oraliqqa sig'maydigan ovqat qo'yilmaydi.
 */
export function scheduleDay(sights: PlanItem[], lunch: Place | null, dinner: Place | null, win?: DayWindow): PlanItem[] {
  const start = win?.start ?? DAY_START;
  const end = win?.end ?? DAY_END;
  const ordered = [...sights].map((it) => ({ ...it })).sort((a, b) => PART_ORDER[a.place.time] - PART_ORDER[b.place.time]);
  const day: PlanItem[] = [];
  let t = start;
  // Tushlik 14:30 gacha boshlanib, kun tugashidan oldin yakunlansa
  let lunchDone = !lunch;
  const pushLunch = () => {
    if (!lunchDone && lunch) {
      const at = Math.max(t, 12 * 60);
      if (at <= 14 * 60 + 30 && at + 60 <= end) {
        day.push({ key: `m-${lunch.id}`, place: lunch, time: fmtTime(at), meal: 'tushlik' });
        t = at + 75;
      }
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
    // Ketish kunida reysga ulgurish uchun: kun oxiridan oshib ketadigan joy qo'yilmaydi
    if (win && t + it.place.hours * 60 > end + 15) continue;
    it.time = fmtTime(t);
    day.push(it);
    t += it.place.hours * 60 + 30;
  }
  pushLunch();
  const dinnerAt = Math.max(t, 19 * 60);
  if (dinner && dinnerAt + 60 <= end) day.push({ key: `m-${dinner.id}`, place: dinner, time: fmtTime(dinnerAt), meal: 'kechki' });
  return day;
}

/** Kun jadvalidagi bitta band vaqt: boshlanishi, davomiyligi (daqiqa), ovqatmi */
export type BusySlot = { time: string; min: number; meal?: MealType };

/**
 * Kun jadvalidagi eng katta bo'sh oraliq (2 soatdan uzun bo'lsa): joylar kam bo'lgan kunlarda
 * "bo'sh vaqt" — dam olish, bozor yoki yoqqan joyga qayta borish uchun.
 */
export function freeTimeOf(items: PlanItem[], win?: DayWindow): { from: string; to: string } | null {
  return freeTimeOfSlots(
    items.filter((i) => !i.prayer).map((i) => ({ time: i.time, min: i.meal ? 75 : i.place.hours * 60 + 30, meal: i.meal })),
    win,
  );
}

/** freeTimeOf'ning umumiy ko'rinishi: har qanday band vaqtlar ro'yxati uchun */
export function freeTimeOfSlots(slots: BusySlot[], win?: DayWindow): { from: string; to: string } | null {
  const sights = slots.filter((i) => !i.meal);
  if (!sights.length) return null;
  const end = win?.end ?? DAY_END;
  const busy = slots
    .map((i) => {
      const s = toMinutes(i.time) ?? 0;
      return { s, e: s + i.min };
    })
    .sort((a, b) => a.s - b.s);
  let best: { from: number; to: number } | null = null;
  let cur = busy[0].e;
  const start = win?.start ?? DAY_START;
  const consider = (from: number, to: number) => {
    if (to - from >= 120 && (!best || to - from > best.to - best.from)) best = { from, to };
  };
  // Kun boshida (masalan, faqat kechki joylar bo'lsa)
  if (!busy.some((b) => b.s <= start + 30)) {
    const firstSight = Math.min(...sights.map((i) => toMinutes(i.time) ?? 0));
    consider(start, Math.min(firstSight, busy[0].s));
  }
  for (const b of busy.slice(1)) {
    consider(cur, b.s);
    cur = Math.max(cur, b.e);
  }
  // Kechki ovqatdan keyin emas — oxirgi ishdan kun oxirigacha (21:00 gacha hisoblaymiz)
  if (!slots.some((i) => i.meal === 'kechki')) consider(cur, Math.min(end, 21 * 60));
  const b = best as { from: number; to: number } | null;
  return b ? { from: fmtTime(b.from), to: fmtTime(b.to) } : null;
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

/** Joy shu uslubdagi sayohatga mos keladimi (tejamkorda juda qimmat, majburiy bo'lmaganlar chiqmaydi) */
export const fitsStyle = (p: Place, style: BudgetStyle) => !(style === 1 && p.cost >= 50 && p.priority > 1);

export type SuggestOptions = {
  /** Sayohat bo'yicha oldingi kunlarga taklif qilingan joylar (takrorlanmasin) */
  used?: Used;
  pace?: PaceInfo;
  /**
   * Shu kunga nechta "o'rin" ajratilgan: joylar sayohatning hamma kunlariga teng bo'linishi uchun.
   * Berilmasa — temp bo'yicha.
   */
  target?: number;
};

/** Bitta kun uchun taklif tuzadi */
export function suggestDay(trip: PlanInput, city: City, date: string, opts: SuggestOptions = {}): DayPlan {
  const { used } = opts;
  const style: BudgetStyle = trip.style ?? 2;
  const pace = opts.pace ?? computePace(trip, date);
  const win = dayWindow(trip, date);
  const usedPlaces = new Set([...plannedPlaceIds(trip), ...(used?.places ?? [])]);
  const usedMeals = new Set([
    ...(used?.meals ?? []),
    ...trip.activities.filter((a) => a.kind === 'ovqat' && a.placeId).map((a) => a.placeId as string),
  ]);
  /** Byudjetga qarab ustuvorlik: tejamkorga qimmat joylar pastroq, hashamatliga tajribalar yuqoriroq */
  const eff = (p: Place) => p.priority + (style === 1 && p.cost >= 30 ? 1.5 : 0) - (style === 3 && p.kind === 'tajriba' ? 0.5 : 0);

  // Shu kunda allaqachon rejalashtirilgan joylar
  const existing = trip.activities.filter((a) => a.date === date && isSight(a));
  // Sayr uchun vaqt (ovqatlarsiz), soat
  const windowHours = (win.end - win.start) / 60 - (win.end - win.start >= 6 * 60 ? 1.5 : 0);
  let freeSlots = windowHours < 1.5 ? 0 : Math.min(pace.pace, opts.target ?? pace.pace) - existing.length;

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
      fitsStyle(p, style) &&
      // Kech yetib kelinadigan kunga ertalabki, erta ketiladigan kunga kechki joylar qo'yilmaydi
      !(p.time === 'ertalab' && win.start >= 12 * 60) &&
      !(p.time === 'kechqurun' && win.end <= 18 * 60),
  );
  const maxHours = Math.min(11, 2.2 * pace.pace + 1, windowHours);
  let hours = chosen.reduce((h, p) => h + p.hours, 0) + existing.length * 1.5;

  // To'liq kunga uzoq (12+ soatlik) safarlar ham sig'adi — ular butun kunni egallaydi
  const fullDay = win.start <= DAY_START && win.end >= DAY_END;
  const fits = (p: Place) => p.hours <= maxHours || (fullDay && chosen.length === 0);

  let area: string | null = chosen[0]?.area ?? null;
  // Hududlar ustuvorlik tartibida; tanlangan hududdan hech narsa sig'masa — keyingisi
  let areaQueue: string[] = [];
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
    areaQueue = [...pool].filter((a) => score(a) > 0).sort((a, b) => score(b) - score(a) || city.areas.indexOf(a) - city.areas.indexOf(b));
    area = areaQueue[0] ?? null;
  }

  const fill = (center: string) => {
    const ordered = [...candidates].sort(
      (a, b) => areaDistance(city, center, a.area) - areaDistance(city, center, b.area) || eff(a) - eff(b) || a.hours - b.hours,
    );
    // Avval tanlangan va qo'shni hududlar, joy qolsa — bir qadam uzoqroqlari ham
    for (const maxDist of [1, 2]) {
      for (const p of ordered) {
        if (freeSlots <= 0) break;
        if (usedPlaces.has(p.id) || areaDistance(city, center, p.area) > maxDist || !fits(p)) continue;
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
  };
  if (area && freeSlots > 0) {
    fill(area);
    for (const next of areaQueue.slice(1)) {
      if (chosen.length) break;
      area = next;
      fill(area);
    }
    if (!chosen.length) area = areaQueue[0] ?? area;
  }
  if (used && area && city.regions) used.region = regionOf(city, area);

  // 3) Vaqt bo'yicha tartiblash va ovqatlarni joylash
  const lunch = items.length ? chooseMeal(city, 'tushlik', style, area, usedMeals) : null;
  const dinner = items.length ? chooseMeal(city, 'kechki', style, area, usedMeals) : null;
  const day = scheduleDay(items, lunch, dinner, win);
  const placedMeals = day.filter((i) => i.meal).map((i) => i.place.id);
  placedMeals.forEach((id) => usedMeals.add(id));
  if (used) {
    chosen.forEach((p) => used.places.add(p.id));
    placedMeals.forEach((id) => used.meals.add(id));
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
    window: win,
    items: day,
    free: freeTimeOf(day, win),
    alternatives,
    mealAlternatives,
    estCost: day.reduce((sum, it) => sum + it.place.cost, 0),
  };
}

/** Kunda o'z rejasi (joylar) bormi */
export const hasOwnPlan = (trip: PlanInput, d: string) => trip.activities.some((a) => a.date === d && isSight(a));

/**
 * Sayohat bo'yicha takliflar: rejasiz kunlar ketma-ket rejalanadi, joylar takrorlanmaydi va
 * hamma kunlarga teng bo'linadi (avval birinchi kunlar to'lib, oxirgilari bo'sh qolmasin).
 * Yetib kelish va ketish kunlariga vaqtiga qarab kamroq joy tushadi.
 * `include` — o'z rejasi bo'lsa ham shu kunga taklif tuzilsin (qo'shimcha joy qo'shish uchun).
 */
function planAhead(trip: PlanInput, city: City, include?: string): DayPlan[] {
  const first = firstPlannableDay(trip);
  if (!first) return [];
  const style: BudgetStyle = trip.style ?? 2;
  const used: Used = { places: new Set(), meals: new Set() };
  const pace = computePace(trip, first);
  const days = tripDays(trip.startDate, trip.endDate).filter((d) => d >= first);
  const isOpenDay = (d: string) => d === include || !hasOwnPlan(trip, d);

  // Kun qanchalik to'liq: oddiy kun — 1, yetib kelish / ketish kuni — qolgan vaqtiga qarab
  const weight = (d: string) => {
    const w = dayWindow(trip, d);
    return Math.max(0, Math.min(1, (w.end - w.start - 90) / (DAY_END - DAY_START - 90)));
  };
  // Taqsimlanadigan joylar ("o'rin"larda): hali rejaga kirmaganlar (ulgurilmaganlar ham shu yerda)
  const planned = plannedPlaceIds(trip);
  let left = city.places.filter((p) => p.kind !== 'ovqat' && !planned.has(p.id) && fitsStyle(p, style)).reduce((n, p) => n + slots(p), 0);
  let weightLeft = days.filter(isOpenDay).reduce((n, d) => n + weight(d), 0);

  const plans: DayPlan[] = [];
  for (const d of days) {
    if (!isOpenDay(d)) {
      // O'z rejasi bor kunning restoranlari takrorlanmasin
      trip.activities.filter((a) => a.date === d && a.kind === 'ovqat' && a.placeId).forEach((a) => used.meals.add(a.placeId as string));
      continue;
    }
    const w = weight(d);
    let target = weightLeft > 0 ? Math.round((left * w) / weightLeft) : 0;
    if (w > 0 && left > 0) target = Math.max(1, target);
    const plan = suggestDay(trip, city, d, { used, pace, target });
    left -= plan.items.filter((i) => !i.meal).reduce((n, i) => n + slots(i.place), 0);
    weightLeft -= w;
    plans.push(plan);
  }
  return plans;
}

/** Butun sayohat uchun (bo'sh kunlarga) reja taklifi */
export function suggestTrip(trip: PlanInput, city: City): DayPlan[] {
  return planAhead(trip, city).filter((p) => p.items.length > 0);
}

/**
 * Bitta kun uchun taklif, lekin butun sayohat kontekstida: boshqa (hali rejasiz)
 * kunlarga taklif qilinadigan joylar va restoranlar bu kunga takrorlanmaydi, joylar kunlarga teng bo'linadi.
 */
export function suggestDayInTrip(trip: PlanInput, city: City, date: string): DayPlan {
  const first = firstPlannableDay(trip);
  if (!first || date < first) return suggestDay(trip, city, date);
  return planAhead(trip, city, date).find((p) => p.date === date) ?? suggestDay(trip, city, date);
}

/** Kun hududi uchun o'qishli yozuv: "Eski shahar atrofida", "Shahar tashqarisida" */
export function areaLabel(area: string): string {
  if (area === 'Atrof') return tr('Shahar tashqarisida');
  // "Shahar markazi atrofi" kabi hududlar lug'atda — "atrofida" ko'rinishi alohida
  if (/atrofi$/i.test(area)) return tr(area.replace(/atrofi$/i, 'atrofida'));
  return tr('{area} atrofida', { area: tr(area) });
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

export const formatUsd = (n: number) => (n === 0 ? tr('Bepul') : `~$${Math.round(n)}`);
