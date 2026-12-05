/**
 * Zento AI yordamchisi.
 *
 * Hozir: Claude serveri (Supabase Edge Function) hali ulanmagan, shuning uchun javoblar
 * Zento'ning o'z bazasidan tuziladi (oflayn rejim). Ekran faqat `askZento` ni chaqiradi —
 * server tayyor bo'lganda shu funksiya ichi Claude'ga so'rov yuborishga almashtiriladi,
 * javob shakli (matn + amallar + taklif tugmalari) o'zgarmaydi.
 */
import { Trip } from './types';
import { CITIES } from './destinations/data';
import { City, Place } from './destinations/types';
import { DEFAULT_CURRENCY, formatPrice } from './currency';
import { DayPlan, matchCity, placeIcon, PlanItem, suggestDayInTrip, suggestTrip, areaLabel } from './planner';
import { formatDate, todayISO, tripDays, uid } from './utils';
import { tr } from './i18n';
import { toCyrillic } from './i18n/translit';
import { areaName, cityIntro as introOf, cityName, countryName, placeName, placeTip } from './i18n/data';

/** Javobdagi tugma bosilganda bajariladigan amal */
export type AIAction =
  | { type: 'addPlan'; label: string; tripId: string; date: string; items: PlanItem[] }
  | { type: 'openShop'; label: string }
  | { type: 'newTrip'; label: string; destination: string };

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: AIAction[];
  /** Amal bajarilgandan keyin tugma "Qo'shildi ✓" bo'ladi */
  done?: boolean;
};

export type AIReply = { text: string; actions?: AIAction[]; chips?: string[] };

export type AIContext = { trips: Trip[]; trip: Trip | null; currency?: string };

/** Dollardagi narxni foydalanuvchi valyutasida yozadi (masalan, "~152 000 so'm") */
type Price = (usd: number) => string;

/** Suhbat boshlash uchun tayyor savollar (sayohatga qarab) */
export function starterChips(trip: Trip | null): string[] {
  if (!trip) {
    return [tr("Qayerga borsam bo'ladi?"), tr('Dekabrda qayer issiq?'), tr("Arzon yo'nalishlar"), tr('Jomadonga nima olay?')];
  }
  const city = trip.destination.split(',')[0];
  return [
    tr('{city}: bugungi reja', { city }),
    tr('Halol ovqat qayerda?'),
    tr('Butun sayohat qanchaga tushadi?'),
    tr('Chipta va mehmonxona'),
    tr('Jomadonga nima olay?'),
  ];
}

