import { ImageSourcePropType } from 'react-native';

/**
 * Shahar rasmlari (Wikimedia Commons, erkin litsenziyalar).
 * Mualliflar ro'yxati Profil → "Rasm mualliflari" bo'limida ko'rsatiladi.
 */
export type PhotoCredit = { city: string; title: string; author: string; license: string; url: string };

export const CITY_PHOTOS: Record<string, ImageSourcePropType> = {
  istanbul: require('../../assets/cities/istanbul.webp'),
  antalya: require('../../assets/cities/antalya.webp'),
  dubai: require('../../assets/cities/dubai.webp'),
  samarqand: require('../../assets/cities/samarqand.webp'),
  buxoro: require('../../assets/cities/buxoro.webp'),
  xiva: require('../../assets/cities/xiva.webp'),
  parij: require('../../assets/cities/parij.webp'),
  rim: require('../../assets/cities/rim.webp'),
  london: require('../../assets/cities/london.webp'),
  xelsinki: require('../../assets/cities/xelsinki.webp'),
  seul: require('../../assets/cities/seul.webp'),
  tbilisi: require('../../assets/cities/tbilisi.webp'),
  boku: require('../../assets/cities/boku.webp'),
  kualalumpur: require('../../assets/cities/kualalumpur.webp'),
  bangkok: require('../../assets/cities/bangkok.webp'),
  sharm: require('../../assets/cities/sharm.webp'),
  makka: require('../../assets/cities/makka.webp'),
  moskva: require('../../assets/cities/moskva.webp'),
  olmaota: require('../../assets/cities/olmaota.webp'),
  barselona: require('../../assets/cities/barselona.webp'),
};

export const PHOTO_CREDITS: PhotoCredit[] = [
  { city: 'Istanbul', title: 'Hagia Sophia (228968325).jpeg', author: "Adli Wahid", license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Hagia_Sophia_%28228968325%29.jpeg' },
  { city: 'Antalya', title: 'Falezlerden Antalya Konyaaltı Plajına doğru bir görünüm.jpg', author: "Esginmurat", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Falezlerden_Antalya_Konyaalt%C4%B1_Plaj%C4%B1na_do%C4%9Fru_bir_g%C3%B6r%C3%BCn%C3%BCm.jpg' },
  { city: 'Dubay', title: 'The view of Dubai Creek.jpg', author: "Phil6007", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:The_view_of_Dubai_Creek.jpg' },
  { city: 'Samarqand', title: 'RegistanSquare Samarkand.jpg', author: "Gustavo Jeronimo", license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:RegistanSquare_Samarkand.jpg' },
  { city: 'Buxoro', title: 'Poi Kalon.jpg', author: "O'zbekiston Madaniy meros agentligi", license: 'CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:Poi_Kalon.jpg' },
  { city: 'Xiva', title: 'View from the city walls, Khiva (4934484894).jpg', author: "Fulvio Spada", license: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:View_from_the_city_walls%2C_Khiva_%284934484894%29.jpg' },
  { city: 'Parij', title: 'Tour Eiffel Wikimedia Commons (cropped).jpg', author: "Benh LIEU SONG", license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg' },
  { city: 'Rim', title: 'Colosseo 2020.jpg', author: "FeaturedPics", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg' },
  { city: 'London', title: 'Tower Bridge at Dawn.jpg', author: "Fuzzypiggy", license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Tower_Bridge_at_Dawn.jpg' },
  { city: 'Xelsinki', title: 'Kirkko3.png', author: "Manster323", license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Kirkko3.png' },
  { city: 'Seul', title: 'Bukchon Hanok Village 01.jpg', author: "Bgag", license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Bukchon_Hanok_Village_01.jpg' },
  { city: 'Tbilisi', title: 'Tbilisi IMG 8846 1920.jpg', author: "Alexxx1979", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Tbilisi_IMG_8846_1920.jpg' },
  { city: 'Boku', title: 'Palace of Shirvanshahs common.JPG', author: "Urek Meniashvili", license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Palace_of_Shirvanshahs_common.JPG' },
  { city: 'Kuala-Lumpur', title: 'Batu Caves stairs 2022-05.jpg', author: "Chainwit.", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Batu_Caves_stairs_2022-05.jpg' },
  { city: 'Bangkok', title: 'เจดีย์ประธานทรงปรางค์วัดอรุณ2.jpg', author: "Mastertongapollo", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:%E0%B9%80%E0%B8%88%E0%B8%94%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B8%B8%E0%B8%932.jpg' },
  { city: 'Sharm ash-Shayx', title: 'Naama Bay R01.jpg', author: "Marc Ryckaert", license: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:Naama_Bay_R01.jpg' },
  { city: 'Makka', title: 'Edited Great Mosque of Mecca1 5-2019-ccsa4.0 (cropped).jpg', author: "Saudipics.com", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Edited_Great_Mosque_of_Mecca1_5-2019-ccsa4.0_%28cropped%29.jpg' },
  { city: 'Moskva', title: 'Saint Basil\'s Cathedral in Moscow.jpg', author: "Tsy1980", license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Saint_Basil%27s_Cathedral_in_Moscow.jpg' },
  { city: 'Olmaota', title: 'Almaty Kök Töbe.jpg', author: "Dauren Nabijan", license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Almaty_K%C3%B6k_T%C3%B6be.jpg' },
  { city: 'Barselona', title: 'Parc guell - panoramio.jpg', author: "essetefano (Panoramio)", license: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:Parc_guell_-_panoramio.jpg' },
];
