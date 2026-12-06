import AsyncStorage from '@react-native-async-storage/async-storage';
import { sha256 } from './sha256';
import { tr } from './i18n';

/*
 * Hisob (sinov bosqichi): hisoblar shu telefonda saqlanadi, parol ochiq holda emas — tuz + SHA-256.
 * Supabase ulanganda shu fayldagi `signUp` / `signIn` / `resetPassword` Supabase Auth'ga almashtiriladi,
 * ekranlar o'zgarmaydi.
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

export async function signUp(name: string, email: string, password: string): Promise<AuthResult> {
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

export async function signIn(email: string, password: string): Promise<AuthResult> {
  await wait(600);
  const acc = (await load())[norm(email)];
  if (!acc) return { ok: false, field: 'email', error: tr("Bu email bilan hisob topilmadi — ro'yxatdan o'ting") };
  if (salted(acc.salt, password) !== acc.hash) return { ok: false, field: 'password', error: tr("Parol noto'g'ri") };
  return { ok: true, user: { name: acc.name, email: acc.email } };
}

/** Hisobni o'chirish: shu telefondagi hisob yozuvi o'chadi (Supabase ulanganda — serverdagi ham) */
export async function deleteAccount(email: string): Promise<boolean> {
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