/** Kalit so'zlar: o'zbekcha (lotin va kirill — avtomatik), ruscha va inglizcha */
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w) || (/[a-z]/.test(w) && q.includes(toCyrillic(w))));
const norm = (s: string) => s.toLowerCase().replace(/[ʻʼ'`‘’]/g, '');

/** Savolga javob (hozircha bazadan; keyin — Claude) */
export async function askZento(question: string, ctx: AIContext): Promise<AIReply> {
  await new Promise((r) => setTimeout(r, 450)); // "yozmoqda…" ko'rinsin
  const q = norm(question);
  const named = CITIES.find(
    (c) =>
      c.aliases.some((a) => q.includes(a)) ||
      q.includes(norm(c.name)) ||
      q.includes(norm(cityName(c))) ||
      q.includes(toCyrillic(norm(c.name))),
  );
  const trip = ctx.trip;
  // Narxlar: sayohat valyutasida, sayohat bo'lmasa — profil valyutasida
  const currency = trip?.currency ?? ctx.currency ?? DEFAULT_CURRENCY;
  const price: Price = (usd) => formatPrice(usd, currency);
  const city = trip ? matchCity(trip.destination) : null;

  if (
    has(
      q,
      'chipta',
      'mehmonxona',
      'bron',
      'avia',
      'samolyot',
      'otel',
      'hotel',
      'poyezd',
      'билет',
      'гостиниц',
      'отел',
      'самол',
      'поезд',
      'ticket',
      'flight',
      'train',
    )
  ) {
    return {
      text: tr(
        "Mehmonxona, aviachipta va joylarga oldindan chiptalar uchun «Xaridlar» bo'limida tayyor havolalar bor — shahar va sanalaringiz allaqachon to'ldirilgan. Zento o'zi sotmaydi, eng yaxshi saytlarga yo'naltiradi.",
      ),
      actions: [{ type: 'openShop', label: tr('Xaridlarni ochish') }],
      chips: [tr('Halol ovqat qayerda?'), tr('Jomadonga nima olay?')],
    };
  }

  if (has(q, 'jomadon', 'kiyim', 'olib', 'nima ol', 'yuk', 'чемодан', 'взять', 'одежд', 'pack', 'luggage', 'suitcase', 'bring'))
    return packing(trip, city ?? named ?? null);

  if (
    has(
      q,
      'ovqat',
      'halol',
      'restoran',
      'tushlik',
      'kechki',
      'nonushta',
      'kafe',
      'shirinlik',
      'еда',
      'еду',
      'халял',
      'ресторан',
      'обед',
      'ужин',
      'кафе',
      'поесть',
      'food',
      'halal',
      'restaurant',
      'lunch',
      'dinner',
      'eat',
    )
  ) {
    const c = named ?? city;
    if (!c) return askCity(tr('ovqatlanish joylarini'));
    return food(c, trip?.style ?? 2, price);
  }

  if (
    has(
      q,
      'qancha',
      'byudjet',
      'narx',
      'pul',
      'xarajat',
      'qimmat',
      'сколько',
      'бюджет',
      'цен',
      'стоит',
      'расход',
      'cost',
      'budget',
      'price',
      'how much',
      'expens',
    )
  ) {
    if (named && named !== city) return cityCost(named, price);
    if (trip && city) return budget(trip, city, price);
    return askCity(tr('xarajatni'));
  }

  if (
    has(q, 'reja', 'bugun', 'ertaga', 'ertang', 'tuz', 'nima qil', 'план', 'сегодня', 'завтра', 'plan', 'today', 'tomorrow', 'itinerary')
  ) {
    if (named && named !== city) return cityIntro(named);
    if (trip && city) return dayPlan(trip, city, has(q, 'ertaga', 'ertang', 'завтра', 'tomorrow'), price);
    if (named) return cityIntro(named);
    if (trip) {
      return {
        text: tr(
          "«{destination}» hozircha Zento bazasida yo'q, shuning uchun tayyor reja tuza olmayman. Rejani o'zingiz qo'shishingiz mumkin — Claude ulanganda istalgan shahar uchun reja tuzib beraman.",
          { destination: trip.destination },
        ),
        chips: [tr("Qayerga borsam bo'ladi?")],
      };
    }
    return askCity(tr('rejani'));
  }

  if (named) return cityIntro(named);

  if (
    has(
      q,
      'qayer',
      'yonalish',
      'maslahat',
      'tavsiya',
      'arzon',
      'issiq',
      'dam ol',
      'куда',
      'совет',
      'дешев',
      'тепл',
      'отдых',
      'where',
      'cheap',
      'warm',
      'recommend',
      'idea',
    )
  )
    return ideas(q);

  return {
    text: tr(
      "Men sayohatingizni rejalashtirishda yordam beraman:\n• kunlik reja tuzaman va bir bosishda rejaga qo'shaman\n• ovqatlanish joylarini topaman\n• xarajatni hisoblayman\n• jomadon ro'yxatini tayyorlayman\n\nQuyidagi savollardan birini tanlang yoki o'zingiz yozing.",
    ),
    chips: starterChips(trip),
  };
}

function askCity(what: string): AIReply {
  return {
    text: tr("Qaysi shahar uchun {what} aytay? Avval sayohat qo'shing yoki shahar nomini yozing — masalan, «Istanbulda ovqat».", { what }),
    chips: [tr('Istanbulda ovqat'), tr('Samarqand haqida'), tr("Qayerga borsam bo'ladi?")],
  };
}

function dayPlan(trip: Trip, city: City, tomorrow: boolean, price: Price): AIReply {
  const days = tripDays(trip.startDate, trip.endDate);
  const today = todayISO();
  let date = today >= trip.startDate && today <= trip.endDate ? today : trip.startDate;
  if (tomorrow) {
    const i = days.indexOf(date);
    date = days[Math.min(i + 1, days.length - 1)];
  }
  const plan: DayPlan = suggestDayInTrip(trip, city, date);
  if (!plan.items.length) {
    return {
      text: tr(
        '{date} uchun yangi joy qolmadi — asosiy joylar boshqa kunlarga taqsimlangan. Bu kunni erkin sayr va dam olishga qoldiring 🌿',
        { date: formatDate(date, true) },
      ),
      chips: [tr('Butun sayohat qanchaga tushadi?'), tr('Halol ovqat qayerda?')],
    };
  }
  const lines = plan.items.map((it) => `${it.time}  ${placeIcon(it.place)} ${placeName(it.place)} · ${price(it.place.cost)}`);
  return {
    text: tr('{date} — {v}:\n\n{v2}\n\nTaxminiy xarajat: {price} (1 kishi). {v3}', {
      date: formatDate(date, true),
      v: plan.area ? areaLabel(plan.area) : cityName(city),
      v2: lines.join('\n'),
      price: price(plan.estCost),
      v3: plan.pace.note ?? '',
    }).trim(),
    actions: [{ type: 'addPlan', label: tr("Rejaga qo'shish"), tripId: trip.id, date, items: plan.items }],
    chips: tomorrow
      ? [tr('Butun sayohat qanchaga tushadi?'), tr('Chipta va mehmonxona')]
      : [tr('Ertangi reja'), tr('Halol ovqat qayerda?')],
  };
}

function food(city: City, style: 1 | 2 | 3, price: Price): AIReply {
  const all = city.places.filter((p) => p.kind === 'ovqat');
  const pick = (meal: Place['meal']) =>
    all
      .filter((p) => p.meal === meal)
      .sort((a, b) => Math.abs((a.tier ?? 2) - style) - Math.abs((b.tier ?? 2) - style))
      .slice(0, 2);
  const block = (title: string, ps: Place[]) =>
    ps.length
      ? `${title}:\n${ps.map((p) => `• ${placeName(p)}${p.area === '*' ? '' : ` (${areaName(p.area)})`} · ${price(p.cost)}\n  ${placeTip(p)}`).join('\n')}`
      : '';
  const text = [
    tr('{flag} {name}da ovqatlanish — byudjetingizga mos:', { flag: city.flag, name: cityName(city) }),
    block(tr('Tushlik'), pick('tushlik')),
    block(tr('Kechki ovqat'), pick('kechki')),
    block(tr('Shirinlik'), pick('shirinlik')),
    city.country === "O'zbekiston" ||
    ['Turkiya', 'BAA', 'Ozarbayjon', 'Malayziya', 'Misr', 'Saudiya Arabistoni', "Qozog'iston"].includes(city.country)
      ? tr("Bu yerda ko'pchilik joylar halol.")
      : tr('Halol joyni aniq bilish uchun menyu yoki eshikdagi «Halal» belgisini tekshiring.'),
  ]
    .filter(Boolean)
    .join('\n\n');
  return { text, chips: [tr('{name}: bugungi reja', { name: cityName(city) }), tr('Butun sayohat qanchaga tushadi?')] };
}

function budget(trip: Trip, city: City, price: Price): AIReply {
  const plans = suggestTrip(trip, city);
  const planned = trip.activities.reduce((s, a) => s + (a.cost ?? 0), 0);
  const suggested = plans.reduce((s, p) => s + p.estCost, 0);
  const days = tripDays(trip.startDate, trip.endDate).length;
  const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
  return {
    text:
      tr('{name} ({days} kun), 1 kishi uchun taxminan:\n\n', { name: trip.name, days }) +
      tr('• Rejadagi joylar va ovqat: {price}\n', { price: price(planned) }) +
      (suggested ? tr("• Bo'sh kunlarga Zento taklifi: {price}\n", { price: price(suggested) }) : '') +
      tr('• Jami (mehmonxona va chiptasiz): {price}\n', { price: price(planned + suggested) }) +
      (spent ? tr('\nHozircha sarflangan: {v} {currency}', { v: spent.toLocaleString('uz-UZ'), currency: trip.currency }) : '') +
      tr('\n\nMehmonxona va chipta narxini «Xaridlar»dagi saytlarda solishtiring.'),
    actions: [{ type: 'openShop', label: tr("Narxlarni ko'rish") }],
    chips: [tr('Bugungi reja'), tr('Halol ovqat qayerda?')],
  };
}

function cityCost(city: City, price: Price): AIReply {
  const sights = city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1);
  const sum = sights.reduce((s, p) => s + p.cost, 0);
  return {
    text: tr('{flag} {name}: asosiy {length} ta joyga kirish taxminan {price}, kuniga ovqat {price2}. Mehmonxona va chiptasiz hisob.', {
      flag: city.flag,
      name: cityName(city),
      length: sights.length,
      price: price(sum),
      price2: price(city.country === "O'zbekiston" ? 15 : 35),
    }),
    actions: [{ type: 'newTrip', label: tr('{name}ga sayohat tuzish', { name: cityName(city) }), destination: city.name }],
  };
}

function cityIntro(city: City): AIReply {
  const top = city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1).slice(0, 5);
  return {
    text: tr("{flag} {name}, {country}\n\n{intro}\n\nAlbatta ko'ring:\n{v}", {
      flag: city.flag,
      name: cityName(city),
      country: countryName(city),
      intro: introOf(city),
      v: top.map((p) => `${placeIcon(p)} ${placeName(p)}`).join('\n'),
    }),
    actions: [{ type: 'newTrip', label: tr('Sayohat rejalashtirish'), destination: city.name }],
    chips: [tr('{name}da ovqat', { name: cityName(city) }), tr('{name} qanchaga tushadi?', { name: cityName(city) })],
  };
}

