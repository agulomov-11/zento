import { afterEach, describe, expect, it, jest } from '@jest/globals';
import type { SupabaseClient } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import { oauthProviders, signInWithProvider } from '../auth';
import { setSupabaseForTests } from '../supabase';

jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn(), maybeCompleteAuthSession: jest.fn() }));
jest.mock('expo-linking', () => ({ createURL: (path: string) => `zento://${path}` }));

const open = WebBrowser.openAuthSessionAsync as unknown as jest.Mock<(url: string, redirect: string) => Promise<unknown>>;

describe('oauthProviders', () => {
  it('Supabase sozlamasidan: faqat yoqilganlari', async () => {
    const fetcher = jest.fn(async () => new Response(JSON.stringify({ external: { google: true, apple: false, email: true } })));
    const p = await oauthProviders(fetcher as unknown as typeof fetch, { url: 'https://abc.supabase.co', anonKey: 'k' });
    expect(p).toEqual({ google: true, apple: false });
  });

  it("server yo'q — hech biri", async () => {
    expect(await oauthProviders(fetch, null)).toEqual({ google: false, apple: false });
  });
});

describe('signInWithProvider', () => {
  afterEach(() => {
    setSupabaseForTests(null);
    open.mockReset();
  });

  const client = () => {
    const signInWithOAuth = jest.fn<(o: object) => Promise<unknown>>(async () => ({
      data: { url: 'https://abc.supabase.co/auth/v1/authorize?provider=google' },
      error: null,
    }));
    const exchangeCodeForSession = jest.fn(async (code: string) => ({
      data: { user: { email: 'ali@gmail.com', user_metadata: { full_name: 'Ali Valiyev' } }, code },
      error: null,
    }));
    setSupabaseForTests({ auth: { signInWithOAuth, exchangeCodeForSession } } as unknown as SupabaseClient);
    return { signInWithOAuth, exchangeCodeForSession };
  };

  it('brauzerdan kod qaytsa — sessiya ochiladi, ism Google profilidan', async () => {
    const c = client();
    open.mockResolvedValue({ type: 'success', url: 'zento://auth-callback?code=abc123' });
    expect(await signInWithProvider('google')).toEqual({ ok: true, user: { name: 'Ali Valiyev', email: 'ali@gmail.com' } });
    expect(c.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'zento://auth-callback', skipBrowserRedirect: true },
    });
    expect(open).toHaveBeenCalledWith('https://abc.supabase.co/auth/v1/authorize?provider=google', 'zento://auth-callback');
    expect(c.exchangeCodeForSession).toHaveBeenCalledWith('abc123');
  });

  it("oynani yopsa yoki ruxsat bermasa — null (xato ko'rsatilmaydi)", async () => {
    client();
    open.mockResolvedValueOnce({ type: 'cancel' });
    expect(await signInWithProvider('google')).toBeNull();
    open.mockResolvedValueOnce({ type: 'success', url: 'zento://auth-callback?error=access_denied' });
    expect(await signInWithProvider('google')).toBeNull();
    open.mockResolvedValueOnce({ type: 'success', url: 'zento://auth-callback?error=server_error' });
    expect(await signInWithProvider('google')).toMatchObject({ ok: false });
  });
});
