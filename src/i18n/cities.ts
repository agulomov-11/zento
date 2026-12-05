import type { CityTr } from './data';

/** Shaharlar: ru/en — [nom, davlat, tavsif] */
export const CITIES_TR: Record<string, CityTr> = {
  istanbul: {
    ru: ['Стамбул', 'Турция', 'Город на двух континентах: мечети, базары, паромы по Босфору и вкусная еда.'],
    en: ['Istanbul', 'Turkey', 'A city on two continents: mosques, bazaars, Bosphorus ferries and delicious food.'],
  },
  antalya: {
    ru: ['Анталья', 'Турция', 'Средиземноморское побережье: старый город, водопады, пляжи и античные города.'],
    en: ['Antalya', 'Turkey', 'The Mediterranean coast: an old town, waterfalls, beaches and ancient cities.'],
  },
  dubai: {
    ru: ['Дубай', 'ОАЭ', 'Небоскрёбы, сафари по пустыне, золотые рынки и море.'],
    en: ['Dubai', 'UAE', 'Skyscrapers, desert safaris, gold souks and the sea.'],
  },
  samarqand: {
    ru: ['Самарканд', 'Узбекистан', 'Жемчужина Великого шёлкового пути: Регистан, Шахи-Зинда и Сиабский базар.'],
    en: ['Samarkand', 'Uzbekistan', 'The jewel of the Great Silk Road: Registan, Shah-i-Zinda and Siab Bazaar.'],
  },
  buxoro: {
    ru: ['Бухара', 'Узбекистан', 'Город-музей под открытым небом: Ляби-Хауз, Пои-Калян и Арк.'],
    en: ['Bukhara', 'Uzbekistan', 'An open-air museum city: Lyabi-Hauz, Poi Kalyan and the Ark.'],
  },
  xiva: {
    ru: ['Хива', 'Узбекистан', 'Целый город внутри крепостных стен — Ичан-Кала.'],
    en: ['Khiva', 'Uzbekistan', 'A whole city inside fortress walls — Itchan Kala.'],
  },
  parij: {
    ru: ['Париж', 'Франция', 'Эйфелева башня, Лувр, набережные Сены и знаменитые кафе.'],
    en: ['Paris', 'France', 'The Eiffel Tower, the Louvre, the banks of the Seine and famous cafés.'],
  },
  rim: {
    ru: ['Рим', 'Италия', 'Колизей, Ватикан, фонтаны, пицца и джелато.'],
    en: ['Rome', 'Italy', 'The Colosseum, the Vatican, fountains, pizza and gelato.'],
  },
  london: {
    ru: ['Лондон', 'Великобритания', 'Королевские дворцы, бесплатные музеи, набережные Темзы и рынки.'],
    en: ['London', 'United Kingdom', 'Royal palaces, free museums, the Thames riverside and markets.'],
  },
  xelsinki: {
    ru: ['Хельсинки', 'Финляндия', 'Морская крепость, финская сауна, дизайн и тихие парки.'],
    en: ['Helsinki', 'Finland', 'A sea fortress, Finnish sauna, design and quiet parks.'],
  },
  seul: {
    ru: ['Сеул', 'Южная Корея', 'Древние дворцы и небоскрёбы, K-pop, уличная еда и ночные рынки.'],
    en: ['Seoul', 'South Korea', 'Ancient palaces and skyscrapers, K-pop, street food and night markets.'],
  },
  tbilisi: {
    ru: ['Тбилиси', 'Грузия', 'Серные бани, балконы старого города, крепость Нарикала и гостеприимное грузинское застолье.'],
    en: ['Tbilisi', 'Georgia', 'Sulphur baths, old-town balconies, Narikala Fortress and the hospitable Georgian table.'],
  },
  boku: {
    ru: ['Баку', 'Азербайджан', 'Древние стены Ичери-Шехер, Пламенные башни, Приморский бульвар и азербайджанская кухня.'],
    en: ['Baku', 'Azerbaijan', 'The ancient walls of Icheri Sheher, the Flame Towers, the Caspian boulevard and Azerbaijani cuisine.'],
  },
  kualalumpur: {
    ru: ['Куала-Лумпур', 'Малайзия', 'Башни Петронас, мечети, тропические сады и разнообразная халяльная еда.'],
    en: ['Kuala Lumpur', 'Malaysia', 'The Petronas Twin Towers, mosques, tropical gardens and a huge variety of halal food.'],
  },
  bangkok: {
    ru: ['Бангкок', 'Таиланд', 'Золотые храмы, река Чао-Прая, плавучие рынки и знаменитая уличная еда.'],
    en: ['Bangkok', 'Thailand', 'Golden temples, the Chao Phraya River, floating markets and famous street food.'],
  },
  sharm: {
    ru: ['Шарм-эш-Шейх', 'Египет', 'Коралловые рифы Красного моря, снорклинг и дайвинг, Синайские горы и тёплая зима.'],
    en: ['Sharm El Sheikh', 'Egypt', 'Red Sea coral reefs, snorkelling and diving, the Sinai mountains and a warm winter.'],
  },
  makka: {
    ru: [
      'Мекка и Медина',
      'Саудовская Аравия',
      'Умра: Масджид аль-Харам и Кааба, Масджид ан-Набави, святые места. Мекка–Медина на скоростном поезде ~2,5 часа.',
    ],
    en: [
      'Mecca and Medina',
      'Saudi Arabia',
      'Umrah: Masjid al-Haram and the Kaaba, Masjid an-Nabawi and holy sites. Mecca–Medina by high-speed train in ~2.5 hours.',
    ],
  },
  moskva: {
    ru: ['Москва', 'Россия', 'Кремль и Красная площадь, станции метро как дворцы, театры и большие парки.'],
    en: ['Moscow', 'Russia', 'The Kremlin and Red Square, palace-like metro stations, theatres and big parks.'],
  },
  olmaota: {
    ru: ['Алматы', 'Казахстан', 'Зелёный город у подножия гор: Кок-Тобе, Медеу, Шымбулак и Большое Алматинское озеро.'],
    en: ['Almaty', 'Kazakhstan', 'A green city at the foot of the mountains: Kok-Tobe, Medeu, Shymbulak and Big Almaty Lake.'],
  },
  barselona: {
    ru: ['Барселона', 'Испания', 'Работы Гауди, пляжи Средиземного моря, готические улочки и тапас.'],
    en: ['Barcelona', 'Spain', 'Gaudí masterpieces, Mediterranean beaches, Gothic lanes and tapas.'],
  },
};