function ideas(q: string): AIReply {
  const warm = ['dubai', 'sharm', 'bangkok', 'kualalumpur', 'antalya'];
  const cheap = ['tbilisi', 'boku', 'olmaota', 'samarqand', 'buxoro', 'xiva'];
  const ids = has(
    q,
    'issiq',
    'dengiz',
    'qish',
    'dekabr',
    'yanvar',
    'тепл',
    'мор',
    'зим',
    'декабр',
    'январ',
    'warm',
    'sea',
    'beach',
    'winter',
    'december',
    'january',
  )
    ? warm
    : has(q, 'arzon', 'tejam', 'дешев', 'бюджетн', 'cheap', 'budget')
      ? cheap
      : ['istanbul', 'seul', 'parij', 'makka', 'tbilisi'];
  const list = ids.map((id) => CITIES.find((c) => c.id === id)).filter(Boolean) as City[];
  return {
    text: tr('Sizga yoqishi mumkin:\n\n{v}\n\nQaysi biri haqida batafsil aytay?', {
      v: list.map((c) => `${c.flag} ${cityName(c)} — ${introOf(c).split('.')[0]}.`).join('\n'),
    }),
    chips: list.slice(0, 3).map((c) => tr('{name} haqida', { name: cityName(c) })),
  };
}

