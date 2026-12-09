import { afterEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import prices from '../../data/prices.json';
import TripCostCard, { ago } from '../components/TripCostCard';
import { currencyInfo, formatPrice, setRates } from '../currency';
import { CITIES } from '../destinations/data';
import { BUNDLED_PRICES, cityPrices, parsePriceTable, setPriceTable } from '../destinations/prices';
import { City } from '../destinations/types';
import { canCheckFlight, checkFlight, flightCheckDue } from '../flightRefresh';
import { Flight, FlightResult, sampleFlights } from '../flights';
import { fetchPriceTable, fetchRates, loadLive, parseCbu, parseErApi, saveLive } from '../live';
import { tripCost } from '../tripCost';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const trip: Trip = {
  id: 't',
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
};
const json = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response);
const CBU = [
  { Ccy: 'EUR', Rate: '13300.10', Nominal: '1', Date: '08.12.2026' },
  { Ccy: 'USD', Rate: '12650.50', Nominal: '1', Date: '08.12.2026' },
  { Ccy: 'RUB', Rate: '158.15', Nominal: '1', Date: '08.12.2026' },
];

afterEach(() => {
  setRates(null);
  setPriceTable(null);
});

describe('narx jadvali (data/prices.json)', () => {
  it('ilovadagi fayl yaroqli va bazadagi har bir shaharning narxi bor', () => {
    expect(parsePriceTable(prices)).not.toBeNull();
    const missing = CITIES.filter((c) => !BUNDLED_PRICES.cities[c.id]).map((c) => c.id);
    expect(missing).toEqual([]);
    for (const c of Object.values(BUNDLED_PRICES.cities)) expect(BUNDLED_PRICES.countries[c.country]).toBeTruthy();
  });

  it("yuklab olingan jadval: noto'g'ri yozuvlar tashlanadi, yo'q shaharlar ilovadagidan", () => {
    const t = parsePriceTable(
      {
        updated: '2027-01-01',
        cities: {
          istanbul: { hotel: [50, 100, 230], food: [20, 40, 80], transport: 5, airportTaxi: 35, country: 'tr' },
          dubai: { hotel: [60, -1, 320], food: [25, 50, 110], transport: 8, airportTaxi: 30, country: 'ae' },
        },
        countries: { tr: { visa: 20, insurance: true, note: 'Yangi' } },
      },
      BUNDLED_PRICES,
    )!;
    expect(t.cities.istanbul.hotel[1]).toBe(100);
    expect(t.cities.dubai).toEqual(BUNDLED_PRICES.cities.dubai);
    expect(t.countries.tr.visa).toBe(20);
    expect(t.countries.ae).toEqual(BUNDLED_PRICES.countries.ae);
    expect(parsePriceTable({ cities: {} })).toBeNull();
    expect(parsePriceTable('oops')).toBeNull();

    setPriceTable(t);
    expect(cityPrices('istanbul').hotel[1]).toBe(100);
    const c = tripCost(trip, city('istanbul'))!;
    expect(c.lines.find((l) => l.key === 'hotel')!.usd).toBe(100 * 4);
    expect(c.visaEach).toBe(20);
  });

  it('internetdan: GitHub, ochilmasa — CDN', async () => {
    const urls: string[] = [];
    const fetcher = (url: string) => {
      urls.push(url);
      return url.includes('raw.githubusercontent')
        ? Promise.reject(new Error('offline'))
        : json({ ...prices, updated: '2027-02-01', insurancePerDay: 2 });
    };
    const t = await fetchPriceTable(fetcher);
    expect(urls).toHaveLength(2);
    expect(t?.updated).toBe('2027-02-01');
    expect(t?.insurancePerDay).toBe(2);
  });
});

describe('valyuta kursi', () => {
  it("Markaziy bank javobidan so'm va rubl", () => {
    const r = parseCbu(CBU)!;
    expect(r.uzs).toBe(12650.5);
    expect(r.rub).toBeCloseTo(79.99, 2);
    expect(r.date).toBe('2026-12-08');
    expect(parseCbu([{ Ccy: 'USD', Rate: 'abc' }])).toBeNull();
    expect(
      parseCbu([
        { Ccy: 'USD', Rate: '1', Nominal: '1' },
        { Ccy: 'RUB', Rate: '1', Nominal: '1' },
      ]),
    ).toBeNull(); // aql bovar qilmaydi
  });

  it('Markaziy bank ochilmasa — zaxira manba', async () => {
    const fetcher = (url: string) =>
      url.includes('cbu.uz') ? json(null, false) : json({ rates: { UZS: 12600, RUB: 81 }, time_last_update_unix: 1796688000 });
    expect(await fetchRates(fetcher)).toEqual({ uzs: 12600, rub: 81, date: '2026-12-08' });
    expect(parseErApi({ rates: { UZS: 0 } })).toBeNull();
  });

  it('yangi kurs narxlarda darhol ko‘rinadi', () => {
    expect(formatPrice(10, "so'm")).toBe("~127 000 so'm");
    setRates({ uzs: 12650.5, rub: 80, date: '2026-12-08' });
    expect(formatPrice(10, "so'm")).toBe("~127 000 so'm");
    expect(formatPrice(100, "so'm")).toBe("~1 265 000 so'm");
    expect(currencyInfo('RUB').perUsd).toBe(80);
    setRates(null);
    expect(currencyInfo('RUB').perUsd).toBe(82);
  });

  it('qurilmada saqlanadi; ilovaga yangiroq jadval kelsa — eski saqlangani ishlatilmaydi', async () => {
    const rates = { uzs: 12650, rub: 80, date: '2026-12-08', at: 1 };
    await saveLive({ rates, prices: { table: { ...BUNDLED_PRICES, updated: '2027-03-01' }, at: 2 } });
    expect(await loadLive()).toEqual({ rates, prices: { table: expect.objectContaining({ updated: '2027-03-01' }), at: 2 } });
    await saveLive({ rates, prices: { table: { ...BUNDLED_PRICES, updated: '2020-01-01' }, at: 2 } });
    expect(await loadLive()).toEqual({ rates });
    await AsyncStorage.clear();
  });
});

