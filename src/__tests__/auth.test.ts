import { beforeEach, describe, expect, it } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteAccount, emailError, isEmail, nameError, passwordError, signIn, signUp } from '../auth';

describe('validatsiya', () => {
  it('email', () => {
    expect(isEmail('ali@zento.uz')).toBe(true);
    expect(isEmail('ali@zento')).toBe(false);
    expect(emailError('')).toBe('Emailingizni yozing');
    expect(emailError('xato')).toBe("Email noto'g'ri ko'rinadi");
    expect(emailError(' ali@zento.uz ')).toBeNull();
  });

  it('parol va ism', () => {
    expect(passwordError('')).toBe('Parolni yozing');
    expect(passwordError('12345')).toMatch(/Kamida 6/);
    expect(passwordError('123456')).toBeNull();
    expect(nameError(' A ')).toBe('Ismingizni yozing');
    expect(nameError('Ali')).toBeNull();
  });
});

describe('signUp / signIn', () => {
  beforeEach(() => AsyncStorage.clear());

  it('ro‘yxatdan o‘tib, keyin kira oladi (email katta-kichik harfga bog‘liq emas)', async () => {
    const up = await signUp(' Ali ', 'Ali@Zento.uz', 'secret12');
    expect(up).toEqual({ ok: true, user: { name: 'Ali', email: 'ali@zento.uz' } });
    const inn = await signIn('ALI@zento.uz', 'secret12');
    expect(inn).toEqual({ ok: true, user: { name: 'Ali', email: 'ali@zento.uz' } });
  });

  it("o'chirilgan hisob bilan kirib bo'lmaydi, boshqa hisoblar qoladi", async () => {
    await signUp('Ali', 'ali@zento.uz', 'secret12');
    await signUp('Vali', 'vali@zento.uz', 'secret34');
    expect(await deleteAccount('ALI@zento.uz')).toBe(true);
    expect((await signIn('ali@zento.uz', 'secret12')).ok).toBe(false);
    expect((await signIn('vali@zento.uz', 'secret34')).ok).toBe(true);
  });

  it('parol ochiq holda saqlanmaydi', async () => {
    await signUp('Ali', 'ali@zento.uz', 'secret12');
    const raw = (await AsyncStorage.getItem('zento.accounts.v1')) ?? '';
    expect(raw).not.toContain('secret12');
    expect(raw).toMatch(/"hash":"[0-9a-f]{64}"/);
  });

  it('xatolar to‘g‘ri maydonga tegishli', async () => {
    await signUp('Ali', 'ali@zento.uz', 'secret12');
    expect(await signUp('Vali', 'ali@zento.uz', 'boshqa12')).toMatchObject({ ok: false, field: 'email' });
    expect(await signIn('ali@zento.uz', 'notogri')).toMatchObject({ ok: false, field: 'password' });
    expect(await signIn('yoq@zento.uz', 'secret12')).toMatchObject({ ok: false, field: 'email' });
  });
});
