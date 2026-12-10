/**
 * Umra safari rejasi: har bosqich (Madina, Makka) — o'z mehmonxonasi bilan alohida reja,
 * o'tish kuni ikkalasi birlashadi. Ustiga Umra amallari qo'shiladi:
 *  - Madinadan boshlansa: o'tish kuni ertalab mehmonxonada ehrom, so'ng Haramayn poyezdi;
 *  - Makkaga kelgan kuni (kechasi juda kech bo'lsa — ertasi tongda) — tavof, sa'y va soch olish;
 *  - Makkadan ketish kuni — Vido' tavofi.
 */
import { cityAirport } from './destinations/geo';
import { MADINA as MADINA_KEY, routeOptions } from './destinations/prices';
import { RITES } from './destinations/rites';
import { City } from './destinations/types';
import { tr } from './i18n';
import {
  areaPos,
  buildItinerary,
  hotelAreas,
  Itinerary,
  ItineraryDay,
  ItineraryInput,
  LatLng,
  prayerSlots,
  Stay,
  travelMin,
} from './itinerary';
import { PlanItem, toMinutes } from './planner';
import { Stop } from './types';
import { MADINA, MAKKA, stopRanges, UMRA_COVERED } from './umra';
import { tripDays } from './utils';

/** Haramayn poyezdi vokzallari (taxminiy) */
export const STATIONS: Record<number, LatLng> = { [MAKKA]: [21.3866, 39.789], [MADINA]: [24.5546, 39.6958] };
/** Standart poyezd: 15:00 da jo'naydi, ~2 s 20 daq */
export const TRAIN_DEPART = 15 * 60;
/** Poyezd yo'lda necha daqiqa: shaharlararo yo'llar bazasidan (Haramayn), bo'lmasa ~2 s 20 daq */
export const trainMin = () => routeOptions(MADINA_KEY, 'makka').find((o) => o.mode === 'train')?.min ?? 140;

const UMRA_REST = 60; // joylashib, biroz dam olib
/** Umra amallari ketma-ket: tavof 2 s, sa'y 1,5 s, soch 0,5 s */
const UMRA_RITES: [string, number][] = [
  ['umra-tavof', 120],
  ['umra-say', 90],
  ['umra-soch', 30],
];
const EHROM_LEN = 60;
const VIDO_LEN = 75; // tavof + mehmonxonaga qaytish

