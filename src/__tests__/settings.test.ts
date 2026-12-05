import { beforeEach, describe, expect, it } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { aiLeft, aiLimit, DEFAULT_SETTINGS, loadSettings } from '../settings';
import { todayISO } from '../utils';

describe('loadSettings', () => {
  beforeEach(() => AsyncStorage.clear());

  it('bo‘sh xotirada standart sozlamalar', async () => {
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('eski sozlamalar standartlar ustiga qo‘shiladi (yangi maydonlar yo‘qolmaydi)', async () => {
    await AsyncStorage.setItem('zento.settings.v1', JSON.stringify({ name: 'Ali' }));
    const s = await loadSettings();
    expect(s.name).toBe('Ali');
    expect(s.currency).toBe(DEFAULT_SETTINGS.currency);
  });

  it('“meni eslab qol” o‘chiq bo‘lsa, qayta ochilganda hisobdan chiqadi', async () => {
    const user = { name: 'Ali', email: 'ali@zento.uz' };
    await AsyncStorage.setItem('zento.settings.v1', JSON.stringify({ user, remember: false }));
    expect((await loadSettings()).user).toBeNull();
    await AsyncStorage.setItem('zento.settings.v1', JSON.stringify({ user, remember: true }));
    expect((await loadSettings()).user).toEqual(user);
  });
});

describe('AI kunlik limit', () => {
  it('bugun ishlatilgani hisobga olinadi, kecha ishlatilgani — yo‘q', () => {
    const limit = aiLimit(DEFAULT_SETTINGS);
    expect(limit).not.toBeNull();
    expect(aiLeft({ ...DEFAULT_SETTINGS, aiDate: todayISO(), aiUsed: 2 })).toBe(limit! - 2);
    expect(aiLeft({ ...DEFAULT_SETTINGS, aiDate: '2000-01-01', aiUsed: 2 })).toBe(limit);
    expect(aiLeft({ ...DEFAULT_SETTINGS, aiDate: todayISO(), aiUsed: 999 })).toBe(0);
  });
});
