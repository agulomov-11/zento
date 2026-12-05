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
    return ["Qayerga borsam bo'ladi?", 'Dekabrda qayer issiq?', "Arzon yo'nalishlar", 'Jomadonga nima olay?'];
  }
  const city = trip.destination.split(',')[0];
  return [
    `${city}: bugungi reja`,
    'Halol ovqat qayerda?',
    'Butun sayohat qanchaga tushadi?',
    'Chipta va mehmonxona',
    'Jomadonga nima olay?',
  ];
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));
const norm = (s: string) => s.toLowerCase().replace(/[ʻʼ'`‘’]/g, '');

/** Savolga javob (hozircha bazadan; keyin — Claude) */
export async function askZento(question: string, ctx: AIContext): Promise<AIReply> {
  await new Promise((r) => setTimeout(r, 450)); // "yozmoqda…" ko'rinsin
  const q = norm(question);
  const named = CITIES.find((c) => c.aliases.some((a) => q.includes(a)) || q.includes(norm(c.name)));
  const trip = ctx.trip;
  // Narxlar: sayohat valyutasida, sayohat bo'lmasa — profil valyutasida
  const currency = trip?.currency ?? ctx.currency ?? DEFAULT_CURRENCY;
  const price: Price = (usd) => formatPrice(usd, currency);
  const city = trip ? matchCity(trip.destination) : null;

  if (has(q, 'chipta', 'mehmonxona', 'bron', 'avia', 'samolyot', 'otel', 'hotel', 'poyezd')) {
    return {
      text: "Mehmonxona, aviachipta va joylarga oldindan chiptalar uchun «Xaridlar» bo'limida tayyor havolalar bor — shahar va sanalaringiz allaqachon to'ldirilgan. Zento o'zi sotmaydi, eng yaxshi saytlarga yo'naltiradi.",
      actions: [{ type: 'openShop', label: 'Xaridlarni ochish' }],
      chips: ['Halol ovqat qayerda?', 'Jomadonga nima olay?'],
    };
  }

  if (has(q, 'jomadon', 'kiyim', 'olib', 'nima ol', 'yuk')) return packing(trip, city ?? named ?? null);

  if (has(q, 'ovqat', 'halol', 'restoran', 'tushlik', 'kechki', 'nonushta', 'kafe', 'shirinlik')) {
    const c = named ?? city;
    if (!c) return askCity('ovqatlanish joylarini');
    return food(c, trip?.style ?? 2, price);
  }

  if (has(q, 'qancha', 'byudjet', 'narx', 'pul', 'xarajat', 'qimmat')) {
    if (named && named !== city) return cityCost(named, price);
    if (trip && city) return budget(trip, city, price);
    return askCity('xarajatni');
  }

  if (has(q, 'reja', 'bugun', 'ertaga', 'ertang', 'tuz', 'nima qil')) {
    if (named && named !== city) return cityIntro(named);
    if (trip && city) return dayPlan(trip, city, has(q, 'ertaga', 'ertang'), price);
    if (named) return cityIntro(named);
    if (trip) {
      return {
        text: `«${trip.destination}» hozircha Zento bazasida yo'q, shuning uchun tayyor reja tuza olmayman. Rejani o'zingiz qo'shishingiz mumkin — Claude ulanganda istalgan shahar uchun reja tuzib beraman.`,
        chips: ["Qayerga borsam bo'ladi?"],
      };
    }
    return askCity('rejani');
  }

  if (named) return cityIntro(named);

  if (has(q, 'qayer', 'yonalish', 'maslahat', 'tavsiya', 'arzon', 'issiq', 'dam ol')) return ideas(q);

  return {
    text: "Men sayohatingizni rejalashtirishda yordam beraman:\n• kunlik reja tuzaman va bir bosishda rejaga qo'shaman\n• ovqatlanish joylarini topaman\n• xarajatni hisoblayman\n• jomadon ro'yxatini tayyorlayman\n\nQuyidagi savollardan birini tanlang yoki o'zingiz yozing.",
    chips: starterChips(trip),
  };
}

function askCity(what: string): AIReply {
  return {
    text: `Qaysi shahar uchun ${what} aytay? Avval sayohat qo'shing yoki shahar nomini yozing — masalan, «Istanbulda ovqat».`,
    chips: ['Istanbulda ovqat', 'Samarqand haqida', "Qayerga borsam bo'ladi?"],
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
      text: `${formatDate(date, true)} uchun yangi joy qolmadi — asosiy joylar boshqa kunlarga taqsimlangan. Bu kunni erkin sayr va dam olishga qoldiring 🌿`,
      chips: ['Butun sayohat qanchaga tushadi?', 'Halol ovqat qayerda?'],
    };
  }
  const lines = plan.items.map((it) => `${it.time}  ${placeIcon(it.place)} ${it.place.name} · ${price(it.place.cost)}`);
  return {
    text: `${formatDate(date, true)} — ${plan.area ? areaLabel(plan.area) : city.name}:\n\n${lines.join('\n')}\n\nTaxminiy xarajat: ${price(plan.estCost)} (1 kishi). ${plan.pace.note ?? ''}`.trim(),
    actions: [{ type: 'addPlan', label: "Rejaga qo'shish", tripId: trip.id, date, items: plan.items }],
    chips: tomorrow ? ['Butun sayohat qanchaga tushadi?', 'Chipta va mehmonxona'] : ['Ertangi reja', 'Halol ovqat qayerda?'],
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
    ps.length ? `${title}:\n${ps.map((p) => `• ${p.name} (${p.area}) · ${price(p.cost)}\n  ${p.tip}`).join('\n')}` : '';
  const text = [
    `${city.flag} ${city.name}da ovqatlanish — byudjetingizga mos:`,
    block('Tushlik', pick('tushlik')),
    block('Kechki ovqat', pick('kechki')),
    block('Shirinlik', pick('shirinlik')),
    city.country === "O'zbekiston" ||
    ['Turkiya', 'BAA', 'Ozarbayjon', 'Malayziya', 'Misr', 'Saudiya Arabistoni', "Qozog'iston"].includes(city.country)
      ? "Bu yerda ko'pchilik joylar halol."
      : 'Halol joyni aniq bilish uchun menyu yoki eshikdagi «Halal» belgisini tekshiring.',
  ]
    .filter(Boolean)
    .join('\n\n');
  return { text, chips: [`${city.name}: bugungi reja`, 'Butun sayohat qanchaga tushadi?'] };
}

function budget(trip: Trip, city: City, price: Price): AIReply {
  const plans = suggestTrip(trip, city);
  const planned = trip.activities.reduce((s, a) => s + (a.cost ?? 0), 0);
  const suggested = plans.reduce((s, p) => s + p.estCost, 0);
  const days = tripDays(trip.startDate, trip.endDate).length;
  const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
  return {
    text:
      `${trip.name} (${days} kun), 1 kishi uchun taxminan:\n\n` +
      `• Rejadagi joylar va ovqat: ${price(planned)}\n` +
      (suggested ? `• Bo'sh kunlarga Zento taklifi: ${price(suggested)}\n` : '') +
      `• Jami (mehmonxona va chiptasiz): ${price(planned + suggested)}\n` +
      (spent ? `\nHozircha sarflangan: ${spent.toLocaleString('uz-UZ')} ${trip.currency}` : '') +
      '\n\nMehmonxona va chipta narxini «Xaridlar»dagi saytlarda solishtiring.',
    actions: [{ type: 'openShop', label: "Narxlarni ko'rish" }],
    chips: ['Bugungi reja', 'Halol ovqat qayerda?'],
  };
}

function cityCost(city: City, price: Price): AIReply {
  const sights = city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1);
  const sum = sights.reduce((s, p) => s + p.cost, 0);
  return {
    text: `${city.flag} ${city.name}: asosiy ${sights.length} ta joyga kirish taxminan ${price(sum)}, kuniga ovqat ${price(city.country === "O'zbekiston" ? 15 : 35)}. Mehmonxona va chiptasiz hisob.`,
    actions: [{ type: 'newTrip', label: `${city.name}ga sayohat tuzish`, destination: city.name }],
  };
}

function cityIntro(city: City): AIReply {
  const top = city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1).slice(0, 5);
  return {
    text: `${city.flag} ${city.name}, ${city.country}\n\n${city.intro}\n\nAlbatta ko'ring:\n${top.map((p) => `${placeIcon(p)} ${p.name}`).join('\n')}`,
    actions: [{ type: 'newTrip', label: 'Sayohat rejalashtirish', destination: city.name }],
    chips: [`${city.name}da ovqat`, `${city.name} qanchaga tushadi?`],
  };
}