describe('aviabilet narxini yangilash', () => {
  const istanbul = city('istanbul');
  const today = '2027-01-01';
  const flights = (): Flight[] =>
    sampleFlights({ from: 'TAS', city: istanbul, depart: trip.startDate, ret: trip.endDate }).map((f, i) => ({
      ...f,
      id: `TK${370 + i}-${trip.startDate}T10:00`,
      price: 300 + i * 50,
    }));
  const search =
    (list: Flight[], sample = false) =>
    () =>
      Promise.resolve<FlightResult>({ flights: list, sample });

  it("qo'lda kiritilgan, o'tib ketgan va uchish shahrining o'zidagi safarlar tekshirilmaydi", () => {
    expect(canCheckFlight(trip, istanbul, 'TAS', today)).toBe(true);
    expect(canCheckFlight({ ...trip, flightPrice: 400, flightSource: 'manual' }, istanbul, 'TAS', today)).toBe(false);
    expect(canCheckFlight({ ...trip, flightPrice: 400 }, istanbul, 'TAS', today)).toBe(false); // eski safar, manbasi noma'lum
    expect(canCheckFlight({ ...trip, flightPrice: 400, flightSource: 'picked' }, istanbul, 'TAS', today)).toBe(true);
    expect(canCheckFlight(trip, istanbul, 'TAS', '2027-01-14')).toBe(false);
    expect(canCheckFlight(trip, istanbul, 'IST', today)).toBe(false);
    expect(flightCheckDue({ ...trip, flightCheckedAt: 1000 }, 500, 'TAS', 1400)).toBe(false);
    expect(flightCheckDue({ ...trip, flightCheckedAt: 1000 }, 500, 'TAS', 1600)).toBe(true);
    // Sozlamada uchish aeroporti o'zgardi — darhol
    expect(flightCheckDue({ ...trip, flightCheckedAt: 1000, flightFrom: 'TAS' }, 500, 'SKD', 1400)).toBe(true);
  });

  it('reys tanlanmagan — eng arzon reys narxi', async () => {
    const p = await checkFlight(trip, istanbul, 'TAS', search(flights()), 99);
    expect(p).toEqual({
      flightCheckedAt: 99,
      flightFrom: 'TAS',
      flightPrice: 300,
      flightSource: 'auto',
      flightId: undefined,
      flightLink: flights()[0].link,
    });
  });

  it('tanlangan reys — o‘sha reysning yangi narxi; sanalar o‘zgargan bo‘lsa — eng arzoni', async () => {
    const list = flights();
    const picked = { ...trip, flightPrice: 330, flightSource: 'picked' as const, flightId: list[1].id };
    expect(await checkFlight(picked, istanbul, 'TAS', search(list), 5)).toEqual({
      flightCheckedAt: 5,
      flightFrom: 'TAS',
      flightPrice: 350,
      flightLink: list[1].link,
    });
    // Reys keshda yo'q, sanalar o'sha — narx qoladi
    expect(await checkFlight(picked, istanbul, 'TAS', search([list[0]]), 5)).toEqual({ flightCheckedAt: 5, flightFrom: 'TAS' });
    // Boshqa aeroportdan tanlangan reys — endi shu aeroportdan eng arzoni
    expect(await checkFlight({ ...picked, flightFrom: 'SKD' }, istanbul, 'TAS', search([list[0]]), 5)).toMatchObject({
      flightPrice: 300,
      flightSource: 'auto',
    });
    const moved = { ...picked, startDate: '2027-01-20', endDate: '2027-01-24' };
    expect(await checkFlight(moved, istanbul, 'TAS', search([list[0]]), 5)).toMatchObject({ flightPrice: 300, flightSource: 'auto' });
  });

  it('server javob bermasa (namuna reyslar) — hech narsa o‘zgarmaydi', async () => {
    expect(await checkFlight(trip, istanbul, 'TAS', search(flights(), true))).toBeNull();
  });
});

describe('Safar narxi kartasi', () => {
  it("aviabilet manbasi va yangilanish vaqti ko'rinadi; qo'lda kiritilgan narx belgilanadi", async () => {
    const onChange = jest.fn();
    const t = { ...trip, flightPrice: 300, flightSource: 'auto' as const, flightCheckedAt: Date.now() - 5 * 60_000 };
    await render(<TripCostCard trip={t} city={city('istanbul')} onChange={onChange} />);
    // Reys narxi vaqti aviabilet qatorida; pastki qatorda kurs va jadval vaqti (testda internet yo'q)
    expect(screen.getByText(/eng arzon reys · 5 daqiqa oldin/)).toBeTruthy();
    expect(screen.getByText(/internetdan hali olinmadi/)).toBeTruthy();
    expect(screen.getByLabelText('Narxlarni yangilash')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Aviabilet narxini kiritish'));
    await fireEvent.changeText(screen.getByPlaceholderText('0'), '410');
    await act(async () => fireEvent.press(screen.getByText('Saqlash')));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ flightPrice: 410, flightSource: 'manual', flightId: undefined, flightCheckedAt: undefined }),
    );
  });

  it('nisbiy vaqt', () => {
    expect(ago(1000, 1000 + 20_000)).toBe('hozirgina');
    expect(ago(0, 3 * 3600_000)).toBe('3 soat oldin');
    expect(ago(0, 2 * 86400_000)).toBe('2 kun oldin');
  });
});
