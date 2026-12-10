/**
 * Tanlovdan reja: foydalanuvchi avval qayerlarga borishini tanlaydi, keyin Zento ularni kunlarga
 * mantiqiy bo'ladi.
 *
 * Tartib:
 *  1. Aviachipta — sanalar va reys vaqtlari (birinchi va oxirgi kun qancha qisqa ekanini belgilaydi).
 *  2. Mehmonxona — har kuni yo'l shu yerdan boshlanadi. Tanlanmasa, tanlangan joylarga eng yaqin hudud tavsiya qilinadi.
 *  3. Joylar — tanlanganlari kunlarga quyidagicha bo'linadi:
 *     - Shahar tashqarisidagi joylar (uzoq safarlar) alohida to'liq kunlarga, yaqin turganlari bitta kunga.
 *       Shu kuni shahar ichidagi joy qo'shilmaydi: shahardan chiqib, qaytib, yana chiqish bo'lmaydi.
 *     - Shahar ichidagi joylar bir-biriga yaqinligiga qarab guruhlanadi: bir kun — bitta "to'da".
 *     - Birinchi kun: aeroport → mehmonxona → mehmonxona yaqinidagi joylar.
 *     - Oxirgi kun: mehmonxona yaqinida, reysdan oldin aeroportga ulgurgan holda.
 *  4. Kun ichida yo'l mehmonxonadan boshlanib eng yaqin joyga qarab yuradi (ertalabgi joylar oldin,
 *     kechki joylar oxirida). Tushlik va kechki ovqat — o'sha paytda turgan joyga eng yaqin restoran.
 */
import { cityAirport, PLACE_GEO } from './destinations/geo';
import { PRAYER_IDS, RITES } from './destinations/rites';
import { BudgetStyle, City, MealType, Place } from './destinations/types';
import {
  computePace,
  DAY_END,
  DAY_START,
  DayPlan,
  DayWindow,
  firstPlannableDay,
  fitsStyle,
  fmtTime,
  freeTimeOf,
  hasOwnPlan,
  isOpen,
  PART_ORDER,
  PlanInput,
  PlanItem,
  plannedPlaceIds,
  PrayerSlot,
  regionOf,
  toMinutes,
} from './planner';
import { tr } from './i18n';
import { PrayerTimes } from './types';
import { tripDays } from './utils';

export type LatLng = [number, number];

/** Ikki nuqta orasidagi masofa, km */
export function km(a: LatLng, b: LatLng): number {
  const r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r;
  const dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Yo'l vaqti, daqiqa: 1 km gacha — piyoda, shahar ichida — transport/taksi, uzoqqa — mashina */
export function travelMin(a: LatLng, b: LatLng): number {
  const d = km(a, b);
  if (d < 0.05) return 0;
  if (d <= 1.2) return Math.round(d * 14);
  if (d <= 20) return Math.round(10 + d * 2.6);
  return Math.round(15 + d * 1.25);
}

const mean = (pts: LatLng[]): LatLng => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

type Geo = { center: LatLng; areas: Map<string, LatLng> };
const geoCache = new Map<string, Geo>();

/** Shahar markazi va hududlar markazi (koordinatasi ma'lum joylar o'rtachasi) */
function cityGeo(city: City): Geo {
  const hit = geoCache.get(city.id);
  if (hit) return hit;
  const byArea = new Map<string, LatLng[]>();
  for (const p of city.places) {
    const g = PLACE_GEO[p.id];
    if (!g) continue;
    byArea.set(p.area, [...(byArea.get(p.area) ?? []), g]);
  }
  const inner = city.places.filter((p) => PLACE_GEO[p.id] && !isFar(city, p)).map((p) => PLACE_GEO[p.id]);
  const all = [...byArea.values()].flat();
  const center = inner.length ? mean(inner) : all.length ? mean(all) : (cityAirport(city) ?? [0, 0]);
  const areas = new Map<string, LatLng>();
  byArea.forEach((pts, a) => areas.set(a, mean(pts)));
  const geo = { center, areas };
  geoCache.set(city.id, geo);
  return geo;
}

/** Shahar tashqarisidagi (yoki kun bo'yi davom etadigan) joy */
export const isFar = (city: City, p: Place) => {
  if (p.hours >= 5 || (!!city.regions && regionOf(city, p.area) !== 0)) return true;
  if (p.area !== 'Atrof') return false;
  // "Atrof" bo'lsa ham shaharga yaqin (Kamp Nou, Bibi-Heybat kabi) — shahar kuni joyi
  const own = PLACE_GEO[p.id];
  return !own || km(own, cityCenter(city)) > NEAR_CENTER_KM;
};

/** Shahar markazidan shuncha km gacha "Atrof" joyi ham shahar ichi hisoblanadi */
const NEAR_CENTER_KM = 9;

/** Shahar markazi: shahar ichidagi (Atrof bo'lmagan) joylar o'rtasi */
export function cityCenter(city: City): LatLng {
  const hit = centerCache.get(city.id);
  if (hit) return hit;
  const pts = city.places.filter((p) => p.area !== 'Atrof' && PLACE_GEO[p.id]).map((p) => PLACE_GEO[p.id]);
  const c = pts.length ? mean(pts) : (cityAirport(city) ?? [0, 0]);
  centerCache.set(city.id, c);
  return c;
}
const centerCache = new Map<string, LatLng>();

/** Joyning nuqtasi: o'z koordinatasi, bo'lmasa — hududi markazi, u ham bo'lmasa — shahar markazi */
export function posOf(city: City, p: Place): LatLng {
  const own = PLACE_GEO[p.id];
  if (own) return own;
  const geo = cityGeo(city);
  if (p.area !== 'Atrof' && p.area !== '*') {
    const a = geo.areas.get(p.area);
    if (a) return a;
  }
  return geo.center;
}

/** Shaharning "yaqin" o'lchovi, km: shahar ichidagi joylarning markazdan o'rtacha uzoqligiga qarab */
export function cityRadius(city: City): number {
  const c = cityGeo(city).center;
  const d = city.places
    .filter((p) => p.kind !== 'ovqat' && PLACE_GEO[p.id] && !isFar(city, p))
    .map((p) => km(c, PLACE_GEO[p.id]))
    .sort((a, b) => a - b);
  const median = d.length ? d[Math.floor(d.length / 2)] : 3;
  return Math.min(7, Math.max(2.5, median * 0.8));
}

/** Hudud markazi (mehmonxona hududi uchun) */
export const areaPos = (city: City, area: string): LatLng => cityGeo(city).areas.get(area) ?? cityGeo(city).center;

/** Mehmonxona uchun tanlasa bo'ladigan hududlar (shahar ichidagi, joylari bor) */
export function hotelAreas(city: City): string[] {
  return city.areas.filter((a) => a !== 'Atrof' && (!city.regions || regionOf(city, a) === 0) && cityGeo(city).areas.has(a));
}

/** Tanlangan joylarga eng qulay mehmonxona hududi (shahar ichidagi joylarga jami yo'l eng qisqa) */
export function recommendHotelArea(city: City, selected: Place[]): string {
  const areas = hotelAreas(city);
  if (!areas.length) return city.areas[0];
  const inner = selected.filter((p) => !isFar(city, p));
  const pts = (inner.length ? inner : city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1 && !isFar(city, p))).map((p) =>
    posOf(city, p),
  );
  if (!pts.length) return areas[0];
  const cost = (a: string) => pts.reduce((s, q) => s + km(areaPos(city, a), q), 0);
  return [...areas].sort((a, b) => cost(a) - cost(b) || city.areas.indexOf(a) - city.areas.indexOf(b))[0];
}

