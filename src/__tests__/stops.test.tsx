import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import TripForm from '../components/TripForm';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { tripDocs } from '../overview';
import { calcTripPrayers } from '../prayer';
import { fitStops, isMultiCity, routeLabel, stopRanges, stopTitle, tripCities, tripCity, tripStops } from '../stops';
import { hotelStays, tripCost } from '../tripCost';
import { sanitizeTrip, sanitizeTrips } from '../tripSchema';
import { Stop, Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;

const base: Trip = {
  id: 't',
  name: 'Turkiya',
  destination: 'Istanbul',
  startDate: '2027-03-01',
  endDate: '2027-03-08', // 7 kecha
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 2,
};
const multi: Trip = {
  ...base,
  stops: [
    { city: 'istanbul', nights: 4, hotelArea: 'Eski shahar' },
    { city: 'antalya', nights: 3 },
  ],
};

describe('bosqichlar: umumiy model', () => {
  it('bosqichsiz (eski) safar — bitta bosqich: manzil shahri, butun muddat, hudud va narx bilan', () => {
    const old = { ...base, hotelArea: 'Bosfor', hotelPrice: 90 };
    expect(tripCity(old)?.id).toBe('istanbul');
    expect(tripStops(old, tripCity(old))).toEqual([{ city: 'istanbul', nights: 7, hotelArea: 'Bosfor', hotelPrice: 90 }]);
    expect(isMultiCity(old)).toBe(false);
    expect(routeLabel(old)).toBe('Istanbul');
    expect(tripCities(old).map((c) => c.id)).toEqual(['istanbul']);
  });

  it('ko‘p shaharli safar: asosiy shahar — birinchi bosqich, sanalar ketma-ket, o‘tish kuni ikkalasida', () => {
    const t = { ...multi, destination: 'Antalya' };
    expect(tripCity(t)?.id).toBe('istanbul');
    expect(isMultiCity(t)).toBe(true);
    expect(routeLabel(t)).toBe('Istanbul → Antalya');
    expect(stopRanges(t).map((r) => [r.index, r.city, r.start, r.end])).toEqual([
      [0, 'istanbul', '2027-03-01', '2027-03-05'],
      [1, 'antalya', '2027-03-05', '2027-03-08'],
    ]);
  });

  it('bazada yo‘q shahar (yangi versiyada qo‘shilgan) — manzil bo‘yicha topiladi, nomi id bilan', () => {
    const t = { ...base, stops: [{ city: 'kapadokiya', nights: 7 }] };
    expect(tripCity(t)?.id).toBe('istanbul');
    expect(stopTitle({ city: 'kapadokiya' })).toBe('kapadokiya');
  });

  it('Umra: Madina va Makka bitta shahar, nomlari alohida', () => {
    const t = {
      ...base,
      destination: 'Makka',
      stops: [
        { city: 'makka', region: 1, nights: 3 },
        { city: 'makka', region: 0, nights: 4 },
      ],
    };
    expect(isMultiCity(t)).toBe(false);
    expect(routeLabel(t)).toBe('Madina → Makka');
    expect(tripCities(t).map((c) => c.id)).toEqual(['makka']);
  });

  it('sanalar o‘zgarganda kechalar nisbat bilan moslanadi, har bosqichga kamida bitta kecha', () => {
    const s: Stop[] = [
      { city: 'istanbul', nights: 4 },
      { city: 'antalya', nights: 3 },
    ];
    expect(fitStops(s, 7)).toEqual(s);
    expect(fitStops(s, 14)!.map((x) => x.nights)).toEqual([8, 6]);
    expect(fitStops(s, 3)!.map((x) => x.nights)).toEqual([2, 1]);
    expect(fitStops(s, 2)!.map((x) => x.nights)).toEqual([1, 1]);
    // Kecha bosqichlardan kam — oxirgilari tushib qoladi; kechasiz safarga bosqich yo'q
    expect(fitStops([...s, { city: 'dubai', nights: 1 }], 2)!.map((x) => x.city)).toEqual(['istanbul', 'antalya']);
    expect(fitStops(s, 0)).toBeUndefined();
    expect(fitStops(undefined, 5)).toBeUndefined();
    // Boshqa maydonlar saqlanadi
    expect(fitStops([{ city: 'makka', region: 1, nights: 2, hotelArea: 'Masjid an-Nabaviy' }], 5)).toEqual([
      { city: 'makka', region: 1, nights: 5, hotelArea: 'Masjid an-Nabaviy' },
    ]);
  });
});

describe('ko‘p shaharli safarda har bosqich o‘z shahri bilan', () => {
  it('mehmonxonalar: har bosqichga o‘z shahri, narx jadvali va sanalari', () => {
    const stays = hotelStays(multi, city('istanbul'));
    expect(stays.map((s) => [s.city.id, s.key, s.checkin, s.checkout, s.nights])).toEqual([
      ['istanbul', 'istanbul', '2027-03-01', '2027-03-05', 4],
      ['antalya', 'antalya', '2027-03-05', '2027-03-08', 3],
    ]);
  });

  it('viza har davlat uchun qo‘shiladi; bir xil davlat (Shengen) — bitta viza', () => {
    const turkey = tripCost(multi, city('istanbul'))!;
    expect(turkey.visaEach).toBe(0);
    const withDubai = tripCost({ ...multi, stops: [multi.stops![0], { city: 'dubai', nights: 3 }] }, city('istanbul'))!;
    expect(withDubai.visaEach).toBe(100);
    expect(withDubai.docsNote).toBe('Turistik viza');
    const europe = tripCost(
      {
        ...base,
        destination: 'Parij',
        stops: [
          { city: 'parij', nights: 4 },
          { city: 'rim', nights: 3 },
        ],
      },
      city('parij'),
    )!;
    expect(europe.visaEach).toBe(125);
  });

  it('hujjatlar: har davlatga o‘z vizasi, birinchisi eski "visa" kaliti bilan; O‘zbekiston ichida — faqat nusxalar', () => {
    const docs = tripDocs({ ...multi, stops: [multi.stops![0], { city: 'dubai', nights: 3 }] }, city('istanbul'));
    expect(docs.map((d) => d.id)).toEqual(['passport', 'visa', 'visa-ae', 'insurance', 'copies']);
    expect(docs[1].title).toMatch(/^Viza kerak emas · /);
    expect(docs[2].title).toMatch(/^Viza · /);
    const uz = {
      ...base,
      destination: 'Samarqand',
      stops: [
        { city: 'samarqand', nights: 4 },
        { city: 'buxoro', nights: 3 },
      ],
    };
    expect(tripDocs(uz, city('samarqand')).map((d) => d.id)).toEqual(['copies']);
  });

  it('namoz vaqtlari o‘sha kuni turgan shahar uchun', () => {
    const t = {
      ...base,
      stops: [
        { city: 'istanbul', nights: 4 },
        { city: 'dubai', nights: 3 },
      ],
    };
    const p = calcTripPrayers(t, city('istanbul'));
    const single = calcTripPrayers(base, city('istanbul'));
    expect(p.days['2027-03-02']).toEqual(single.days['2027-03-02']);
    expect(p.days['2027-03-06']).not.toEqual(single.days['2027-03-06']);
    expect(p.key).not.toBe(single.key);
  });
});

describe('safar ma’lumotini xavfsiz o‘qish (xotira va server)', () => {
  it('yetishmagan maydonlar to‘ldiriladi, noto‘g‘ri bosqichlar tashlanadi, noma’lum maydonlar saqlanadi', () => {
    const t = sanitizeTrip({
      id: 'x',
      destination: 'Istanbul',
      startDate: '2027-03-01',
      stops: [{ city: 'istanbul', nights: 3.4, hotelPrice: -5 }, { nights: 2 }, null, { city: 'antalya', nights: 'uch' }],
      travelers: 'ikki',
      checked: ['book:flight', 5],
      future: { legs: 2 },
    })!;
    expect(t).toMatchObject({
      id: 'x',
      name: '',
      endDate: '2027-03-01',
      budget: 0,
      currency: 'UZS',
      activities: [],
      expenses: [],
      packing: [],
      createdAt: 0,
      stops: [{ city: 'istanbul', nights: 3 }],
      checked: ['book:flight'],
      future: { legs: 2 },
    });
    expect(t.stops![0]).not.toHaveProperty('hotelPrice');
    expect(t).not.toHaveProperty('travelers');
  });

  it('bosqich qolmasa — bosqichsiz safar; id yo‘q yozuv tashlanadi; takror id — birinchisi', () => {
    expect(sanitizeTrip({ id: 'y', stops: [{ city: '' }] })).not.toHaveProperty('stops');
    expect(sanitizeTrip({ name: 'id yo‘q' })).toBeNull();
    expect(sanitizeTrip('buzuq')).toBeNull();
    expect(sanitizeTrips([{ id: 'a', name: '1' }, { id: 'a', name: '2' }, 7, { id: 'b' }]).map((t) => [t.id, t.name])).toEqual([
      ['a', '1'],
      ['b', ''],
    ]);
    expect(sanitizeTrips({ not: 'array' })).toEqual([]);
  });

  it('to‘g‘ri safar o‘zgarmaydi', () => {
    expect(sanitizeTrip(multi)).toEqual(multi);
  });
});

describe('safar tahririda bosqichlar', () => {
  const trip: Trip = {
    ...multi,
    hotelPrice: 80,
    flightPrice: 300,
    flightSource: 'picked',
    flightId: 'f1',
  };

  it('manzil bosqichlardagi boshqa shaharga o‘zgarsa — bosqichlar va reys qoladi', async () => {
    const onSave = jest.fn();
    await render(<TripForm visible initial={trip} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Masalan: Istanbul'), 'Antalya');
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ stops: trip.stops, flightPrice: 300, flightId: 'f1' }));
  });

  it('manzil butunlay boshqa shaharga o‘zgarsa — eski bosqichlar, mehmonxona va reys narxi tozalanadi', async () => {
    const onSave = jest.fn();
    await render(<TripForm visible initial={trip} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Masalan: Istanbul'), 'Dubai');
    await fireEvent.press(screen.getByText('Saqlash'));
    const saved = onSave.mock.calls[0][0] as Trip;
    expect(saved.destination).toBe('Dubai');
    expect(saved.stops).toBeUndefined();
    expect(saved.hotelPrice).toBeUndefined();
    expect(saved.flightPrice).toBeUndefined();
    expect(saved.flightId).toBeUndefined();
    expect(tripCity(saved)?.id).toBe('dubai');
  });
});
