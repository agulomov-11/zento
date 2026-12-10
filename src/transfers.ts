/**
 * Shaharlararo yo'l: safar bosqichlari orasida (Samarqand → Buxoro poyezdda, Istanbul → Antalya
 * samolyotda, Madina → Makka Haramayn poyezdida). Ma'lum yo'llar — narx jadvalida (`data/prices.json`
 * → routes); qolganlari masofaga qarab taxmin qilinadi: yaqin — mashina/avtobus, uzoq — samolyot.
 */
import { airportFor } from './destinations/geo';
import { RouteOption, routeOptions, TransferMode } from './destinations/prices';
import { City } from './destinations/types';
import { searchLink } from './flights';
import { tk } from './i18n';
import { km } from './itinerary';
import { stopCity, stopPriceKey, stopRanges, stopTitle } from './stops';
import { Stop, Trip } from './types';

export type TransferOption = RouteOption & {
  /** Bazada yo'q — masofaga qarab taxmin qilingan */
  estimate: boolean;
};

/** Ikki bosqich orasidagi yo'l */
export type Transfer = {
  /** Qaysi bosqichga borish (keyingi bosqich raqami) */
  to: number;
  fromTitle: string;
  toTitle: string;
  /** Yo'lga chiqish kuni (oldingi bosqichning oxirgi kuni) */
  date: string;
  options: TransferOption[];
  /** Tanlangan (Stop.transfer) yoki tavsiya qilingan variant */
  chosen: TransferOption;
};

export const MODE_ICON: Record<TransferMode, string> = { train: '🚄', bus: '🚌', flight: '✈️', car: '🚕' };
export const MODE_LABEL: Record<TransferMode, string> = {
  train: tk('Poyezd'),
  bus: tk('Avtobus'),
  flight: tk('Samolyot'),
  car: tk('Mashina'),
};

/** Shu masofadan uzoq — samolyot; yaqin — yerdan */
const FLY_KM = 450;

/** Bazada yo'q yo'l: aeroportlar orasidagi masofa bo'yicha */
function estimated(a: Pick<Stop, 'city' | 'region'>, b: Pick<Stop, 'city' | 'region'>): TransferOption[] {
  const pa = airportFor(a.city, a.region ?? 0)?.pos;
  const pb = airportFor(b.city, b.region ?? 0)?.pos;
  if (!pa || !pb) return [];
  const d = km(pa, pb) * 1.2; // yo'l to'g'ri chiziq emas
  const car: TransferOption = {
    mode: 'car',
    name: '',
    min: Math.max(30, Math.round(((d / 70) * 60) / 10) * 10),
    // Taksi narxi kishi boshiga: ~0.1$/km, 3 kishi bo'lib
    usd: Math.max(5, Math.round((d * 0.1) / 3)),
    url: '',
    estimate: true,
  };
  const flight: TransferOption = {
    mode: 'flight',
    name: '',
    min: Math.round(((d / 750) * 60 + 40) / 5) * 5,
    usd: Math.round(((40 + d * 0.06) * 1.05) / 5) * 5,
    url: '',
    estimate: true,
  };
  return d > FLY_KM ? [flight] : d > 150 ? [car, flight] : [car];
}

/** Ikki bosqich orasidagi variantlar: bazadagilari, bo'lmasa — taxmin */
export function transferOptions(a: Pick<Stop, 'city' | 'region'>, b: Pick<Stop, 'city' | 'region'>): TransferOption[] {
  const known = routeOptions(stopPriceKey(a), stopPriceKey(b));
  return known.length ? known.map((o) => ({ ...o, estimate: false })) : estimated(a, b);
}

/**
 * Safardagi hamma shaharlararo yo'llar: ketma-ket bosqichlar joyi o'zgargan har o'tish.
 * Bir xil joyda ikki bosqich (masalan, bir shaharda ikki mehmonxona) — yo'l yo'q.
 */
export function tripTransfers(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, city: City | null): Transfer[] {
  const ranges = stopRanges(trip);
  const out: Transfer[] = [];
  for (let i = 1; i < ranges.length; i++) {
    const a = ranges[i - 1];
    const b = ranges[i];
    if (stopPriceKey(a) === stopPriceKey(b)) continue;
    const options = transferOptions(a, b);
    if (!options.length) continue;
    out.push({
      to: i,
      fromTitle: stopTitle(a, city),
      toTitle: stopTitle(b, city),
      date: a.end,
      options,
      chosen: options.find((o) => o.mode === b.transfer) ?? options[0],
    });
  }
  return out;
}

/** Chipta havolasi: samolyot — Aviasales (bir tomonga, sana va kishilar bilan), qolganlari — bazadagi sayt */
export function transferLink(t: Transfer, trip: Pick<Trip, 'stops'>, people: number): string {
  if (t.chosen.mode !== 'flight') return t.chosen.url;
  const a = trip.stops?.[t.to - 1];
  const b = trip.stops?.[t.to];
  const from = a && (airportFor(a.city, a.region ?? 0)?.code ?? stopCity(a)?.iata);
  const to = b && (airportFor(b.city, b.region ?? 0)?.code ?? stopCity(b)?.iata);
  return from && to ? searchLink(from, to, t.date, '', people) : '';
}

/** Rejadagi yo'l ("move-0") qaysi o'tishga tegishli */
export function transferOf(transfers: Transfer[], placeId?: string): Transfer | null {
  const m = placeId?.match(/^move-(\d+)$/);
  return m ? (transfers.find((t) => t.to === Number(m[1]) + 1) ?? null) : null;
}
