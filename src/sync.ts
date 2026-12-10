/**
 * Sayohatlarni server bilan sinxronlash (telefon ↔ web ↔ boshqa telefon).
 *
 * Qoida oddiy: har bir sayohatning eng yangi holati g'olib (updatedAt bo'yicha).
 * O'chirilgan sayohat serverda "deleted" deb belgilanadi — boshqa qurilma ham uni o'chiradi.
 * Internet yo'q paytda o'chirilganlar shu telefonda eslab qolinadi va keyingi safar yuboriladi.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { Trip } from './types';
import { sanitizeTrip } from './tripSchema';

export type Row = { id: string; data: Trip; deleted: boolean };

/** Sayohatning oxirgi o'zgargan vaqti */
export const stamp = (t: Pick<Trip, 'createdAt' | 'updatedAt'>) => t.updatedAt ?? t.createdAt ?? 0;

/**
 * Telefondagi va serverdagi ro'yxatni birlashtiradi.
 * trips — ekranda qoladigan ro'yxat; push — serverga yuboriladiganlar; erase — serverda o'chirilishi kerak bo'lganlar.
 */
export function mergeTrips(
  local: Trip[],
  remote: Row[],
  deleted: Record<string, number>,
): { trips: Trip[]; push: Trip[]; erase: string[] } {
  const byId = new Map(remote.map((r) => [r.id, r]));
  const trips: Trip[] = [];
  const push: Trip[] = [];
  const erase: string[] = [];
  for (const t of local) {
    const r = byId.get(t.id);
    if (!r || stamp(t) > stamp(r.data)) {
      trips.push(t);
      push.push(t);
    } else if (!r.deleted) {
      trips.push(stamp(r.data) > stamp(t) ? r.data : t);
    }
  }
  const mine = new Set(local.map((t) => t.id));
  for (const r of remote) {
    if (mine.has(r.id) || r.deleted) continue;
    // Bu telefonda o'chirilgan, serverda esa o'shandan beri o'zgarmagan — serverdan ham o'chiramiz
    if (deleted[r.id] !== undefined && deleted[r.id] >= stamp(r.data)) erase.push(r.id);
    else trips.push(r.data);
  }
  return { trips, push, erase };
}

/* ---------------- O'chirilganlar ro'yxati (internet yo'q paytda ham) ---------------- */

const DELETED_KEY = 'zento.deletedTrips.v1';

export async function loadDeleted(): Promise<Record<string, number>> {
  try {
    const raw = await AsyncStorage.getItem(DELETED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function markDeleted(id: string): Promise<void> {
  if (!supabase()) return; // server yo'q — eslab qolishning keragi yo'q
  const all = await loadDeleted();
  await AsyncStorage.setItem(DELETED_KEY, JSON.stringify({ ...all, [id]: Date.now() })).catch(() => {});
}

export async function forgetDeleted(ids?: string[]): Promise<void> {
  if (!ids) {
    await AsyncStorage.removeItem(DELETED_KEY).catch(() => {});
    return;
  }
  const all = await loadDeleted();
  for (const id of ids) delete all[id];
  await AsyncStorage.setItem(DELETED_KEY, JSON.stringify(all)).catch(() => {});
}

/* ---------------- Server ---------------- */

/** Foydalanuvchining hamma sayohatlari (o'chirilganlari ham); xato bo'lsa null */
export async function pullTrips(): Promise<Row[] | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data, error } = await sb.from('trips').select('id, data, deleted');
  if (error) return null;
  // Boshqa qurilma (ilovaning boshqa versiyasi) yozgan safar ham xavfsiz o'qiladi; o'chirilganlarning mazmuni kerak emas
  const rows: Row[] = [];
  for (const r of (data ?? []) as { id: string; data: unknown; deleted: boolean }[]) {
    const trip = sanitizeTrip(r.data && typeof r.data === 'object' ? { ...r.data, id: r.id } : null);
    if (r.deleted) rows.push({ id: r.id, deleted: true, data: trip ?? ({ id: r.id, createdAt: 0 } as Trip) });
    else if (trip) rows.push({ id: r.id, deleted: false, data: trip });
  }
  return rows;
}

/** Sayohatlarni yozadi va o'chirilganlarni belgilaydi; muvaffaqiyatli bo'lsa true */
export async function pushTrips(userId: string, trips: Trip[], erase: string[]): Promise<boolean> {
  const sb = supabase();
  if (!sb) return false;
  const now = Date.now();
  const rows = [
    ...trips.map((t) => ({ user_id: userId, id: t.id, data: t, deleted: false })),
    // O'chirilgan sayohatning mazmuni kerak emas — faqat qachon o'chirilgani
    ...erase.map((id) => ({ user_id: userId, id, data: { id, createdAt: now, updatedAt: now }, deleted: true })),
  ];
  if (!rows.length) return true;
  const { error } = await sb.from('trips').upsert(rows, { onConflict: 'user_id,id' });
  return !error;
}
