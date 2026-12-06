/**
 * Supabase mijozi. Kalitlar berilmagan bo'lsa (masalan, testlarda) — null, ilova qurilmadagi rejimda ishlaydi.
 * Sessiya (kirish holati) AsyncStorage'da saqlanadi va o'zi yangilanib turadi.
 */
import './urlPolyfill';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { backend } from './backend';

let client: SupabaseClient | null | undefined;

export function supabase(): SupabaseClient | null {
  if (client === undefined) {
    const cfg = backend();
    client = cfg
      ? createClient(cfg.url, cfg.anonKey, {
          auth: {
            storage: AsyncStorage,
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false,
            // Google/Apple: brauzerdan qaytgan bir martalik kod shu telefondagi kalit bilan almashtiriladi
            flowType: 'pkce',
          },
        })
      : null;
  }
  return client;
}

/** Testlar uchun: mijozni almashtirish (null — server yo'q) */
export function setSupabaseForTests(c: SupabaseClient | null) {
  client = c;
}