function packing(trip: Trip | null, city: City | null): AIReply {
  const base = [
    tr("Pasport (amal qilish muddati 6 oydan ko'p)"),
    tr('Chipta va bron nusxalari telefonda'),
    tr('Powerbank va adapter'),
    tr('Qulay yurish poyabzali'),
    tr('Dori-darmon aptechkasi'),
  ];
  const extra: string[] = [];
  const month = trip ? Number(trip.startDate.slice(5, 7)) : new Date().getMonth() + 1;
  const winter = month <= 2 || month === 12;
  if (city?.id === 'makka') extra.push(tr('Ehrom (erkaklar uchun)'), tr('Yengil oyoq kiyim'), tr('Kichik gilamcha va tasbeh'));
  else if (city && ['xelsinki', 'moskva', 'olmaota', 'seul', 'london'].includes(city.id) && winter)
    extra.push(tr("Issiq kurtka, shapka, qo'lqop"), tr('Termo ichki kiyim'));
  else if (city && ['dubai', 'sharm', 'bangkok', 'kualalumpur', 'antalya'].includes(city.id))
    extra.push(tr('Quyoshdan himoya kremi'), tr("Ko'zoynak va bosh kiyim"), tr('Suzish kiyimi'));
  else extra.push(winter ? tr('Issiq kiyim va zontik') : tr('Yengil kiyim va bosh kiyim'));
  if (city?.id === 'parij' || city?.id === 'rim' || city?.id === 'barselona')
    extra.push(tr('Masjid va cherkovlar uchun yelka yopiq kiyim'));
  return {
    text: tr("{v} uchun jomadon:\n\n{v2}\n\nRo'yxatni sayohat ichidagi «Jomadon» bo'limida belgilab borishingiz mumkin.", {
      v: city ? `${city.flag} ${cityName(city)}` : tr('Sayohat'),
      v2: [...base, ...extra].map((x) => `• ${x}`).join('\n'),
    }),
    chips: [tr('Halol ovqat qayerda?'), tr('Chipta va mehmonxona')],
  };
}

export const newMessage = (role: ChatMessage['role'], text: string, actions?: AIAction[]): ChatMessage => ({
  id: uid(),
  role,
  text,
  actions,
});
