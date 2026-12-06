import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import type { AuthError, User as SbUser } from '@supabase/supabase-js';
import { sha256 } from './sha256';
import { tr } from './i18n';
import { backend } from './backend';
import { supabase } from './supabase';

/*
 * Hisoblar: server (Supabase Auth) ulangan bo'lsa — o'sha yerda; ulanmagan bo'lsa (testlar, kalitsiz build) —
 * shu telefonda, parol ochiq holda emas (tuz + SHA-256). Ekranlar ikkala holatda bir xil ishlaydi.
 */

export type User = { name: string; email: string };

type StoredAccount = User & { salt: string; hash: string; createdAt: number };

const KEY = 'zento.accounts.v1';

export const MIN_PASSWORD = 6;

export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s.trim());
}

/** Maydon ostida ko'rsatiladigan xato matni (null — hammasi joyida) */
export function emailError(s: string): string | null {
  if (!s.trim()) return tr('Emailingizni yozing');
  return isEmail(s) ? null : tr("Email noto'g'ri ko'rinadi");
}

export function passwordError(s: string): string | null {
  if (!s) return tr('Parolni yozing');
  return s.length < MIN_PASSWORD ? tr("Kamida {MIN_PASSWORD} ta belgi bo'lsin", { MIN_PASSWORD }) : null;
}

export function nameError(s: string): string | null {
  return s.trim().length < 2 ? tr('Ismingizni yozing') : null;
}

const norm = (email: string) => email.trim().toLowerCase();

async function load(): Promise<Record<string, StoredAccount>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const salted = (salt: string, password: string) => sha256(`${salt}:${password}`);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type AuthResult = { ok: true; user: User } | { ok: false; error: string; field?: 'email' | 'password' | 'name' };

/** Server ulanganmi (hisoblar va sayohatlar serverda) */
export const remoteAccounts = () => supabase() !== null;

const userOf = (u: SbUser): User => ({
  // Email bilan — o'zi yozgan ism; Google/Apple — profildagi to'liq ism
  name: String(u.user_metadata?.name ?? u.user_metadata?.full_name ?? '').trim() || (u.email ?? '').split('@')[0],
  email: u.email ?? '',
});

/** Server xatosini foydalanuvchiga tushunarli matnga aylantiradi */
function authError(e: AuthError): AuthResult {
  switch (e.code) {
    case 'user_already_exists':
    case 'email_exists':
      return { ok: false, field: 'email', error: tr('Bu email bilan hisob bor — «Kirish»ni bosing') };
    case 'invalid_credentials':
      return { ok: false, field: 'password', error: tr("Email yoki parol noto'g'ri") };
    case 'email_not_confirmed':
      return { ok: false, error: tr('Avval emailingizni tasdiqlang: pochtangizdagi xatdagi havolani bosing.') };
    case 'email_address_invalid':
      return { ok: false, field: 'email', error: tr("Email noto'g'ri ko'rinadi") };
    case 'weak_password':
      return { ok: false, field: 'password', error: tr('Parol juda oddiy — harf va raqamlarni aralashtiring') };
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return { ok: false, error: tr("Urinishlar juda ko'p. Birozdan keyin qayta urinib ko'ring.") };
  }
  if (e.name === 'AuthRetryableFetchError' || e.status === 0) {
    return { ok: false, error: tr("Internet aloqasi yo'q. Ulanishni tekshirib, qayta urinib ko'ring.") };
  }
  return { ok: false, error: tr("Xatolik yuz berdi. Qaytadan urinib ko'ring.") };
}

export async function signUp(name: string, email: string, password: string): Promise<AuthResult> {
  const sb = supabase();
  if (!sb) return localSignUp(name, email, password);
  const site = process.env.EXPO_PUBLIC_SITE_URL;
  const { data, error } = await sb.auth.signUp({
    email: norm(email),
    password,
    // Xatdagi havola bosilgach — "Email tasdiqlandi, ilovaga qayting" sahifasi
    options: { data: { name: name.trim() }, ...(site ? { emailRedirectTo: `${site}/confirmed.html` } : {}) },
  });
  if (error) return authError(error);
  // Email tasdiqlash yoqilgan bo'lsa server mavjud emailga ham xato bermaydi — identities bo'sh keladi
  if (data.user && !data.user.identities?.length) return authError({ code: 'user_already_exists' } as AuthError);
  if (!data.session || !data.user) {
    return {
      ok: false,
      error: tr('Tasdiqlash xati {email} manziliga yuborildi. Xatdagi havolani bosing, so‘ng «Kirish».', { email: norm(email) }),
    };
  }
  return { ok: true, user: userOf(data.user) };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const sb = supabase();
  if (!sb) return localSignIn(email, password);
  const { data, error } = await sb.auth.signInWithPassword({ email: norm(email), password });
  if (error) return authError(error);
  return { ok: true, user: userOf(data.user) };
}

