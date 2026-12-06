import { useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import { forgetDeleted, loadDeleted, mergeTrips, pullTrips, pushTrips, stamp } from '../sync';
import { Trip } from '../types';
import { useSettings } from './settings';
import { useTrips } from './trips';

/**
 * Hisobga kirilganda sayohatlarni server bilan birlashtiradi, keyin har o'zgarishni (1,5 soniyadan so'ng) yuboradi.
 * Server ulanmagan bo'lsa — hech narsa qilmaydi. Ekranda hech narsa chizmaydi.
 */
export function TripSync() {
  const { settings, signOut } = useSettings();
  const { trips, loaded, replaceTrips } = useTrips();
  const email = settings.user?.email ?? null;
  const tripsRef = useRef(trips);
  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);
  // Shu foydalanuvchi uchun serverdan olib bo'lindimi va qaysi holati yuborilgan
  const session = useRef<{ email: string; userId: string; sent: Map<string, number> } | null>(null);

  // Kirish: serverdagi ro'yxat bilan birlashtirish
  useEffect(() => {
    const sb = supabase();
    session.current = null;
    if (!sb || !email || !loaded) return;
    let alive = true;
    (async () => {
      const { data } = await sb.auth.getSession();
      if (!alive) return;
      // Ilovada hisob bor, serverda sessiya yo'q (masalan, eski versiyada qurilmada ochilgan hisob) — qayta kirsin
      if (!data.session) return signOut();
      const rows = await pullTrips();
      if (!alive || !rows) return;
      const deleted = await loadDeleted();
      const m = mergeTrips(tripsRef.current, rows, deleted);
      replaceTrips(m.trips);
      const userId = data.session.user.id;
      const ok = await pushTrips(userId, m.push, m.erase);
      if (ok) await forgetDeleted(Object.keys(deleted));
      if (alive) session.current = { email, userId, sent: new Map(m.trips.map((t) => [t.id, stamp(t)])) };
    })();
    return () => {
      alive = false;
    };
  }, [email, loaded, replaceTrips, signOut]);

  // Server sessiyani yopsa (parol boshqa joyda almashtirilgan va h.k.) — ilovadan ham chiqadi
  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && session.current) signOut();
    });
    return () => data.subscription.unsubscribe();
  }, [signOut]);

  // O'zgarishlarni yuborish
  useEffect(() => {
    const s = session.current;
    if (!s || s.email !== email) return;
    const timer = setTimeout(async () => {
      const changed: Trip[] = trips.filter((t) => s.sent.get(t.id) !== stamp(t));
      const deleted = await loadDeleted();
      const erase = Object.keys(deleted);
      if (!changed.length && !erase.length) return;
      if (await pushTrips(s.userId, changed, erase)) {
        for (const t of changed) s.sent.set(t.id, stamp(t));
        await forgetDeleted(erase);
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [trips, email]);

  return null;
}
