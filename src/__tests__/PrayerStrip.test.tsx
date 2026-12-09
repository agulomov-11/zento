import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import PrayerStrip from '../components/PrayerStrip';
import TripPlanSheet from '../components/TripPlanSheet';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { DayPlan } from '../planner';
import { calcTripPrayers } from '../prayer';
import SettingsScreen from '../screens/SettingsScreen';
import { DEFAULT_SETTINGS } from '../settings';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;

const trip: Trip = {
  id: 'p1',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-18',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  arrival: '10:00',
  departure: '18:00',
};

describe('PrayerStrip', () => {
  it('kunning olti vaqti va manbasi', async () => {
    const prayers = {
      key: 'k',
      source: 'aladhan' as const,
      days: { '2027-01-15': ['06:50', '08:27', '13:14', '16:18', '17:59', '19:31'] as const },
    };
    await render(
      <PrayerStrip
        prayers={{ ...prayers, days: { '2027-01-15': [...prayers.days['2027-01-15']] } }}
        city={city('istanbul')}
        day="2027-01-15"
      />,
    );
    expect(screen.getByText('Bomdod')).toBeTruthy();
    expect(screen.getByText('13:14')).toBeTruthy();
    // Manba izohi har kuni ko'rinmaydi — "i" bosilganda
    expect(screen.queryByText(/Internetdan yuklangan/)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Vaqtlar haqida'));
    expect(screen.getByText(/Internetdan yuklangan \(Diyanet usuli\)/)).toBeTruthy();
  });

  it('telefonda hisoblangan bo‘lsa — taxminiy; Samarqandda muslim.uz eslatmasi', async () => {
    const t = { ...trip, destination: 'Samarqand' };
    const p = calcTripPrayers(t, city('samarqand'));
    await render(<PrayerStrip prayers={p} city={city('samarqand')} day="2027-01-15" />);
    expect(screen.getByText('taxminiy')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Vaqtlar haqida'));
    expect(screen.getByText(/Taxminiy: telefonda hisoblangan/)).toBeTruthy();
    expect(screen.getByText(/Rasmiy taqvim — muslim\.uz/)).toBeTruthy();
  });

  it('safardan tashqari kun — hech narsa', async () => {
    await render(<PrayerStrip prayers={calcTripPrayers(trip, city('istanbul'))} city={city('istanbul')} day="2027-02-01" />);
    expect(screen.queryByText('Namoz vaqtlari')).toBeNull();
  });
});

describe('Sozlamalar: namoz vaqtlari', () => {
  it('tugma sozlamani almashtiradi', async () => {
    const onChange = jest.fn();
    await render(
      <SettingsScreen
        settings={DEFAULT_SETTINGS}
        onChange={onChange}
        onBack={() => {}}
        onLogin={() => {}}
        onSignOut={() => {}}
        onDeleteAccount={() => {}}
      />,
    );
    await fireEvent(screen.getByRole('switch'), 'valueChange', true);
    expect(onChange).toHaveBeenCalledWith({ prayers: true });
  });
});

describe('TripPlanSheet: namoz bilan', () => {
  const plan = async (prayers: boolean) => {
    const onApply = jest.fn();
    await render(<TripPlanSheet visible trip={trip} city={city('istanbul')} prayers={prayers} onClose={() => {}} onApply={onApply} />);
    await fireEvent.press(screen.getByText('Keyingi: joylarni tanlash'));
    await fireEvent.press(screen.getByText('Reja tuzish'));
    await fireEvent.press(screen.getByText(/Rejaga qo'shish/));
    return (onApply.mock.calls[0][0] as DayPlan[]).flatMap((d) => d.items.map((i) => [d.date, i.place.id]));
  };

  it('yoqilgan bo‘lsa — rejada namozlar, juma kuni Juma', async () => {
    const items = await plan(true);
    expect(items).toContainEqual(['2027-01-15', 'namoz-juma']);
    expect(items.filter(([, id]) => id === 'namoz-asr').length).toBeGreaterThan(2);
  });

  it('o‘chiq bo‘lsa — namoz yo‘q', async () => {
    const items = await plan(false);
    expect(items.some(([, id]) => id.startsWith('namoz-'))).toBe(false);
  });
});
