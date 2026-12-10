import { s } from './helpers';
import { Place } from './types';

/**
 * Bazadagi "joy" emas, lekin rejaga yoziladigan Umra amallari va o'tishlar.
 * Rejadagi faoliyat placeId orqali shularni topadi (nom va maslahat tarjimasi uchun).
 */
const TRAIN = { icon: '🚄', ticket: 'https://sar.hhr.sa' };
const PRAYERS: [string, string][] = [
  ['namoz-bomdod', 'Bomdod namozi'],
  ['namoz-peshin', 'Peshin namozi'],
  ['namoz-asr', 'Asr namozi'],
  ['namoz-shom', 'Shom namozi'],
  ['namoz-xufton', 'Xufton namozi'],
];

export const RITES: Record<string, Place> = Object.fromEntries(
  [
    s(
      'umra-ehrom',
      "G'usl, ehrom va niyat",
      'din',
      '*',
      1,
      0,
      'kunduz',
      1,
      "Mehmonxonada g'usl va ehrom; ikki rakat, so'ng Umra niyati va talbiya.",
    ),
    s(
      'umra-tavof',
      'Umra: tavof, ikki rakat va Zamzam',
      'din',
      'Masjid al-Haram',
      2,
      0,
      'kechqurun',
      1,
      "Ka'bani 7 marta tavof, Maqomi Ibrohim orqasida ikki rakat, Zamzam.",
    ),
    s(
      'umra-say',
      "Umra: Safo va Marva orasida sa'y",
      'din',
      'Masjid al-Haram',
      1.5,
      0,
      'kechqurun',
      1,
      '7 marta: Safodan boshlanib, Marvada tugaydi.',
    ),
    s(
      'umra-soch',
      'Soch olish — Umra tugadi',
      'din',
      'Masjid al-Haram',
      0.5,
      0,
      'kechqurun',
      1,
      'Erkaklar qirdiradi yoki qisqartiradi, ayollar uchidan ozgina kesadi. Ehromdan chiqiladi.',
    ),
    s('umra-vido', "Vido' tavofi", 'din', 'Masjid al-Haram', 1, 0, 'istalgan', 1, 'Makkadan ketishdan oldingi oxirgi tavof.'),
    s(
      'train-madina-makka',
      'Haramayn poyezdi: Madina → Makka',
      'sayr',
      '*',
      2.5,
      0, // chipta narxi — safar narxidagi transportda (narxlar jadvali, routes)
      'kunduz',
      1,
      "~2 s 20 daq. Chiptani sar.hhr.sa dan oldindan oling, vaqtini o'zingizga moslang.",
      TRAIN,
    ),
    s(
      'train-makka-madina',
      'Haramayn poyezdi: Makka → Madina',
      'sayr',
      '*',
      2.5,
      0, // chipta narxi — safar narxidagi transportda (narxlar jadvali, routes)
      'kunduz',
      1,
      "~2 s 20 daq. Chiptani sar.hhr.sa dan oldindan oling, vaqtini o'zingizga moslang.",
      TRAIN,
    ),
    ...PRAYERS.map(([id, name]) =>
      s(id, name, 'din', '*', 0.5, 0, 'istalgan', 1, 'Yaqin masjidda yoki shu yerning o‘zida (qibla — telefon kompasida).'),
    ),
    s(
      'namoz-juma',
      'Juma namozi',
      'din',
      '*',
      1,
      0,
      'kunduz',
      1,
      "Masjidda jamoat bilan: xutbadan 15–20 daqiqa oldin boring, so'ng Peshin o'rniga Juma o'qiladi.",
    ),
  ].map((p) => [p.id, p]),
);

/** Namoz "joy"lari — vaqtlar tartibida (Quyosh — namoz emas) */
export const PRAYER_IDS = ['namoz-bomdod', null, 'namoz-peshin', 'namoz-asr', 'namoz-shom', 'namoz-xufton'] as const;
