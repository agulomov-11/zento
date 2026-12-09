import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import TripPlanSheet from '../components/TripPlanSheet';
import UmraGuide from '../components/UmraGuide';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { Trip } from '../types';
import { MADINA, MAKKA } from '../umra';

const makka = CITIES.find((c) => c.id === 'makka') as City;

const trip: Trip = {
  id: 'u1',
  name: 'Umra',
  destination: 'Makka va Madina',
  startDate: '2027-01-02',
  endDate: '2027-01-09',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  arrival: '13:00',
  departure: '06:10',
};

describe('UmraGuide', () => {
  it('birinchi marta to‘liq, «Tanishib chiqdim»dan keyin — bitta ixcham qator', async () => {
    await render(<UmraGuide start="madina" />);
    expect(screen.getByText(/haj-umra\.gov\.uz yagona portalida/)).toBeTruthy();
    expect(screen.getByText('Umra tartibi')).toBeTruthy();
    expect(screen.getByText(/Zulhulayfa \(Abyar Ali\)/)).toBeTruthy();
    expect(screen.getByText('Meningokokk (ACWY) emlash')).toBeTruthy();
    await fireEvent.press(screen.getByText('Tanishib chiqdim'));
    expect(screen.queryByText('Umra tartibi')).toBeNull();
    expect(screen.queryByText(/haj-umra\.gov\.uz yagona portalida/)).toBeNull();
    expect(screen.getByText('Hujjatlar, ehrom va Umra tartibi')).toBeTruthy();
    // Kerak bo'lsa — yana ochiladi
    await fireEvent.press(screen.getByLabelText("Umra yo'riqnomasi"));
    expect(screen.getByText('Umra tartibi')).toBeTruthy();
    expect(screen.queryByText('Tanishib chiqdim')).toBeNull();
  });
});

describe('TripPlanSheet: Umra', () => {
  it('avval Madina, Madinada 4 kecha — bosqichlar rejaga yoziladi', async () => {
    const onApply = jest.fn();
    await render(<TripPlanSheet visible trip={trip} city={makka} onClose={() => {}} onApply={onApply} />);
    expect(screen.getByText('Madinada: 3 kecha · Makkada: 4 kecha')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Ko'paytirish"));
    expect(screen.getByText('Madinada: 4 kecha · Makkada: 3 kecha')).toBeTruthy();
    await fireEvent.press(screen.getByText('Keyingi: joylarni tanlash'));
    await fireEvent.press(screen.getByText('Reja tuzish'));
    await fireEvent.press(screen.getByText(/Rejaga qo'shish/));
    const patch = onApply.mock.calls[0][1] as Partial<Trip>;
    expect(patch.stops?.map((s) => [s.region, s.nights])).toEqual([
      [MADINA, 4],
      [MAKKA, 3],
    ]);
  });
});
