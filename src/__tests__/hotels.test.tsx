import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Linking } from 'react-native';
import HotelCard from '../components/HotelCard';
import { CITIES } from '../destinations/data';
import { BUNDLED_PRICES } from '../destinations/prices';
import { City } from '../destinations/types';
import { airbnbLink, bookingLink, stayPlace } from '../links';
import { hotelStays, tripCost } from '../tripCost';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const base: Trip = {
  id: 't',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-18', // 4 kecha
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 3,
};
const umra: Trip = {
  ...base,
  destination: 'Makka',
  startDate: '2027-02-01',
  endDate: '2027-02-08',
  travelers: 2,
  stops: [
    { city: 'makka', region: 1, nights: 3, hotelArea: 'Masjid an-Nabaviy' },
    { city: 'makka', region: 0, nights: 4, hotelArea: 'Masjid al-Haram' },
  ],
};

describe('mehmonxona narxlari', () => {
  it('har bir shahar hududining narx koeffitsienti va qidiruv nomi bor', () => {
    const missing = CITIES.flatMap((c) => c.areas.filter((a) => !BUNDLED_PRICES.areas[c.id]?.[a]).map((a) => `${c.id}: ${a}`));
    expect(missing).toEqual([]);
  });

  it('hudud narxni o‘zgartiradi; kiritilgan narx taxminiydan ustun', () => {
    const [plain] = hotelStays(base, city('istanbul'));
    expect(plain).toMatchObject({ night: 95, cityNight: 95, nights: 4, manual: false, checkin: '2027-01-14', checkout: '2027-01-18' });
    const [bosfor] = hotelStays({ ...base, hotelArea: 'Bosfor' }, city('istanbul'));
    expect(bosfor.night).toBe(120); // 95 × 1,25 ≈ 118,75 → 120
    const [own] = hotelStays({ ...base, hotelArea: 'Bosfor', hotelPrice: 80 }, city('istanbul'));
    expect(own).toMatchObject({ night: 80, manual: true });
    // 3 kishi → 2 xona
    const c = tripCost({ ...base, hotelPrice: 80 }, city('istanbul'))!;
    expect(c.lines.find((l) => l.key === 'hotel')).toEqual({ key: 'hotel', usd: 80 * 4 * 2, estimate: false });
  });

  it("Umra: ikki mehmonxona — Madina va Makka, o'z sanalari va narxlari bilan", () => {
    const [madina, makka] = hotelStays(umra, city('makka'));
    expect(madina).toMatchObject({ key: 'madina', checkin: '2027-02-01', checkout: '2027-02-04', nights: 3, night: 130 }); // 110 × 1,2
    expect(makka).toMatchObject({ key: 'makka', checkin: '2027-02-04', checkout: '2027-02-08', nights: 4, night: 210 }); // 160 × 1,3
  });
});

describe('bron havolalari', () => {
  it('Booking: hudud, sanalar, kishilar, xonalar va uslub', () => {
    const [stay] = hotelStays({ ...base, hotelArea: 'Eski shahar' }, city('istanbul'));
    expect(stayPlace(stay, city('istanbul'))).toBe('Sultanahmet, Istanbul');
    const url = bookingLink({ stay, city: city('istanbul'), adults: 3, rooms: 2, style: 2 });
    expect(url).toContain('ss=Sultanahmet%2C%20Istanbul');
    expect(url).toContain('checkin=2027-01-14&checkout=2027-01-18');
    expect(url).toContain('group_adults=3&no_rooms=2');
    expect(url).toContain('nflt=class%3D3%3Bclass%3D4');
    expect(bookingLink({ stay, city: city('istanbul'), adults: 1, rooms: 1, style: 1 })).toContain('order=price');
    expect(airbnbLink({ stay, city: city('istanbul'), adults: 3, rooms: 2 })).toContain('adults=3');
  });

  it("Madina — Medina deb qidiriladi; hudud nomi yo'q bo'lsa — shahar", () => {
    const [madina] = hotelStays(umra, city('makka'));
    expect(stayPlace(madina, city('makka'))).toBe('Al Haram, Medina');
    const [plain] = hotelStays(base, city('istanbul'));
    expect(stayPlace(plain, city('istanbul'))).toBe('Istanbul');
  });
});

describe('Mehmonxona kartasi', () => {
  it('Umra: ikkala mehmonxona, Booking ochiladi, Makka narxi kiritiladi', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const onChange = jest.fn();
    await render(<HotelCard trip={umra} city={city('makka')} onChange={onChange} />);
    expect(screen.getByText('Mehmonxonalar')).toBeTruthy();
    expect(screen.getByText('Madina · Masjid an-Nabaviy')).toBeTruthy();
    expect(screen.getByText('Makka · Masjid al-Haram')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Booking.com')[1]);
    expect(open).toHaveBeenCalledWith(expect.stringContaining('ss=Al%20Haram%2C%20Mecca'));
    await fireEvent.press(screen.getAllByLabelText('Mehmonxona narxini kiritish')[1]);
    await fireEvent.changeText(screen.getByPlaceholderText('210'), '150');
    await act(async () => fireEvent.press(screen.getByText('Saqlash')));
    const saved = onChange.mock.calls.at(-1)![0] as Trip;
    expect(saved.stops![1].hotelPrice).toBe(150);
    expect(saved.stops![0].hotelPrice).toBeUndefined();
  });
});