const hm = (min: number) => {
  const m = Math.max(0, Math.min(Math.ceil(min / 5) * 5, 23 * 60 + 55));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Shaharning uzoq qismi alohida "shahar" sifatida: faqat o'sha guruhning hududlari va joylari */
export function regionCity(city: City, region: number): City {
  const areas = city.regions?.[region] ?? city.areas;
  return {
    ...city,
    id: `${city.id}-${region}`,
    areas,
    regions: undefined,
    places: city.places.filter((p) => areas.includes(p.area) || p.area === '*'),
    base: { id: city.id, region },
  };
}

/** Bosqichli rejada ayrim kunlarga qo'shimcha: Umra amallari, poyezd, izohlar */
export type Extra = { items: PlanItem[]; notes: string[] };

/** Umra safari rejasi (Madina va Makka bosqichlari); bosqichlar 2 tadan kam bo'lsa — oddiy reja */
export function buildUmraItinerary(input: ItineraryInput & { trip: ItineraryInput['trip'] & { stops?: Stop[] } }): Itinerary {
  const { trip, city } = input;
  const ranges = stopRanges(trip);
  if (!city.regions || ranges.length < 2) return buildItinerary(input);

  const umraStop = ranges.findIndex((r) => r.region === MAKKA);
  const lastMakka = ranges.length - 1 - [...ranges].reverse().findIndex((r) => r.region === MAKKA);
  const extras = new Map<string, Extra>();
  const extra = (date: string) => {
    if (!extras.has(date)) extras.set(date, { items: [], notes: [] });
    return extras.get(date) as Extra;
  };
  const add = (date: string, id: string, min: number) =>
    extra(date).items.push({ key: `r-${id}-${date}`, place: RITES[id], time: hm(min) });
  const exact = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

  const stays: Stay[] = [];
  const parts: Itinerary[] = [];
  ranges.forEach((r, k) => {
    const region = r.region ?? MAKKA;
    const sub = regionCity(city, region);
    const area = r.hotelArea && hotelAreas(sub).includes(r.hotelArea) ? r.hotelArea : hotelAreas(sub)[0];
    const hotel = areaPos(sub, area);
    const first = k === 0;
    const last = k === ranges.length - 1;
    const station = STATIONS[region];
    const airport = cityAirport(sub) ?? hotel;
    const arrival = first ? trip.arrival : hm(TRAIN_DEPART + trainMin());
    const departure = last ? trip.departure : hm(TRAIN_DEPART);
    const clip: Record<string, { start?: number; end?: number }> = {};
    const days = tripDays(r.start, r.end);

    // Ketish vaqti (mehmonxonadan chiqish): poyezdga yoki reysga
    const dep = toMinutes(departure);
    const leaveAt = dep === null ? null : last ? dep - 120 - travelMin(hotel, airport) : dep - 45 - travelMin(hotel, station);

    // Umra: Makkaga birinchi kelgan kuni
    if (k === umraStop) {
      const arr = toMinutes(arrival);
      const ready = arr === null ? 14 * 60 : arr + (first ? 45 : 15) + travelMin(first ? airport : station, hotel) + 30;
      let at = ready + UMRA_REST;
      let date = r.start;
      if (at > 23 * 60 && days.length > 1) {
        date = days[1];
        at = 6 * 60;
        extra(r.start).notes.push(tr('Kech keldingiz: dam oling, Umra ertaga bomdoddan keyin.'));
      }
      // Namoz vaqti kirsa: Umradan oldin bo'lsa — avval namoz (Haramda jamoat bilan), amal paytida — to'xtab o'qiladi
      const times = input.prayers?.[date];
      const prays = times ? prayerSlots(times, date).filter((q) => q.at >= (date === r.start ? ready : 0)) : [];
      for (const [id, len0] of UMRA_RITES) {
        let len = len0;
        for (const q of prays.filter((x) => x.at < at + len)) {
          prays.splice(prays.indexOf(q), 1);
          if (q.at <= at) at = Math.max(at, q.at + q.dur);
          else len += q.dur;
          extra(date).items.push({ key: `n-${q.id}-${date}`, place: RITES[q.id], time: exact(q.at), prayer: true });
        }
        add(date, id, at);
        at += len;
      }
      clip[date] = { ...clip[date], start: Math.max(clip[date]?.start ?? 0, at) };
      if (first) extra(r.start).notes.push(tr("Ehrom — uchishdan oldin, miqotga yetmasdan (samolyotda e'lon qilinadi)."));
    }

    // Madinadan Makkaga: o'tish kuni ehrom va niyat, so'ng poyezd
    if (!last && region === MADINA && ranges[k + 1]?.region === MAKKA && leaveAt !== null) {
      const at = leaveAt - EHROM_LEN;
      add(r.end, 'umra-ehrom', at);
      clip[r.end] = { ...clip[r.end], end: Math.min(clip[r.end]?.end ?? 24 * 60, at) };
      extra(r.end).notes.push(tr("Poyezd miqotda to'xtamaydi: niyat jo'nashdan oldin yoki darhol keyin."));
    }

    // Makkadan oxirgi ketish: Vido' tavofi (Umra kuni bilan to'qnashmasa). Tunda uchilsa — yarim tunda yoki oldingi kechada
    if (k === lastMakka && leaveAt !== null) {
      let at = leaveAt - VIDO_LEN;
      let date = r.end;
      if (at < 0 && days.length > 1) {
        date = days[days.length - 2];
        at += 24 * 60;
      }
      const umraDay = [...extras.entries()].find(([, e]) => e.items.some((i) => i.place.id === 'umra-soch'))?.[0];
      if (at >= 0 && umraDay !== date) {
        add(date, 'umra-vido', at);
        clip[date] = { ...clip[date], end: Math.min(clip[date]?.end ?? 24 * 60, at) };
      }
    }

    // O'tish kuni: poyezd
    if (!last) add(r.end, region === MADINA ? 'train-madina-makka' : 'train-makka-madina', TRAIN_DEPART);

    stays.push({ region, area, start: r.start, end: r.end });
    parts.push(
      buildItinerary({
        ...input,
        trip: { ...trip, startDate: r.start, endDate: r.end, arrival, departure, hotelArea: area },
        selected: input.selected.filter((id) => !UMRA_COVERED.includes(id)),
        city: sub,
        arrive: first ? undefined : { pos: station, station: true },
        leave: last ? undefined : { pos: station, station: true },
        clip,
      }),
    );
  });

  return mergeStages(parts, extras, stays);
}

/**
 * Bosqichlar rejasini bitta qiladi: o'tish kuni — ikki bosqichning kuni bitta bo'ladi (kind: 'transfer'),
 * ayrim kunlarga qo'shimchalar (extras) qo'shiladi va vaqt bo'yicha tartiblanadi.
 */
export function mergeStages(parts: Itinerary[], extras: Map<string, Extra>, stays: Stay[]): Itinerary {
  const byDate = new Map<string, ItineraryDay>();
  for (const part of parts) {
    for (const d of part.days) {
      const prev = byDate.get(d.date);
      byDate.set(
        d.date,
        prev
          ? {
              ...prev,
              kind: 'transfer',
              window: {
                start: prev.window.start,
                end: d.window.end,
                ...(prev.window.prayers || d.window.prayers
                  ? { prayers: [...(prev.window.prayers ?? []), ...(d.window.prayers ?? [])] }
                  : {}),
              },
              items: [...prev.items, ...d.items],
              notes: [...prev.notes, ...d.notes],
              travelMin: prev.travelMin + d.travelMin,
              free: null,
            }
          : d,
      );
    }
  }
  const days = [...byDate.values()]
    .map((d) => {
      const e = extras.get(d.date);
      if (!e) return d;
      const items = [...d.items, ...e.items].sort((a, b) => a.time.localeCompare(b.time));
      const umra = e.items.some((i) => i.place.id === 'umra-tavof');
      return {
        ...d,
        items,
        notes: [...e.notes, ...d.notes],
        estCost: items.reduce((n, i) => n + i.place.cost, 0),
        kind: umra ? ('umra' as const) : d.kind === 'rest' && e.items.length ? ('city' as const) : d.kind,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const leftover = [...new Map(parts.flatMap((p) => p.leftover).map((p) => [p.id, p])).values()];
  return { hotelArea: stays[0].area, hotelRecommended: false, days, leftover, stays };
}
