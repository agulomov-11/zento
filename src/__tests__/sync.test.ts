import { afterEach, describe, expect, it, jest } from '@jest/globals';
import type { SupabaseClient } from '@supabase/supabase-js';
import { deleteAccount, remoteAccounts, signIn, signUp } from '../auth';
import { setSupabaseForTests } from '../supabase';
import { mergeTrips, pullTrips, Row } from '../sync';
import { Trip } from '../types';

const trip = (id: string, updatedAt: number, name = id): Trip => ({ id, name, createdAt: 1, updatedAt }) as unknown as Trip;
const row = (t: Trip, deleted = false): Row => ({ id: t.id, data: t, deleted });

describe('mergeTrips', () => {
  it("eng yangi holat g'olib; faqat telefonda borlari serverga yuboriladi", () => {
    const local = [trip('a', 10, 'A-tel'), trip('b', 5, 'B-tel'), trip('c', 7)];
    const remote = [row(trip('a', 8, 'A-srv')), row(trip('b', 9, 'B-srv')), row(trip('d', 3))];
    const m = mergeTrips(local, remote, {});
    expect(Object.fromEntries(m.trips.map((t) => [t.id, t.name]))).toEqual({ a: 'A-tel', b: 'B-srv', c: 'c', d: 'd' });
    expect(m.push.map((t) => t.id).sort()).toEqual(['a', 'c']);
    expect(m.erase).toEqual([]);
  });

  it("boshqa qurilmada o'chirilgan sayohat bu yerdan ham o'chadi", () => {
    const m = mergeTrips([trip('a', 5)], [row(trip('a', 9), true)], {});
    expect(m.trips).toEqual([]);
    expect(m.push).toEqual([]);
  });

  it("o'chirilgandan keyin bu telefonda o'zgartirilgan bo'lsa — saqlanib qoladi", () => {
    const m = mergeTrips([trip('a', 12)], [row(trip('a', 9), true)], {});
    expect(m.trips.map((t) => t.id)).toEqual(['a']);
    expect(m.push.map((t) => t.id)).toEqual(['a']);
  });

  it("internet yo'q paytda o'chirilgan sayohat serverdan ham o'chiriladi", () => {
    const m = mergeTrips([], [row(trip('a', 4)), row(trip('b', 20))], { a: 6, b: 6 });
    expect(m.erase).toEqual(['a']);
    // b o'chirilgandan keyin boshqa qurilmada o'zgartirilgan — qaytib keladi
    expect(m.trips.map((t) => t.id)).toEqual(['b']);
  });
});

describe('server hisoblari (Supabase)', () => {
  afterEach(() => setSupabaseForTests(null));

  const fakeClient = (auth: Record<string, unknown>, invoke = jest.fn<(name: string, o: object) => Promise<{ error: null }>>()) =>
    setSupabaseForTests({ auth, functions: { invoke } } as unknown as SupabaseClient);

  it("kirish: ism foydalanuvchi ma'lumotidan; xato parol — tushunarli matn", async () => {
    const signInWithPassword = jest
      .fn<(a: { email: string; password: string }) => Promise<unknown>>()
      .mockResolvedValueOnce({ data: { user: { email: 'ali@zento.uz', user_metadata: { name: 'Ali' } } }, error: null })
      .mockResolvedValueOnce({ data: {}, error: { code: 'invalid_credentials', status: 400, name: 'AuthApiError' } });
    fakeClient({ signInWithPassword });
    expect(remoteAccounts()).toBe(true);
    expect(await signIn(' ALI@zento.uz ', 'secret12')).toEqual({ ok: true, user: { name: 'Ali', email: 'ali@zento.uz' } });
    expect(signInWithPassword.mock.calls[0][0]).toEqual({ email: 'ali@zento.uz', password: 'secret12' });
    expect(await signIn('ali@zento.uz', 'xato')).toEqual({ ok: false, field: 'password', error: "Email yoki parol noto'g'ri" });
  });

  it("ro'yxatdan o'tish: email tasdiqlash yoqilgan bo'lsa — xat haqida xabar; mavjud email — xato", async () => {
    const signUp_ = jest
      .fn<() => Promise<unknown>>()
      .mockResolvedValueOnce({ data: { user: { email: 'a@b.uz', identities: [{}] }, session: null }, error: null })
      .mockResolvedValueOnce({ data: { user: { email: 'a@b.uz', identities: [] }, session: null }, error: null });
    fakeClient({ signUp: signUp_ });
    const first = await signUp('Ali', 'a@b.uz', 'secret12');
    expect(first.ok).toBe(false);
    expect(!first.ok && first.error).toMatch(/Tasdiqlash xati a@b\.uz/);
    expect(await signUp('Ali', 'a@b.uz', 'secret12')).toMatchObject({ ok: false, field: 'email' });
  });

  it("internet yo'q — tushunarli xabar", async () => {
    fakeClient({
      signInWithPassword: async () => ({ data: {}, error: { name: 'AuthRetryableFetchError', status: 0 } }),
    });
    expect(await signIn('a@b.uz', 'secret12')).toMatchObject({ ok: false, error: expect.stringMatching(/Internet/) });
  });

  it("hisobni o'chirish: server funksiyasi chaqiriladi; sessiya bo'lmasa — o'chirilmaydi", async () => {
    const invoke = jest.fn<(name: string, o: object) => Promise<{ error: null }>>().mockResolvedValue({ error: null });
    const signOut = jest.fn(async () => ({ error: null }));
    fakeClient({ getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }), signOut }, invoke);
    expect(await deleteAccount('a@b.uz')).toBe(true);
    expect(invoke).toHaveBeenCalledWith('delete-account', { method: 'POST' });
    expect(signOut).toHaveBeenCalled();

    fakeClient({ getSession: async () => ({ data: { session: null } }) }, invoke);
    expect(await deleteAccount('a@b.uz')).toBe(false);
  });
});

describe('serverdan safarlarni olish', () => {
  afterEach(() => setSupabaseForTests(null));

  it("boshqa qurilma yozgan buzuq safar xavfsiz o'qiladi; mazmuni yo'q yozuv tashlanadi; o'chirilgani belgisi bilan qoladi", async () => {
    const data = [
      { id: 'a', deleted: false, data: { name: 'Turkiya', stops: [{ city: 'istanbul', nights: 3 }, { nights: 2 }], future: 1 } },
      { id: 'b', deleted: false, data: null },
      { id: 'c', deleted: true, data: { id: 'c', createdAt: 5, updatedAt: 9 } },
    ];
    setSupabaseForTests({ from: () => ({ select: async () => ({ data, error: null }) }) } as unknown as SupabaseClient);
    const rows = (await pullTrips())!;
    expect(rows.map((r) => [r.id, r.deleted])).toEqual([
      ['a', false],
      ['c', true],
    ]);
    expect(rows[0].data).toMatchObject({ id: 'a', name: 'Turkiya', activities: [], stops: [{ city: 'istanbul', nights: 3 }], future: 1 });
    expect(rows[1].data.updatedAt).toBe(9);
  });

  it('server xatosi — null (keyingi safar qayta uriniladi)', async () => {
    setSupabaseForTests({ from: () => ({ select: async () => ({ data: null, error: { message: 'x' } }) }) } as unknown as SupabaseClient);
    expect(await pullTrips()).toBeNull();
  });
});
