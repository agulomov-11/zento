/**
 * Safar ma'lumotini xavfsiz o'qish: telefon xotirasidan yoki serverdan (boshqa qurilmadan, ilovaning
 * boshqa versiyasidan) kelgan safar buzuq yoki to'liq bo'lmasa ham ilova yiqilmasin.
 *
 * - Majburiy maydonlar bo'lmasa — to'ldiriladi (bo'sh ro'yxatlar, 0).
 * - Noto'g'ri bosqichlar tashlab yuboriladi; bosqich qolmasa — bosqichsiz safar.
 * - Bu versiya bilmaydigan maydonlar saqlanib qoladi: yangi versiyadagi telefon yozgan narsa
 *   eski versiyadagi telefon orqali o'tganda yo'qolmaydi.
 */
import { TRANSFER_MODES, TransferMode } from './destinations/prices';
import { Stop, Trip } from './types';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const optNum = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
const objs = <T>(v: unknown): T[] => (Array.isArray(v) ? (v.filter(isObj) as T[]) : []);

/** Bitta bosqich: shahar id va kechalar soni bo'lishi shart */
export function sanitizeStop(v: unknown): Stop | null {
  if (!isObj(v) || typeof v.city !== 'string' || !v.city) return null;
  const nights = num(v.nights, -1);
  if (nights < 0) return null;
  const stop: Stop = { ...(v as Stop), city: v.city, nights: Math.round(nights) };
  if (v.region !== undefined) {
    const r = num(v.region, -1);
    if (r >= 0) stop.region = Math.round(r);
    else delete stop.region;
  }
  if (v.hotelArea !== undefined && typeof v.hotelArea !== 'string') delete stop.hotelArea;
  if (v.transfer !== undefined && !TRANSFER_MODES.includes(v.transfer as TransferMode)) delete stop.transfer;
  if (v.hotelPrice !== undefined) {
    const p = optNum(v.hotelPrice);
    if (p === undefined) delete stop.hotelPrice;
    else stop.hotelPrice = p;
  }
  return stop;
}

/** Safar: id bo'lmasa — null (bunday yozuvni ko'rsatib bo'lmaydi) */
export function sanitizeTrip(v: unknown): Trip | null {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id) return null;
  const stops = Array.isArray(v.stops) ? v.stops.map(sanitizeStop).filter((s): s is Stop => !!s) : [];
  const trip: Trip = {
    ...(v as Trip),
    id: v.id,
    name: str(v.name),
    destination: str(v.destination),
    startDate: str(v.startDate),
    endDate: str(v.endDate, str(v.startDate)),
    budget: Math.max(0, num(v.budget)),
    currency: str(v.currency, 'UZS'),
    activities: objs(v.activities),
    expenses: objs(v.expenses),
    packing: objs(v.packing),
    createdAt: num(v.createdAt),
  };
  if (stops.length) trip.stops = stops;
  else delete trip.stops;
  if (v.checked !== undefined) trip.checked = Array.isArray(v.checked) ? v.checked.filter((k): k is string => typeof k === 'string') : [];
  for (const k of ['travelers', 'rooms', 'flightPrice', 'hotelPrice'] as const) {
    if (v[k] === undefined) continue;
    const n = optNum(v[k]);
    if (n === undefined) delete trip[k];
    else trip[k] = n;
  }
  return trip;
}

/** Ro'yxat: buzuq yozuvlar tashlanadi, bir xil id — birinchisi qoladi */
export function sanitizeTrips(v: unknown): Trip[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Trip[] = [];
  for (const x of v) {
    const t = sanitizeTrip(x);
    if (t && !seen.has(t.id)) {
      seen.add(t.id);
      out.push(t);
    }
  }
  return out;
}