/** Kun turi: rejani tushuntirish uchun */
export type DayKind = 'arrival' | 'city' | 'far' | 'departure' | 'rest' | 'transfer' | 'umra';

/** Bosqichli safarda bitta bosqichning mehmonxonasi (masalan, Madina va Makka) */
/** Bosqich mehmonxonasi; city — bosqich shahri (ko'p shaharli safarda) */
export type Stay = { region: number; area: string; start: string; end: string; city?: string };

export type ItineraryDay = DayPlan & {
  kind: DayKind;
  /** Kun haqida qisqa izohlar: "Aeroportdan mehmonxonaga ~40 daqiqa" va h.k. */
  notes: string[];
  /** Kunning yo'l nuqtalari tartibida (xarita uchun): mehmonxona → joylar → mehmonxona */
  travelMin: number;
};

export type Itinerary = {
  hotelArea: string;
  /** Mehmonxona hududi foydalanuvchi tanlaganimi yoki Zento tavsiyasimi */
  hotelRecommended: boolean;
  days: ItineraryDay[];
  /** Vaqt yetmagani (yoki o'sha kunlari yopiqligi) uchun rejaga sig'magan joylar */
  leftover: Place[];
  /** Bosqichli safar (Umra) bo'lsa — har bosqichning mehmonxonasi */
  stays?: Stay[];
};

/** Bir kunda ovqat va namozlarsiz sayr uchun qancha daqiqa bor */
export function sightMinutes(win: DayWindow): number {
  let m = win.end - win.start;
  if (win.start <= 13 * 60 && win.end >= 14 * 60) m -= 75; // tushlik
  if (win.end >= 20 * 60) m -= Math.min(90, win.end - 19 * 60); // kechki ovqat
  for (const q of win.prayers ?? []) if (q.at >= win.start && q.at < win.end) m -= q.dur;
  return Math.max(0, m);
}

/** Namozga ketadigan vaqt (masjidga borib, tahorat bilan), daqiqa */
const PRAYER_MIN = 30;
/** Juma: xutbadan oldin borib, jamoat bilan — Peshin vaqtidan 20 daqiqa oldin, ~1 soat */
const JUMA_EARLY = 20;
const JUMA_MIN = 60;

/**
 * Kunning namoz vaqtlari → rejaga kiradigan namozlar (Quyosh — namoz emas).
 * Juma kuni Peshin o'rniga Juma. Yarim tundan keyingi Xufton (shimolda, yozda) — rejaga kirmaydi.
 */
export function prayerSlots(times: PrayerTimes, date: string): PrayerSlot[] {
  const friday = new Date(`${date}T12:00:00Z`).getUTCDay() === 5;
  const fajr = toMinutes(times[0]) ?? 0;
  const out: PrayerSlot[] = [];
  PRAYER_IDS.forEach((id, i) => {
    const at = toMinutes(times[i]);
    if (!id || at === null || (i > 0 && at < fajr)) return;
    if (friday && id === 'namoz-peshin') out.push({ id: 'namoz-juma', at: at - JUMA_EARLY, dur: JUMA_MIN });
    else out.push({ id, at, dur: PRAYER_MIN });
  });
  return out;
}