function ideas(q: string): AIReply {
  const warm = ['dubai', 'sharm', 'bangkok', 'kualalumpur', 'antalya'];
  const cheap = ['tbilisi', 'boku', 'olmaota', 'samarqand', 'buxoro', 'xiva'];
  const ids = has(q, 'issiq', 'dengiz', 'qish', 'dekabr', 'yanvar')
    ? warm
    : has(q, 'arzon', 'tejam')
      ? cheap
      : ['istanbul', 'seul', 'parij', 'makka', 'tbilisi'];
  const list = ids.map((id) => CITIES.find((c) => c.id === id)).filter(Boolean) as City[];
  return {
    text: `Sizga yoqishi mumkin:\n\n${list.map((c) => `${c.flag} ${c.name} — ${c.intro.split('.')[0]}.`).join('\n')}\n\nQaysi biri haqida batafsil aytay?`,
    chips: list.slice(0, 3).map((c) => `${c.name} haqida`),
  };
}

function packing(trip: Trip | null, city: City | null): AIReply {
  const base = [
    "Pasport (amal qilish muddati 6 oydan ko'p)",
    'Chipta va bron nusxalari telefonda',
    'Powerbank va adapter',
    'Qulay yurish poyabzali',
    'Dori-darmon aptechkasi',
  ];
  const extra: string[] = [];
  const month = trip ? Number(trip.startDate.slice(5, 7)) : new Date().getMonth() + 1;
  const winter = month <= 2 || month === 12;
  if (city?.id === 'makka') extra.push('Ehrom (erkaklar uchun)', 'Yengil oyoq kiyim', 'Kichik gilamcha va tasbeh');
  else if (city && ['xelsinki', 'moskva', 'olmaota', 'seul', 'london'].includes(city.id) && winter)
    extra.push("Issiq kurtka, shapka, qo'lqop", 'Termo ichki kiyim');
  else if (city && ['dubai', 'sharm', 'bangkok', 'kualalumpur', 'antalya'].includes(city.id))
    extra.push('Quyoshdan himoya kremi', "Ko'zoynak va bosh kiyim", 'Suzish kiyimi');
  else extra.push(winter ? 'Issiq kiyim va zontik' : 'Yengil kiyim va bosh kiyim');
  if (city?.id === 'parij' || city?.id === 'rim' || city?.id === 'barselona') extra.push('Masjid va cherkovlar uchun yelka yopiq kiyim');
  return {
    text: `${city ? `${city.flag} ${city.name}` : 'Sayohat'} uchun jomadon:\n\n${[...base, ...extra].map((x) => `• ${x}`).join('\n')}\n\nRo'yxatni sayohat ichidagi «Jomadon» bo'limida belgilab borishingiz mumkin.`,
    chips: ['Halol ovqat qayerda?', 'Chipta va mehmonxona'],
  };
}

export const newMessage = (role: ChatMessage['role'], text: string, actions?: AIAction[]): ChatMessage => ({
  id: uid(),
  role,
  text,
  actions,
});
