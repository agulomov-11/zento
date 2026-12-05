import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { AppProviders, useChat, useSettings, useTrips } from '../store';
import { Trip } from '../types';

const wrapper = ({ children }: { children: React.ReactNode }) => <AppProviders>{children}</AppProviders>;
const useAll = () => ({ trips: useTrips(), settings: useSettings(), chat: useChat() });

const trip = (id: string, name = 'Sayohat'): Trip => ({
  id,
  name,
  destination: 'Istanbul',
  startDate: '2027-03-12',
  endDate: '2027-03-15',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
});

const stored = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');

async function mount() {
  const view = await renderHook(useAll, { wrapper });
  await waitFor(() => expect(view.result.current.trips.loaded && view.result.current.settings.loaded).toBe(true));
  return view;
}

describe('sayohatlar do‘koni', () => {
  beforeEach(() => AsyncStorage.clear());

  it('qurilmadagi sayohatlarni yuklaydi va yuklanganini qayta yozmaydi', async () => {
    await AsyncStorage.setItem('zento.trips.v1', JSON.stringify([trip('a')]));
    const setItem = jest.spyOn(AsyncStorage, 'setItem');
    setItem.mockClear(); // yuqoridagi tayyorlov yozuvi hisobga olinmasin
    const { result } = await mount();
    expect(result.current.trips.trips.map((t) => t.id)).toEqual(['a']);
    expect(setItem).not.toHaveBeenCalledWith('zento.trips.v1', expect.anything());
  });

  it('qo‘shish, yangilash va o‘chirish qurilmaga saqlanadi', async () => {
    const { result } = await mount();
    await act(() => result.current.trips.upsertTrip(trip('a', 'Birinchi')));
    await act(() => result.current.trips.upsertTrip(trip('b')));
    await act(() => result.current.trips.upsertTrip(trip('a', 'Yangilangan')));
    expect(result.current.trips.getTrip('a')?.name).toBe('Yangilangan');
    expect(result.current.trips.getTrip('a')?.updatedAt).toEqual(expect.any(Number));

    await act(() => result.current.trips.removeTrip('b'));
    expect(result.current.trips.trips.map((t) => t.id)).toEqual(['a']);
    await waitFor(async () => expect((await stored('zento.trips.v1')).map((t: Trip) => t.id)).toEqual(['a']));
  });
});

describe('sozlamalar va hisob', () => {
  beforeEach(() => AsyncStorage.clear());

  it('kirish, mehmon rejimi va chiqish', async () => {
    const { result } = await mount();
    expect(result.current.settings.signedIn).toBe(false);

    await act(() => result.current.settings.continueAsGuest());
    expect(result.current.settings.signedIn).toBe(true);
    expect(result.current.settings.settings.user).toBeNull();

    await act(() => result.current.settings.signIn({ name: 'Ali', email: 'ali@zento.uz' }, true));
    expect(result.current.settings.settings).toMatchObject({ user: { email: 'ali@zento.uz' }, guest: false, name: 'Ali' });

    await act(() => result.current.settings.signOut());
    expect(result.current.settings.signedIn).toBe(false);
    await waitFor(async () => expect((await stored('zento.settings.v1')).user).toBeNull());
  });

  it('AI savollari bugungi kun uchun sanaladi', async () => {
    const { result } = await mount();
    await act(() => result.current.settings.spendAI());
    await act(() => result.current.settings.spendAI());
    expect(result.current.settings.settings.aiUsed).toBe(2);
  });
});

describe('AI suhbati', () => {
  it('xabarlar saqlanadi va tozalanadi', async () => {
    const { result } = await mount();
    await act(() => result.current.chat.setMessages([{ id: '1', role: 'user', text: 'Salom' } as never]));
    expect(result.current.chat.messages).toHaveLength(1);
    await act(() => result.current.chat.clearChat());
    expect(result.current.chat.messages).toHaveLength(0);
  });
});

describe('hook’lar provayder tashqarisida', () => {
  it('tushunarli xato beradi', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useTrips())).rejects.toThrow(/TripsProvider/);
    spy.mockRestore();
  });
});
