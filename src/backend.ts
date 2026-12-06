/**
 * Server (Supabase) sozlamalari. Ikkalasi ham ochiq kalit — ilova ichida turishi normal
 * (ma'lumotlar Row Level Security bilan himoyalangan). Maxfiy kalitlar (service_role, Travelpayouts tokeni)
 * faqat Supabase serverida turadi va bu yerga hech qachon yozilmaydi.
 *
 * Qiymatlar build paytida beriladi: .env faylda yoki eas.json → env:
 *   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
 */
export type BackendConfig = { url: string; anonKey: string };

export function backend(): BackendConfig | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url.replace(/\/$/, '')) || !anonKey) return null;
  return { url: url.replace(/\/$/, ''), anonKey };
}