/** Namoz vaqti — daqiqasigacha aniq (sayr joylari kabi 15 daqiqaga yaxlitlanmaydi) */
const clock = (min: number) => {
  const m = Math.max(0, Math.min(Math.round(min), 23 * 60 + 59));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Joyning kundagi "narxi": o'zi + o'rtacha yo'l */
export const demand = (p: Place) => p.hours * 60 + 25;

const BEFORE_FLIGHT = 120; // aeroportda bo'lish kerak (reysdan oldin)
const AFTER_LANDING = 45; // pasport, yuk
const CHECK_IN = 30; // mehmonxonaga joylashish

/** Kelish yoki ketish nuqtasi: aeroport o'rniga vokzal (masalan, Haramayn poyezdi) */
export type Gate = { pos: LatLng; station: true };

export type ItineraryInput = {
  trip: PlanInput & { hotelArea?: string };
  city: City;
  /** Foydalanuvchi tanlagan joylar (id) */
  selected: string[];
  /** Birinchi kuni qayerga yetib kelinadi (berilmasa — aeroport) */
  arrive?: Gate;
  /** Oxirgi kuni qayerdan ketiladi (berilmasa — aeroport) */
  leave?: Gate;
  /** Ayrim kunlarda sayr oralig'ini qisqartirish (daqiqa): masalan, Umra kechasi yoki Vido' tavofi uchun */
  clip?: Record<string, { start?: number; end?: number }>;
  /** Namoz vaqtlari (sana → vaqtlar): berilsa, kun rejasi ular atrofida tuziladi */
  prayers?: Record<string, PrayerTimes>;
};

/** Poyezdga: vokzalda 45 daqiqa oldin; poyezddan tushgach — 15 daqiqa */
const BEFORE_TRAIN = 45;
const AFTER_TRAIN = 15;

/** Tanlangan joylardan butun sayohat rejasini tuzadi (faqat o'z rejasi yo'q kunlarga) */
export function buildItinerary({ trip, city, selected, arrive, leave, clip, prayers }: ItineraryInput): Itinerary {
  const style: BudgetStyle = trip.style ?? 2;
  const planned = plannedPlaceIds(trip);
  const chosen = selected
    .map((id) => city.places.find((p) => p.id === id))
    .filter((p): p is Place => !!p && p.kind !== 'ovqat' && !planned.has(p.id));
  const hotelRecommended = !trip.hotelArea || !hotelAreas(city).includes(trip.hotelArea);
  const hotelArea = hotelRecommended ? recommendHotelArea(city, chosen) : (trip.hotelArea as string);
  const hotel = areaPos(city, hotelArea);
  const airport = cityAirport(city) ?? hotel;
  const airportMin = travelMin(arrive?.pos ?? airport, hotel);
  const leaveMin = travelMin(leave?.pos ?? airport, hotel);
  const afterLanding = arrive ? AFTER_TRAIN : AFTER_LANDING;
  const beforeLeaving = leave ? BEFORE_TRAIN : BEFORE_FLIGHT;

  const first = firstPlannableDay(trip);
  const days = first ? tripDays(trip.startDate, trip.endDate).filter((d) => d >= first && !hasOwnPlan(trip, d)) : [];
  if (!days.length) return { hotelArea, hotelRecommended, days: [], leftover: chosen };

  // Har kunning vaqt oralig'i: birinchi kuni aeroport → mehmonxona, oxirgi kuni mehmonxona → aeroport
  const windowOf = (d: string): DayWindow => {
    // Shaharda (mehmonxonada) bo'linadigan vaqt: kelib joylashgandan — ketish uchun chiqqungacha
    let from = 0;
    let to = 24 * 60;
    const arr = toMinutes(trip.arrival);
    const dep = toMinutes(trip.departure);
    // Kelish vaqti noma'lum bo'lsa — birinchi kuni kunduzdan (tongda hali yo'lda bo'lishi mumkin)
    if (d === trip.startDate) from = arr !== null ? arr + afterLanding + airportMin + CHECK_IN : DAY_START;
    if (d === trip.endDate && dep !== null) to = dep - beforeLeaving - leaveMin;
    if (clip?.[d]?.start !== undefined) from = Math.max(from, clip[d].start as number);
    if (clip?.[d]?.end !== undefined) to = Math.min(to, clip[d].end as number);
    // Sayr — kunduzi (09:00–22:00)
    const start = Math.max(DAY_START, from);
    const end = Math.max(start, Math.min(DAY_END, to));
    const times = prayers?.[d];
    if (!times) return { start, end };
    // Namozlar — shaharda bo'lingan butun vaqt ichida (Bomdod ham, 22:00 dan keyingi Xufton ham)
    return { start, end, prayers: prayerSlots(times, d).filter((q) => q.at >= from && q.at + q.dur <= to) };
  };
  const slots = days.map((date) => {
    const win = windowOf(date);
    const kind = (date === trip.startDate ? 'arrival' : date === trip.endDate ? 'departure' : 'city') as DayKind;
    return { date, win, kind, cap: sightMinutes(win), places: [] as Place[], far: false };
  });
  const fullDay = (s: (typeof slots)[number]) => s.win.start <= 10 * 60 && s.win.end >= 19 * 60;

  // Uslubga mos kelmaydiganlar va hamma kunlari yopiqlari — chetga
  const leftover: Place[] = [];
  let pool = chosen.filter((p) => {
    const ok = fitsStyle(p, style) && days.some((d) => isOpen(p, d));
    if (!ok) leftover.push(p);
    return ok;
  });

  // 1) Shahar tashqarisi: bir tomonda turgan uzoq joylar (40 km gacha) bitta kunga, har bir guruh — alohida to'liq kun
  const farPlaces = pool.filter((p) => isFar(city, p)).sort((a, b) => a.priority - b.priority || b.hours - a.hours);
  pool = pool.filter((p) => !isFar(city, p));
  type Group = { places: Place[]; minutes: number };
  const groups: Group[] = [];
  const fullCap = sightMinutes({ start: DAY_START, end: DAY_END });
  for (const p of farPlaces) {
    const pos = posOf(city, p);
    const g = groups.find(
      (x) =>
        x.places.every((q) => PLACE_GEO[q.id] && PLACE_GEO[p.id] && km(posOf(city, q), pos) <= 40) && x.minutes + demand(p) + 40 <= fullCap,
    );
    if (g) {
      g.places.push(p);
      g.minutes += demand(p) + 40;
    } else groups.push({ places: [p], minutes: demand(p) + 2 * travelMin(hotel, pos) });
  }
  // Nechta kunni shahar tashqarisiga ajratamiz: eng muhim joylar ko'proq sig'adigan variant
  const middle = slots.filter((s) => s.kind === 'city' && fullDay(s));
  const value = (p: Place) => 4 - p.priority;
  const byPriority = [...pool].sort((x, y) => x.priority - y.priority);
  const keepCity = (cap: number) => {
    const kept: Place[] = [];
    let used = 0;
    for (const p of byPriority) {
      if (used + demand(p) > cap) continue;
      kept.push(p);
      used += demand(p);
    }
    return kept;
  };
  const allCityCap = slots.reduce((n, s) => n + s.cap, 0);
  let farCount = 0;
  let best = -1;
  for (let k = 0; k <= Math.min(groups.length, middle.length); k++) {
    const cap = allCityCap - middle.slice(0, k).reduce((n, s) => n + s.cap, 0);
    const v =
      groups.slice(0, k).reduce((n, g) => n + g.places.reduce((m, p) => m + value(p), 0), 0) +
      keepCity(cap).reduce((n, p) => n + value(p), 0);
    if (v > best) {
      best = v;
      farCount = k;
    }
  }
  groups.slice(farCount).forEach((g) => leftover.push(...g.places));
  for (let i = 0; i < farCount; i++) {
    // Uzoq kunlarni o'rtadagi to'liq kunlarga teng oraliq bilan tarqatamiz
    const idx = Math.min(middle.length - 1, Math.floor(((i + 1) * middle.length) / (farCount + 1)));
    let s = middle[idx];
    if (s.far) s = middle.find((m) => !m.far) as (typeof middle)[number];
    s.far = true;
    s.kind = 'far';
    s.places = groups[i].places.filter((p) => isOpen(p, s.date));
    groups[i].places.filter((p) => !isOpen(p, s.date)).forEach((p) => leftover.push(p));
  }
  // Shahar tashqarisiga boriladigan kunda vaqt qolsa — yo'l ustidagi shahar joylari ham o'sha kunga
  // (masalan, Pergega ketayotib Düden sharsharasi): alohida kunda shaharni kesib o'tmaslik uchun
  for (const s of slots.filter((x) => x.far && x.places.length)) {
    const target = mean(s.places.map((q) => posOf(city, q)));
    const direct = km(hotel, target);
    const maxDetour = Math.max(3, Math.min(8, direct * 0.5));
    const detour = (p: Place) => km(hotel, posOf(city, p)) + km(posOf(city, p), target) - direct;
    let used = s.places.reduce((n, q) => n + demand(q), 0) + 2 * travelMin(hotel, target);
    // Mehmonxona yonidagilar — kelish/ketish kunlari uchun qoladi
    const radius0 = cityRadius(city);
    const onTheWay = (q: Place) => isOpen(q, s.date) && km(hotel, posOf(city, q)) > radius0 && detour(q) <= maxDetour;
    for (const p of pool.filter(onTheWay).sort((a, b) => a.priority - b.priority || detour(a) - detour(b))) {
      if (used + demand(p) > s.cap) continue;
      s.places.push(p);
      used += demand(p);
      pool = pool.filter((q) => q !== p);
    }
  }

  // 2) Shahar ichi: vaqt yetmasa — kamroq muhimlari chiqadi
  const citySlots = slots.filter((s) => !s.far);
  const capTotal = citySlots.reduce((n, s) => n + s.cap, 0);
  const kept = new Set(keepCity(capTotal));
  pool.filter((p) => !kept.has(p)).forEach((p) => leftover.push(p));
  pool = pool.filter((p) => kept.has(p));
  const fill = capTotal > 0 ? Math.min(1, pool.reduce((n, p) => n + demand(p), 0) / capTotal) : 0;
  // "Yaqin" o'lchovi shahar kattaligiga qarab: ixcham shaharda ~1,5 km, keng shaharda (Dubay) ~7 km
  const radius = cityRadius(city);
  /** Joy shu kunga qanchalik "yo'lda": kunning eng yaqin joyigacha; kelish/ketish kunida mehmonxonagacha ham */
  const gap = (s: (typeof slots)[number], here: LatLng) =>
    Math.min(
      s.kind === 'arrival' || s.kind === 'departure' || (s.kind === 'city' && !s.places.length) ? km(hotel, here) : Infinity,
      ...s.places.map((q) => km(posOf(city, q), here)),
    );

  // Birinchi kun — mehmonxonaga eng yaqinlari; o'rtadagi kunlar — uzoqdagi to'dalardan boshlab; oxirgi kun — mehmonxona atrofidagi qolganlari
  const take = (s: (typeof slots)[number], seed: LatLng, maxR = radius) => {
    const target = s.cap * Math.min(1, fill * 1.15 + 0.05);
    let used = s.places.reduce((n, q) => n + demand(q), 0);
    let center = s.places.length ? mean(s.places.map((q) => posOf(city, q))) : seed;
    while (pool.length) {
      const open = pool.filter((p) => isOpen(p, s.date) && used + demand(p) <= (s.places.length ? target : s.cap));
      if (!open.length) break;
      open.sort((a, b) => km(center, posOf(city, a)) - km(center, posOf(city, b)) || a.priority - b.priority);
      const p = open[0];
      // Boshqa to'dadagi joy — bu kunga emas
      if (km(center, posOf(city, p)) > (s.places.length ? maxR : maxR * 1.5)) break;
      s.places.push(p);
      used += demand(p);
      pool = pool.filter((q) => q !== p);
      center = mean(s.places.map((q) => posOf(city, q)));
    }
  };
  const arrival = citySlots.find((s) => s.kind === 'arrival');
  const departure = citySlots.find((s) => s.kind === 'departure');
  // Kelgan va ketadigan kun — faqat mehmonxona yonida (yo'l va vaqt kam)
  if (arrival) take(arrival, hotel, radius * 0.7);
  for (const s of citySlots.filter((x) => x.kind === 'city')) {
    const open = pool.filter((p) => isOpen(p, s.date));
    if (!open.length) continue;
    const seed = open.reduce((far, p) => (km(hotel, posOf(city, p)) > km(hotel, posOf(city, far)) ? p : far), open[0]);
    take(s, posOf(city, seed));
  }
  if (departure) take(departure, hotel, radius * 0.7);
  // To'dalarga sig'maganlar — bo'sh vaqti bor, eng yaqin joyi bor kunga. Kelish/ketish va shahar tashqarisi
  // kunlariga faqat o'sha kunning joylari yonida bo'lsa (aks holda shaharni kesib o'tib qaytish bo'ladi)
  for (const p of [...pool].sort((x, y) => x.priority - y.priority)) {
    const here = posOf(city, p);
    const load = (s: (typeof slots)[number]) => s.places.reduce((n, q) => n + demand(q), 0);
    // Yaqinlik + bandlik: teng yaqin bo'lsa, bo'shroq kunga (masalan, ketish kuni bo'sh qolmasin)
    const score = (s: (typeof slots)[number]) => gap(s, here) + (radius * load(s)) / Math.max(1, s.cap);
    const fit = slots
      .filter((s) => isOpen(p, s.date) && load(s) + demand(p) <= s.cap)
      .filter((s) => s.kind === 'city' || gap(s, here) <= radius * (s.far ? 1 : 1.3))
      .sort((a, b) => score(a) - score(b));
    if (fit.length) fit[0].places.push(p);
    else leftover.push(p);
    pool = pool.filter((q) => q !== p);
  }

  // 3) Kunga sig'may qolgan joy (kech qolsa yoki reysga ulgurmasa) — sig'adigan boshqa kunga, eng yaqin to'daliga
  const fits = (s: (typeof slots)[number]) => !routeDay(city, s.places, s.win, hotel, style, new Set()).dropped.length;
  for (const s of slots) {
    for (const p of routeDay(city, s.places, s.win, hotel, style, new Set()).dropped) {
      s.places = s.places.filter((q) => q !== p);
      const here = posOf(city, p);
      // Faqat o'sha kunning joylari (yoki mehmonxona) yonida bo'lsa qo'shiladi — aks holda zigzag bo'ladi
      const target = slots
        .filter((o) => o !== s && isOpen(p, o.date) && gap(o, here) <= radius)
        .sort((a, b) => gap(a, here) - gap(b, here))
        .find((o) => {
          o.places.push(p);
          if (fits(o)) return true;
          o.places.pop();
          return false;
        });
      if (!target) leftover.push(p);
    }
  }

  // 4) Har kunning yo'nalishi va vaqtlari
  const usedMeals = new Set<string>();
  const pace = computePace(trip, days[0]);
  const out: ItineraryDay[] = slots.map((s) => {
    const r = routeDay(city, s.places, s.win, hotel, style, usedMeals);
    r.dropped.forEach((p) => leftover.push(p));
    const sights = r.items.filter((i) => !i.meal && !i.prayer).map((i) => i.place);
    const notes: string[] = [];
    if (s.kind === 'arrival') {
      notes.push(
        arrive
          ? tr('Vokzaldan mehmonxonaga ~{min} daqiqa.', { min: airportMin })
          : tr('Aeroportdan mehmonxonaga ~{min} daqiqa, joylashib olgach — mehmonxona yaqinidagi joylar.', { min: airportMin }),
      );
    }
    if (s.kind === 'far' && sights.length) {
      const farStop = sights.find((p) => isFar(city, p));
      const oneWay = farStop ? travelMin(hotel, posOf(city, farStop)) : r.firstLeg;
      notes.push(tr("Shahar tashqarisi — kun bo'yi. Taksi yoki ekskursiya bilan, bir tomonga ~{min} daqiqa.", { min: oneWay }));
      if (r.mealsSkipped) notes.push(tr("Tushlik — o'sha yerdagi mahalliy kafeda."));
    }
    if (s.kind === 'departure') {
      notes.push(
        leave
          ? tr('Poyezddan oldin: mehmonxonadan vokzalga ~{min} daqiqa, vokzalda 45 daqiqa oldin bo‘ling.', { min: leaveMin })
          : tr('Reysdan oldin: mehmonxonadan aeroportga ~{min} daqiqa, aeroportda 2 soat oldin bo‘ling.', { min: leaveMin }),
      );
    }
    if (!sights.length && (s.kind === 'city' || s.kind === 'far'))
      notes.push(tr("Bo'sh kun: dam olish, xarid yoki yoqqan joyga qayta borish."));
    const areas = [...new Set(sights.map((p) => p.area))];
    return {
      date: s.date,
      area: areas[0] ?? hotelArea,
      pace,
      window: s.win,
      items: r.items,
      free: freeTimeOf(r.items, s.win),
      alternatives: nearbyUnselected(city, sights.length ? sights : [], selected, hotel),
      mealAlternatives: [],
      estCost: r.items.reduce((n, i) => n + i.place.cost, 0),
      kind: !sights.length && (s.kind === 'city' || s.kind === 'far') ? 'rest' : s.kind,
      notes,
      travelMin: r.travel,
    };
  });
  return { hotelArea, hotelRecommended, days: out, leftover: dedupe(leftover) };
}

/** Joyga eng kechi qachon kelish mumkin (muzey, saroylar odatda 18:00 gacha) */
const LATEST_START: Record<string, number> = { ertalab: 16 * 60, kunduz: 17 * 60 + 30, istalgan: 20 * 60, kechqurun: 23 * 60 };

/** Boshlanish vaqti 15 daqiqaga yuqoriga yaxlitlanadi (oyna boshidan oldin chiqib qolmasin) */
const up15 = (min: number) => Math.ceil(min / 15) * 15;

const dedupe = (list: Place[]) => [...new Map(list.map((p) => [p.id, p])).values()];

/** Tanlanmagan, lekin shu kunning joylari yaqinidagi boshqa joylar (almashtirish uchun) */
function nearbyUnselected(city: City, sights: Place[], selected: string[], hotel: LatLng): Place[] {
  const c = sights.length ? mean(sights.map((p) => posOf(city, p))) : hotel;
  const far = sights.some((p) => isFar(city, p));
  return city.places
    .filter((p) => p.kind !== 'ovqat' && !selected.includes(p.id) && isFar(city, p) === far)
    .sort((a, b) => km(c, posOf(city, a)) - km(c, posOf(city, b)))
    .slice(0, 4);
}

/**
 * Byudjetga mos, shu nuqtaga eng yaqin restoran (juda uzoq bo'lsa — yo'q).
 * Keyingi joy berilsa — yo'ldan chetga chiqish hisoblanadi: ovqatdan keyin orqaga qaytilmaydi.
 */
function nearestMeal(
  city: City,
  meal: MealType,
  at: LatLng,
  style: BudgetStyle,
  used: Set<string>,
  maxKm: number,
  next?: LatLng,
  fresh = false,
): Place | null {
  let best: Place | null = null;
  let bestScore = Infinity;
  for (const p of city.places) {
    if (p.kind !== 'ovqat' || p.meal !== meal || (fresh && used.has(p.id))) continue;
    const pos = posOf(city, p);
    const d = km(at, pos);
    if (d > maxKm) continue;
    const detour = next ? d + km(pos, next) - km(at, next) : d;
    const tier = p.tier ?? 2;
    const score = detour * 2 + (tier > style ? (tier - style) * 8 : (style - tier) * 2.5) + (used.has(p.id) ? 20 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

/**
 * Joylarga borish tartibi: mehmonxonadan chiqib qaytguncha jami yo'l eng qisqa bo'lsin.
 * Ertalabgi joylar oldin, kechkilar oxirida bo'lishi — "jarima" sifatida hisobga olinadi
 * (shu sababli yo'l bir tomonga yuradi, u yoqqa-bu yoqqa emas). 7 tagacha joy — barcha tartiblar, ko'pi — eng yaqin keyingisi.
 */
export function orderStops(city: City, places: Place[], hotel: LatLng): Place[] {
  const pos = places.map((p) => posOf(city, p));
  const part = places.map((p) => PART_ORDER[p.time] ?? 1);
  const cost = (order: number[]) => {
    let c = km(hotel, pos[order[0]]);
    for (let i = 1; i < order.length; i++) c += km(pos[order[i - 1]], pos[order[i]]);
    c += 0.5 * km(pos[order[order.length - 1]], hotel);
    for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) if (part[order[i]] > part[order[j]]) c += 25;
    return c;
  };
  const idx = places.map((_, i) => i);
  if (places.length <= 1) return places;
  if (places.length <= 7) {
    let best = idx;
    let bestCost = Infinity;
    const permute = (rest: number[], acc: number[]) => {
      if (!rest.length) {
        const c = cost(acc);
        if (c < bestCost) {
          bestCost = c;
          best = acc;
        }
        return;
      }
      rest.forEach((x, i) => permute([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, x]));
    };
    permute(idx, []);
    return best.map((i) => places[i]);
  }
  // Ko'p joy: kun qismi bo'yicha, har birida eng yaqin keyingisi
  const out: number[] = [];
  let at = hotel;
  for (const pt of [0, 1, 2]) {
    const group = idx.filter((i) => part[i] === pt);
    while (group.length) {
      const here = at;
      group.sort((a, b) => km(here, pos[a]) - km(here, pos[b]));
      const i = group.shift() as number;
      out.push(i);
      at = pos[i];
    }
  }
  return out.map((i) => places[i]);
}

/**
 * Kun yo'nalishi: mehmonxonadan chiqib, eng yaqin joyga, keyin undan eng yaqiniga...
 * Ertalabgi joylar oldin, kechki joylar oxirida. Tushlik ~12:00–14:30 da, kechki ovqat 19:00 dan —
 * o'sha paytda turgan joyga eng yaqin restoranda.
 */
export function routeDay(city: City, places: Place[], win: DayWindow, hotel: LatLng, style: BudgetStyle, usedMeals: Set<string>): Route {
  if (!places.length) return routeOrder(city, [], win, hotel, style, usedMeals);
  const base = orderStops(city, places, hotel);
  let best = routeOrder(city, base, win, hotel, style, new Set(usedMeals));
  // Biror joy kech qolib tushib qolsa — uni oldinroqqa qo'yib ko'ramiz (masalan, plyajdan oldin sharshara)
  for (const d of best.dropped) {
    const rest = base.filter((p) => p !== d);
    for (let i = 0; i < rest.length; i++) {
      const r = routeOrder(city, [...rest.slice(0, i), d, ...rest.slice(i)], win, hotel, style, new Set(usedMeals));
      if (r.dropped.length < best.dropped.length || (r.dropped.length === best.dropped.length && r.travel < best.travel)) best = r;
    }
  }
  best.items.filter((i) => i.meal).forEach((i) => usedMeals.add(i.place.id));
  return best;
}

type Route = { items: PlanItem[]; dropped: Place[]; travel: number; firstLeg: number; mealsSkipped: boolean };

function routeOrder(city: City, ordered: Place[], win: DayWindow, hotel: LatLng, style: BudgetStyle, usedMeals: Set<string>): Route {
  const items: PlanItem[] = [];
  const dropped: Place[] = [];
  const far = ordered.some((p) => isFar(city, p));
  // Ovqatlanish shu kunning joylaridan uzoqlashmasin: shahar ichida 3 km, tashqarida 12 km
  const mealKm = far ? 12 : 3;
  let t = win.start;
  let at = hotel;
  let travel = 0;
  let firstLeg = 0;
  let lunchDone = false;
  let mealsSkipped = false;
  const hasSights = () => items.some((i) => !i.meal && !i.prayer);

  // Namozlar: borguncha vaqti kirsa — yo'lga chiqishdan oldin (turgan joy yaqinida); joyda yoki ovqatda
  // turganda kirsa — o'sha yerda o'qiladi va u shuncha uzayadi
  const prays = [...(win.prayers ?? [])].sort((a, b) => a.at - b.at);
  const pray = (q: PrayerSlot, when: number) => {
    prays.splice(prays.indexOf(q), 1);
    items.push({ key: `n-${q.id}`, place: RITES[q.id], time: clock(when), prayer: true });
  };
  // Kun boshlanguncha (Bomdod) — vaqtida
  while (prays.length && prays[0].at < t) {
    const q = prays[0];
    pray(q, q.at);
    t = Math.max(t, q.at + q.dur);
  }
  /**
   * start'gacha vaqti kiradigan namozlar o'qiladi; keyin borish uchun go daqiqa — yangi boshlanish.
   * Juma — masjidda: len davomida (joy yoki ovqat paytida) kirsa ham avval Juma, keyin u.
   */
  const prayBefore = (start: number, go: number, len: number): number => {
    const due = (q: PrayerSlot) => q.at < (q.id === 'namoz-juma' ? start + len : start);
    while (prays.length && due(prays[0])) {
      const q = prays[0];
      const when = Math.max(q.at, t);
      pray(q, when);
      t = when + q.dur;
      start = Math.max(start, up15(t + go));
    }
    return start;
  };
  /** start'dan len davomida turganda vaqti kiradigan namozlar va (ular bilan) tugash vaqti */
  const during = (start: number, len: number) => {
    let end = start + len;
    const list: PrayerSlot[] = [];
    for (const q of prays) {
      if (q.at < start || q.at >= end) continue;
      list.push(q);
      end += q.dur;
    }
    return { end, list };
  };

  const addMeal = (meal: MealType, when: number, next?: LatLng): boolean => {
    // Shahar ichida yaqinda topilmasa — biroz kengroq qidiriladi (tashqarida emas: u yerda mahalliy kafe).
    // Avval hali borilmagan joy (biroz uzoqroq bo'lsa ham), keyin — takror
    const find = (fresh: boolean) =>
      nearestMeal(city, meal, at, style, usedMeals, mealKm, next, fresh) ??
      (far ? null : nearestMeal(city, meal, at, style, usedMeals, mealKm * 2, next, fresh));
    const m = find(true) ?? find(false);
    if (!m) {
      mealsSkipped = true;
      // Shahar tashqarisida restoran bazada yo'q — mahalliy kafe uchun vaqt qoldiriladi
      if (far && meal === 'tushlik') t = Math.max(t, when) + 60;
      return false;
    }
    const go = travelMin(at, posOf(city, m));
    const len = meal === 'tushlik' ? 60 : 75;
    const start = prayBefore(up15(Math.max(when, t + go)), go, len);
    if (start + 60 > win.end) return false;
    const d = during(start, len);
    items.push({ key: `m-${m.id}`, place: m, time: fmtTime(start), meal });
    // Ovqat paytida kirsa — ovqatdan keyin
    d.list.forEach((q) => pray(q, Math.max(q.at, start + len)));
    usedMeals.add(m.id);
    travel += go;
    t = d.end;
    at = posOf(city, m);
    return true;
  };

  for (const p of ordered) {
    const go = travelMin(at, posOf(city, p));
    if (!hasSights()) firstLeg = go;
    let start = t + go;
    // Kechki joy 17:00 dan (uzoq bo'lsa — kun oxiriga sig'adigan qilib ertaroq)
    const evening = (s: number) => (p.time === 'kechqurun' ? Math.max(s, Math.min(17 * 60, win.end - p.hours * 60)) : s);
    start = evening(start);
    // Tushlik: joy 14:00 dan keyin tugaydigan bo'lsa yoki 12:30 dan keyin boshlanadigan bo'lsa — oldin ovqat
    // (faqat tushlik vaqti hali o'tmagan bo'lsa: kechki joydan keyin "tushlik" bo'lmaydi)
    const lunchDue = start >= 12 * 60 + 30 || (start >= 11 * 60 + 30 && start + p.hours * 60 > 14 * 60);
    if (!lunchDone && win.start <= 13 * 60 && t <= 14 * 60 + 30 && lunchDue) {
      const next = posOf(city, p);
      const m = nearestMeal(city, 'tushlik', at, style, usedMeals, mealKm, next);
      const detourKm = m ? km(at, posOf(city, m)) + km(posOf(city, m), next) - km(at, next) : Infinity;
      // Restoran yo'ldan chetda bo'lsa va keyingi joy 14:30 gacha tugasa — tushlik undan keyin (orqaga qaytmaslik uchun)
      const canWait = start + p.hours * 60 <= 14 * 60 + 30 && !(far && !m);
      if (detourKm <= 1.5 || !canWait) {
        lunchDone = true;
        addMeal('tushlik', 12 * 60, next);
        start = evening(t + travelMin(at, next));
      }
    }
    start = prayBefore(up15(start), travelMin(at, posOf(city, p)), p.hours * 60);
    const d = during(start, p.hours * 60);
    // Reysga yoki kun oxiriga sig'masa, yoki kunduzgi joy yopilish vaqtiga qolsa — tashlab ketiladi
    if (d.end > win.end + 15 || start > LATEST_START[p.time]) {
      dropped.push(p);
      continue;
    }
    items.push({ key: `p-${p.id}`, place: p, time: fmtTime(start) });
    d.list.forEach((q) => pray(q, q.at));
    travel += go;
    t = d.end;
    at = posOf(city, p);
  }
  if (!lunchDone && win.start <= 13 * 60 && t <= 14 * 60 + 30 && hasSights()) addMeal('tushlik', Math.max(t, 12 * 60));
  if (hasSights() && win.end >= 20 * 60) {
    // Kechki ovqat: shahar tashqarisidan qaytgach — mehmonxona yaqinida
    if (far) {
      travel += travelMin(at, hotel);
      t += travelMin(at, hotel);
      at = hotel;
    }
    const before = items.length;
    addMeal('kechki', Math.max(t, 19 * 60));
    // Yo'l yonida restoran topilmasa — mehmonxonaga qaytib, uning yonida
    if (items.length === before && !far && at !== hotel) {
      const back = travelMin(at, hotel);
      const [t0, at0] = [t, at];
      t += back;
      at = hotel;
      if (addMeal('kechki', Math.max(t, 19 * 60))) travel += back;
      else [t, at] = [t0, at0];
    }
  }
  // Qolgan namozlar (sayrdan keyin, kechqurun) — vaqtida yoki bo'shagach
  for (const q of [...prays]) {
    const when = Math.max(q.at, t);
    pray(q, when);
    t = when + q.dur;
  }
  items.sort((a, b) => a.time.localeCompare(b.time));
  return { items, dropped, travel, firstLeg, mealsSkipped };
}
