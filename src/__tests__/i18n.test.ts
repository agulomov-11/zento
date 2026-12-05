import { afterEach, describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { TRANSIT } from '../destinations/transit';
import { getLang, isLang, setLang, tr } from '../i18n';
import { cityIntro, cityName, countryName, destinationName, placeDesc, placeName, placeTip, tripName } from '../i18n/data';
import { EN } from '../i18n/en';
import { PLACES_EN } from '../i18n/places.en';
import { DEPARTURES } from '../links';

const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

afterEach(() => setLang('uz'));

describe('tr', () => {
  it("o'zbekcha — o'zi, o'zgaruvchilar bilan", () => {
    expect(tr('{n} ta joy', { n: 3 })).toBe('3 ta joy');
  });

  it("inglizchaga o'giradi, yo'q kalitda o'zbekchaga qaytadi", () => {
    setLang('en');
    expect(getLang()).toBe('en');
    expect(tr('Bepul')).toBe(EN.Bepul);
    expect(tr('Hech qachon uchramaydigan matn')).toBe('Hech qachon uchramaydigan matn');
  });

  it("faqat o'zbek va ingliz tillari", () => {
    expect(isLang('uz')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('ru')).toBe(false);
  });
});

describe("lug'at to'liq", () => {
  it("o'zgaruvchilar mos", () => {
    for (const k of Object.keys(EN)) expect([k, vars(EN[k])]).toEqual([k, vars(k)]);
  });

  it("hududlar, transport va uchish shaharlari o'girilgan", () => {
    const keys = new Set<string>();
    CITIES.forEach((c) => c.areas.forEach((a) => keys.add(a)));
    Object.values(TRANSIT).forEach((t) => {
      keys.add(t.card);
      t.tips.forEach((x) => keys.add(x));
      t.links.forEach((l) => keys.add(l.line));
      keys.add(t.fallback.line);
    });
    DEPARTURES.forEach((d) => keys.add(d.name));
    expect([...keys].filter((k) => !(k in EN))).toEqual([]);
  });

  it('har bir joy inglizcha tarjimaga ega', () => {
    for (const c of CITIES) {
      for (const p of c.places) {
        const t = PLACES_EN[p.id];
        expect([p.id, Boolean(t?.[0]), Boolean(t?.[1]) === Boolean(p.desc), Boolean(t?.[2])]).toEqual([p.id, true, true, true]);
      }
    }
  });

  it('joy, shahar va sayohat nomi tanlangan tilda', () => {
    const city = CITIES.find((c) => c.id === 'istanbul')!;
    const place = city.places.find((p) => p.id === 'ist-ayasofya')!;
    const trip = { name: 'Istanbul sayohati', destination: 'Istanbul' };
    expect(placeName(place)).toBe('Ayasofya');
    expect(tripName(trip)).toBe('Istanbul sayohati');
    setLang('en');
    expect(placeName(place)).toBe('Hagia Sophia');
    expect(placeDesc(place)).toMatch(/Justinian/);
    expect(placeTip(place)).toMatch(/queue/i);
    expect(cityName(city)).toBe('Istanbul');
    expect(countryName(city)).toBe('Turkey');
    expect(cityIntro(city)).toMatch(/two continents/);
    expect(destinationName('Samarqand')).toBe('Samarkand');
    expect(tripName(trip)).toBe('Istanbul trip');
    expect(tripName({ name: "Oilaviy ta'til", destination: 'Istanbul' })).toBe("Oilaviy ta'til");
  });
});
