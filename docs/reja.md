# Zento: to'liq reja (9-dekabr 2026 — 3-yanvar 2027)

Maqsad: odam ilovaga kirib "qayerga, qayerdan, qachon, necha kishi" desa, Zento "Madina safari"
artifaktidagidek to'liq reja tuzsin: yo'nalish xaritasi, kunma-kun soatli jadval, reyslar,
shaharlararo transport, mehmonxonalar va narxlar, jami xarajat (kishi boshiga va hammaga),
kerakli hujjatlar, "necha kun yetadi" va bron havolalari. Oddiy, hammaga tushunarli.

Har kun ~3–4 soat ish. Har kun oxirida: tsc, eslint, prettier, jest toza; GitHub CI yashil;
commit va push; shu jadvalda holat. Kun boshida CI yiqilgan bo'lsa — avval shuni tuzatish.
Reja oldinda ketsa — keyingi kunning ishi olinadi.

## 1-bosqich: Umra va asoslar

| Kun | Sana   | Ish                                                                                                                                              | Holat                                                                                                                                                                                                                                                                                                                                                                       |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 9-dek  | Madina joylari (miqot, Tan'im, G'amama, Yetti masjid), MED aeroporti                                                                             | ✅                                                                                                                                                                                                                                                                                                                                                                          |
| 2   | 9-dek  | Umra bosqichlari (Trip.stops), Umra yo'riqnomasi, "Avval Madina/Makka"                                                                           | ✅                                                                                                                                                                                                                                                                                                                                                                          |
| 3   | 9-dek  | Bosqichli reja tuzuvchi: 2 mehmonxona, poyezd, ehrom, Umra kechasi, Vido'                                                                        | ✅                                                                                                                                                                                                                                                                                                                                                                          |
| 4   | 10-dek | Namoz vaqtlari: internetdan (Aladhan) yuklab safarda saqlash, internetsiz zaxira hisob; har davlatga o'z usuli, Hanafiy asr, shimoliy shaharlar  | ✅ 9-dek: prayer.ts (Aladhan + telefonda hisoblash, 7 usul, Hanafiy asr, shimoliy qoida, yozgi vaqt), safarga saqlash, maxfiylik siyosati                                                                                                                                                                                                                                   |
| 5   | 11-dek | Kun rejasi namoz vaqtlariga moslashadi, Juma; sozlamada yoqish/o'chirish; Umra safarida o'zi yoqiq                                               | ✅ 9-dek: namozlar kun rejasiga yoziladi (sayr ular atrofida, Juma), «Namoz vaqtlari» sozlamasi, kunlik namoz paneli                                                                                                                                                                                                                                                        |
| 6   | 12-dek | Kishilar soni va xonalar; jami narx: reys × kishi, mehmonxona, ovqat, transport, viza/sug'urta — kishi boshiga va hammaga                        | ✅ 9-dek: kishilar va xonalar; «Safar narxi» kartasi — aviabilet × kishi, mehmonxona (kecha × xona, shahar va uslub bo'yicha), ovqat, transport, joylar, viza/sug'urta; kishi boshiga va hammaga; rejadagi narxlar kishilarga ko'paytiriladi. Ilova ochilganda kurs (Markaziy bank), narx jadvali (`data/prices.json`, GitHub'dan) va aviabilet narxi avtomatik yangilanadi |
| 7   | 13-dek | Mehmonxonalar: shahar va uslub bo'yicha kechalik narx bazasi, Booking havolasi sana, hudud va kishilar bilan                                     |                                                                                                                                                                                                                                                                                                                                                                             |
| 8   | 14-dek | Safar sahifasi artifakt kabi: tepada qisqa xulosa (uchish, shaharlar, kechalar, jami narx), narx kartasi, hujjatlar va bron havolalari bir joyda |                                                                                                                                                                                                                                                                                                                                                                             |
| 9   | 15-dek | Sayqal, telefonda tekshirish, 2-APK; Play Console'da yopiq testni boshlash                                                                       |                                                                                                                                                                                                                                                                                                                                                                             |

## 2-bosqich: Ko'p shaharli safar (hamma davlatlar uchun)

| Kun | Sana   | Ish                                                                                                                          | Holat |
| --- | ------ | ---------------------------------------------------------------------------------------------------------------------------- | ----- |
| 10  | 16-dek | Bosqichlar umumiy modeli (har xil shaharlar), eski safarlar bilan moslik, sinxronlash                                        |       |
| 11  | 17-dek | Shaharlararo transport bazasi: poyezd, avtobus, samolyot — vaqt, narx, havola (Afrosiyob, Haramayn, ichki reyslar)           |       |
| 12  | 18-dek | Reja tuzuvchi umumlashadi: har bosqich o'z mehmonxonasi, o'tish kunlari (Umra tuzuvchisi asosida)                            |       |
| 13  | 19-dek | Safar yaratish: bir nechta shahar qo'shish, tartibini o'zgartirish — oddiy va tushunarli                                     |       |
| 14  | 20-dek | Har bo'lakka reys (bir tomonga), boshqa aeroportdan qaytish (MED ga borib JED dan); server funksiyasi                        |       |
| 15  | 21-dek | Yo'nalish xaritasi va kunma-kun jadval bo'laklar bilan                                                                       |       |
| 16  | 22-dek | "Necha kun yetadi": har shahar uchun eng kam va qulay kun; kunlarni shaharlarga o'zi bo'lish                                 |       |
| 17  | 23-dek | Oson boshlash: "Qayerga, qayerdan, qachon, necha kishi, byudjet" → bir bosishda butun reja; tayyor namunalar (Umra, Turkiya) |       |
| 18  | 24-dek | Sayqal, testlar, 3-APK                                                                                                       |       |

## 3-bosqich: Yangi shaharlar va davlat ma'lumotlari

Har shahar: ~20–25 joy (koordinata, tavsif, rasm, inglizcha tarjima), restoranlar, shahar ichi transporti,
aeroport, shaharlararo yo'llar. Hozir 20 shahar, 16 davlat → 32 shahar.

| Kun | Sana   | Ish                                                                                                        | Holat |
| --- | ------ | ---------------------------------------------------------------------------------------------------------- | ----- |
| 19  | 25-dek | Davlat ma'lumotlari: O'zbekiston fuqarolari uchun viza, hujjatlar, valyuta, SIM, favqulodda raqamlar       |       |
| 20  | 26-dek | Toshkent, Kapadokiya                                                                                       |       |
| 21  | 27-dek | Trabzon, Abu-Dabi                                                                                          |       |
| 22  | 28-dek | Doha, Qohira                                                                                               |       |
| 23  | 29-dek | Hurg'ada, Qozon                                                                                            |       |
| 24  | 30-dek | Sankt-Peterburg, Bishkek va Issiqko'l                                                                      |       |
| 25  | 31-dek | Bali, Phuket                                                                                               |       |
| 26  | 1-yan  | Yangi shaharlarning shaharlararo yo'llari, tarjimalar, tekshiruv                                           |       |
| 27  | 2-yan  | To'liq sinov (hamma shaharlar, Umra, ko'p shaharli), xatolar, 4-APK                                        |       |
| 28  | 3-yan  | Play Market: production AAB, do'kon sahifasi, skrinshotlar, "Ma'lumotlar xavfsizligi"; topshirishga tayyor |       |

## Sizdan kerak bo'ladigan ishlar

- 15-dek atrofida: Play Console akkaunti ($25), Zento emaili, yopiq test uchun 12 ta testchi (14 kun).
- APK chiqqan kunlari (15-dek, 24-dek, 2-yan): telefonda sinab, xatolarni yuborish.
- Supabase sbp\_ tokenni bekor qilish, Google client secret'ni yangilash (agar hali qilinmagan bo'lsa).