export type OAuthProvider = 'google' | 'apple';

let providersCache: Promise<Record<OAuthProvider, boolean>> | null = null;

/** Supabase'da qaysi tashqi kirish usullari yoqilgan (yoqilmaganlari uchun tugma "tez orada" deydi) */
export function oauthProviders(fetcher: typeof fetch = fetch, cfg = backend()): Promise<Record<OAuthProvider, boolean>> {
  const none = { google: false, apple: false };
  if (!cfg) return Promise.resolve(none);
  providersCache ??= fetcher(`${cfg.url}/auth/v1/settings`, { headers: { apikey: cfg.anonKey } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { external?: Record<string, boolean> } | null) => ({ google: !!j?.external?.google, apple: !!j?.external?.apple }))
    .catch(() => {
      providersCache = null; // keyingi safar qayta so'raladi
      return none;
    });
  return providersCache;
}

/**
 * Google yoki Apple bilan kirish (yangi foydalanuvchi bo'lsa — o'zi ro'yxatdan o'tadi).
 * Brauzer oynasi ochiladi; foydalanuvchi yopib qo'ysa — null.
 */
export async function signInWithProvider(provider: OAuthProvider): Promise<AuthResult | null> {
  const sb = supabase();
  if (!sb) return { ok: false, error: tr("Xatolik yuz berdi. Qaytadan urinib ko'ring.") };
  // Web'da sayt papkada turishi mumkin (masalan, /zento) — qaytish manzili o'sha papka ichida bo'lsin
  const redirectTo =
    Platform.OS === 'web' ? Linking.createURL(`${process.env.EXPO_BASE_URL ?? ''}/auth-callback`) : Linking.createURL('auth-callback');
  const { data, error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) return error ? authError(error) : { ok: false, error: tr("Xatolik yuz berdi. Qaytadan urinib ko'ring.") };
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return null;
  const back = new URL(res.url);
  const code = back.searchParams.get('code');
  if (!code) {
    // Foydalanuvchi ruxsat bermadi yoki provayder xato qaytardi
    return back.searchParams.get('error') === 'access_denied' ? null : { ok: false, error: tr("Kirib bo'lmadi. Qaytadan urinib ko'ring.") };
  }
  const done = await sb.auth.exchangeCodeForSession(code);
  if (done.error) return authError(done.error);
  return { ok: true, user: userOf(done.data.user) };
}

/** Serverdagi sessiyani yopadi (qurilma rejimida hech narsa qilmaydi) */
export async function signOutRemote(): Promise<void> {
  try {
    await supabase()?.auth.signOut();
  } catch {
    // internet yo'q — sessiya baribir shu telefondan o'chiriladi
  }
}

/** Hisobni butunlay o'chirish: serverda — delete-account funksiyasi; qurilmada — shu yerdagi yozuv */
export async function deleteAccount(email: string): Promise<boolean> {
  const sb = supabase();
  if (!sb) return localDelete(email);
  try {
    const { data } = await sb.auth.getSession();
    if (!data.session) return false;
    const { error } = await sb.functions.invoke('delete-account', { method: 'POST' });
    if (error) return false;
    await sb.auth.signOut({ scope: 'local' });
    return true;
  } catch {
    return false;
  }
}

async function localSignUp(name: string, email: string, password: string): Promise<AuthResult> {
  await wait(600); // tugmadagi yuklanish ko'rinsin
  const all = await load();
  const key = norm(email);
  if (all[key]) return { ok: false, field: 'email', error: tr('Bu email bilan hisob bor — «Kirish»ni bosing') };
  const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const acc: StoredAccount = { name: name.trim(), email: key, salt, hash: salted(salt, password), createdAt: Date.now() };
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify({ ...all, [key]: acc }));
  } catch {
    return { ok: false, error: tr("Saqlab bo'lmadi. Qaytadan urinib ko'ring.") };
  }
  return { ok: true, user: { name: acc.name, email: acc.email } };
}

async function localSignIn(email: string, password: string): Promise<AuthResult> {
  await wait(600);
  const acc = (await load())[norm(email)];
  if (!acc) return { ok: false, field: 'email', error: tr("Bu email bilan hisob topilmadi — ro'yxatdan o'ting") };
  if (salted(acc.salt, password) !== acc.hash) return { ok: false, field: 'password', error: tr("Parol noto'g'ri") };
  return { ok: true, user: { name: acc.name, email: acc.email } };
}

async function localDelete(email: string): Promise<boolean> {
  try {
    const all = await load();
    delete all[norm(email)];
    await AsyncStorage.setItem(KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

/** Parolni tiklash xati — Supabase ulanganda ishlaydi */
export const RESET_AVAILABLE = false;
