import { afterEach, describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { TRANSIT } from '../destinations/transit';
import { cityIntro, cityName, countryName, placeDesc, placeName, placeTip } from '../i18n/data';
import { EN } from '../i18n/en';
import { getLang, setLang, tr } from '../i18n';
import { PLACES_EN } from '../i18n/places.en';
import { PLACES_RU } from '../i18n/places.ru';
import { RU } from '../i18n/ru';
import { toCyrillic } from '../i18n/translit';
import { DEPARTURES } from '../links';

const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');

afterEach(() => setLang('uz'));

describe('toCyrillic', () => {
  it.each([
    ["Yo'nalish reja tayyor bo'lgach ochiladi", 'Йўналиш режа тайёр бўлгач очилади'],
    ["Sho'rva va ma'lumot", 'Шўрва ва маълумот'],
    ["SAYOHAT RO'YXATI", 'САЁҲАТ РЎЙХАТИ'],
    ["qit'a, G'ijduvon, yo'l", 'қитъа, Ғиждувон, йўл'],
    ['Ekskursiya va choy', 'Экскурсия ва чой'],
  ])('%s', (uz: string, cyr: string) => expect(toCyrillic(uz)).toBe(cyr));

  it('brend nomi lotincha qoladi', () => {
    expect(toCyrillic("Zento'dan yana taklif")).toBe("Zento'дан яна таклиф");
    expect(toCyrillic('Zento AI')).toBe('Zento АИ');
  });

  it("o'zgaruvchilar va havolalarni o'zgartirmaydi", () => {
    expect(toCyrillic('{n} ta joy')).toBe('{n} та жой');
    expect(toCyrillic('https://example.com sayt')).toBe('https://example.com сайт');
  });
});

describe('tr', () => {
  it("o'zbekcha — o'zi, o'zgaruvchilar bilan", () => {
    expect(tr('{n} ta joy', { n: 3 })).toBe('3 ta joy');
  });

  it("rus va ingliz tiliga o'giradi, yo'q kalitda o'zbekchaga qaytadi", () => {
    setLang('ru');
    expect(getLang()).toBe('ru');
    expect(tr('Bepul')).toBe(RU.Bepul);
    expect(tr('Hech qachon uchramaydigan matn')).toBe('Hech qachon uchramaydigan matn');
    setLang('en');
    expect(tr('Bepul')).toBe(EN.Bepul);
  });

  it('kirillda matn va satr o‘zgaruvchilari transliteratsiya qilinadi', () => {
    setLang('uzc');
    expect(tr('{n} ta joy', { n: 2 })).toBe('2 та жой');
  });
});

describe("lug'atlar to'liq", () => {
  it("ru va en kalitlari bir xil, o'zgaruvchilar mos", () => {
    expect(Object.keys(RU).sort()).toEqual(Object.keys(EN).sort());
    for (const k of Object.keys(RU)) {
      expect([k, vars(RU[k])]).toEqual([k, vars(k)]);
      expect([k, vars(EN[k])]).toEqual([k, vars(k)]);
    }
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
    const missing = [...keys].filter((k) => !(k in RU) || !(k in EN));
    expect(missing).toEqual([]);
  });

  it('har bir joy va shahar ru/en tarjimasiga ega', () => {
    for (const c of CITIES) {
      for (const p of c.places) {
        for (const dict of [PLACES_RU, PLACES_EN]) {
          const t = dict[p.id];
          expect([p.id, Boolean(t?.[0]), Boolean(t?.[1]) === Boolean(p.desc), Boolean(t?.[2])]).toEqual([p.id, true, true, true]);
        }
      }
    }
  });

  it('joy va shahar matnlari tanlangan tilda', () => {
    const city = CITIES.find((c) => c.id === 'istanbul')!;
    const place = city.places.find((p) => p.id === 'ist-ayasofya')!;
    setLang('en');
    expect(placeName(place)).toBe('Hagia Sophia');
    expect(cityName(city)).toBe('Istanbul');
    expect(countryName(city)).toBe('Turkey');
    setLang('ru');
    expect(placeName(place)).toBe('Айя-София');
    expect(placeDesc(place)).toMatch(/Юстиниан/);
    expect(placeTip(place)).toMatch(/очередь/i);
    expect(cityIntro(city)).toMatch(/континентах/);
    setLang('uzc');
    expect(placeName(place)).toBe('Аясофя');
  });
});
