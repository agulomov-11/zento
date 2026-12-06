import { describe, expect, it, jest } from '@jest/globals';
import { normalize } from '../../supabase/functions/_shared/flights';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { backend } from '../backend';
import { CITY_TZ, Fetcher, sampleFlights, searchFlights, searchLink } from '../flights';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;

describe('normalize (server)', () => {
  it("qo'nish vaqti — manzil shahri soatida, qaytish — o'z soatida", () => {
    const f = normalize(
      {
        price: 412.6,
        airline: 'HY',
        flight_number: 271,
        departure_at: '2027-05-03T08:40:00+05:00',
        return_at: '2027-05-07T19:30:00+03:00',
        transfers: 0,
        return_transfers: 1,
        duration_to: 330,
        duration_back: 420,
        link: '/search/TAS0305IST07051?t=abc',
      },
      'Europe/Istanbul',
      'Asia/Tashkent',
      'm123',
    );
    expect(f).not.toBeNull();
    // 08:40 (+5) + 5:30 = 14:10 Toshkent = 12:10 Istanbul
    expect(f?.out).toEqual({ depart: '2027-05-03T08:40', arrive: '2027-05-03T12:10', minutes: 330, transfers: 0 });
    // 19:30 (+3) + 7:00 = 02:30 (+3) keyingi kun = 04:30 Toshkent
    expect(f?.back).toEqual({ depart: '2027-05-07T19:30', arrive: '2027-05-08T04:30', minutes: 420, transfers: 1 });
    expect(f?.price).toBe(413);
    expect(f?.link).toBe('https://www.aviasales.com/search/TAS0305IST07051?t=abc&marker=m123');
  });

  it("narxi yoki davomiyligi yo'q yozuv tashlanadi", () => {
    const base = { airline: 'TK', flight_number: 1, departure_at: '2027-05-03T08:40:00+05:00', transfers: 0, link: '/x' };
    expect(normalize({ ...base, price: 0, duration_to: 100 }, 'Europe/Istanbul', 'Asia/Tashkent', '')).toBeNull();
    expect(normalize({ ...base, price: 100 }, 'Europe/Istanbul', 'Asia/Tashkent', '')).toBeNull();
  });
});

describe('namuna reyslar', () => {
  it('har bir shahar uchun vaqt mintaqasi bor', () => {
    for (const c of CITIES) expect([c.id, !!CITY_TZ[c.id]]).toEqual([c.id, true]);
  });

  it('bir xil so‘rovga bir xil natija, narx bo‘yicha saralangan, sanalar to‘g‘ri', () => {
    const q = { from: 'TAS', city: city('istanbul'), depart: '2027-05-03', ret: '2027-05-07' };
    const a = sampleFlights(q);
    expect(a.length).toBeGreaterThan(2);
    expect(sampleFlights(q)).toEqual(a);
    expect(a.map((f) => f.price)).toEqual([...a.map((f) => f.price)].sort((x, y) => x - y));
    for (const f of a) {
      expect(f.out.depart.slice(0, 10)).toBe('2027-05-03');
      expect(f.back?.depart.slice(0, 10)).toBe('2027-05-07');
      expect(f.out.arrive > f.out.depart).toBe(true);
      // Hamkor raqami bilan: sotuvdan ulush
      expect(f.link).toBe('https://www.aviasales.com/search/TAS0305IST07051?marker=817778');
    }
  });

  it("uchish shahrining o'ziga reys yo'q", () => {
    expect(sampleFlights({ from: 'SKD', city: city('samarqand'), depart: '2027-05-03', ret: '2027-05-05' })).toEqual([]);
  });
});

describe('searchFlights', () => {
  const q = { from: 'TAS', city: city('dubai'), depart: '2027-05-03', ret: '2027-05-07' };

  it('server sozlanmagan — namuna', async () => {
    const fetcher = jest.fn<Fetcher>();
    const r = await searchFlights(q, fetcher, null);
    expect(r.sample).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("server bor — undan oladi; xato bo'lsa namunaga qaytadi", async () => {
    const cfg = { url: 'https://abc.supabase.co', anonKey: 'anon' };
    const flight = sampleFlights(q)[0];
    const ok = jest.fn<Fetcher>().mockResolvedValue(new Response(JSON.stringify({ flights: [flight] }), { status: 200 }));
    const r = await searchFlights(q, ok, cfg);
    expect(r).toEqual({ flights: [flight], sample: false });
    const url = String(ok.mock.calls[0][0]);
    expect(url).toContain('https://abc.supabase.co/functions/v1/flights?');
    expect(url).toContain('destination=DXB');
    expect(url).toContain('tz=Asia%2FDubai');

    // Server ishlayapti, lekin narx yo'q — namuna emas, bo'sh ro'yxat
    const empty = jest.fn<Fetcher>().mockResolvedValue(new Response(JSON.stringify({ flights: [] }), { status: 200 }));
    expect(await searchFlights(q, empty, cfg)).toEqual({ flights: [], sample: false });

    const bad = jest.fn<Fetcher>().mockRejectedValue(new Error('offline'));
    expect((await searchFlights(q, bad, cfg)).sample).toBe(true);
  });
});

describe('searchLink', () => {
  it('Aviasales qidiruvi — sanalar va hamkor raqami bilan', () => {
    expect(searchLink('TAS', 'SKD', '2027-01-05', '2027-01-09')).toBe('https://www.aviasales.com/search/TAS0501SKD09011?marker=817778');
  });
});

describe('backend', () => {
  it("kalitlar berilmagan bo'lsa server o'chiq", () => {
    // Testda kalitlar berilmagan — server o'chiq
    expect(backend()).toBeNull();
  });
});
