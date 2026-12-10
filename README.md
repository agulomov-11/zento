# Zento — Travel Planner

[![Expo (TypeScript)](https://github.com/agulomov-11/zento/actions/workflows/expo.yml/badge.svg)](https://github.com/agulomov-11/zento/actions/workflows/expo.yml)

**Zento** — sayohatni rejalashtirish ilovasi. Foydalanuvchi shahar va sanalarni tanlaydi, Zento har kunga yaqin joylar va ovqatlanishni taklif qiladi, yo'nalish, byudjet va jomadonni yuritadi.
Bitta TypeScript kodi (Expo SDK 58, React Native 0.88) **Android, iPhone va web**da ishlaydi.

> Avvalgi Kotlin (Android) va Swift (iOS) versiyalari `archive/` papkasida — ular endi yangilanmaydi ([archive/README.md](archive/README.md)).

## Imkoniyatlar

| Bo'lim               | Nima qiladi                                                                                                                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Kirish**           | Email + parol bilan ro'yxatdan o'tish / kirish, "Meni eslab qol", mehmon rejimi. Animatsiyali splash.                                                                                                                         |
| **Bosh sahifa**      | Hozirgi sayohat, 9 ta mashhur yo'nalish karuseli (cheksiz aylanadi), shahar qidiruvi.                                                                                                                                         |
| **Aqlli reja**       | Tartib: reys vaqti → mehmonxona → joylar. Tanlangan joylar kunlarga bo'linadi: yaqinlari bir kunga, shahar tashqarisidagilari alohida kunga; birinchi kun mehmonxona atrofida, ovqat kun yo'li ustida (byudjet uslubiga mos). |
| **Joylar**           | Har bir joy — rasmli kartochka (Wikimedia Commons), qisqa izoh va maslahat. Kunlar teng taqsimlanadi, yetib kelish va ketish reysi vaqti hisobga olinadi.                                                                     |
| **Yo'nalish**        | Hamma kunlar rejalangach ochiladi: butun sayohat kunma-kun vaqt chizig'ida — reys, joylar, ular orasidagi yo'l (piyoda / metro / parom, vaqt va narx), bo'sh vaqt, xaritada ochish.                                           |
| **Byudjet, jomadon** | Xarajatlar toifalar bo'yicha, qolgan summa, kunlik limit; standart va o'z buyumlaringiz bilan jomadon ro'yxati.                                                                                                               |
| **Zento AI**         | Savol-javob yordamchisi (hozir oflayn — Zento bazasidan javob beradi, kunlik limit bilan). Javobdagi rejani bir bosishda sayohatga qo'shadi.                                                                                  |
| **Xaridlar**         | Aviachipta, mehmonxona va chiptalar uchun shahar/sana to'ldirilgan havolalar.                                                                                                                                                 |
| **Valyuta**          | Narxlar so'm, USD yoki RUB'da (taxminiy kurs bilan).                                                                                                                                                                          |
| **Tillar**           | O'zbekcha va inglizcha. Kirish sahifasidagi tugmalardan yoki Profil → ⚙ Sozlamalar → Til orqali almashadi; joylar, shaharlar, transport va AI javoblari ham tarjima qilingan.                                                 |

Bazada **47 ta shahar, 25 davlat** bor (Istanbul, Dubay, Samarqand, Makka va Madina, Parij, Seul, Bangkok, Tokio, Singapur, Maldiv, Termiz va boshqalar) — har birida joylar, ish vaqtlari, narxlar, hududlar va jamoat transporti.

## Ishga tushirish

Talablar: Node.js 22, npm.

```bash
npm install
npx expo start          # QR-kodni telefondagi Expo Go bilan skanerlang
npx expo start --web    # brauzerda
```

Telefon va kompyuter bitta Wi-Fi'da bo'lishi kerak. Bo'lmasa: `npx expo start --tunnel` (`@expo/ngrok` kerak bo'ladi).

## Skriptlar

| Buyruq              | Vazifasi                                               |
| ------------------- | ------------------------------------------------------ |
| `npm test`          | Jest testlari (`npm run test:watch` — kuzatish)        |
| `npm run lint`      | ESLint (`eslint-config-expo` + Prettier qoidalari)     |
| `npm run typecheck` | TypeScript (`strict`)                                  |
| `npm run format`    | Prettier bilan formatlash (`format:check` — tekshiruv) |
| `npm run doctor`    | `expo-doctor` — paket va konfiguratsiya mosligi        |

Paket qo'shishda doim `npx expo install <paket>` ishlating — SDK'ga mos versiyani tanlaydi.

## Arxitektura

```
src/
├── app/                      Expo Router marshrutlari (har bir fayl — ekran)
│   ├── _layout.tsx           ildiz: provayderlar, splash, kirish/ilova himoyasi, ErrorBoundary
│   ├── sign-in.tsx           kirish va ro'yxatdan o'tish
│   ├── (tabs)/               pastki menyu: index (bosh), trips, ai, shop, profile
│   ├── settings.tsx          sozlamalar: til, valyuta, uchish shahri, hisob, litsenziyalar (Profil → ⚙)
│   └── trip/[id].tsx         sayohat sahifasi
├── store/                    ilova holati (React Context)
│   ├── trips.tsx             sayohatlar: useTrips()
│   ├── settings.tsx          sozlamalar va hisob: useSettings()
│   ├── chat.tsx              AI suhbati: useChat()
│   ├── ui.tsx                umumiy oynalar (sayohat formasi, tariflar): useUI()
│   └── usePersisted.ts       AsyncStorage'ga yuklash/saqlash hook'i
├── screens/                  ekranlar (marshrutdan props oladi, navigatsiyani bilmaydi)
│   └── trip/                 sayohat sahifasi tablari: Reja, Byudjet, Jomadon + sarlavha
├── components/               qayta ishlatiladigan UI (ui.tsx — tugma, karta, Sheet va h.k.)
├── destinations/             shaharlar bazasi
│   ├── data.ts               CITIES, POPULAR_CITIES — yagona kirish nuqtasi
│   ├── cities/               shaharlar ma'lumoti (core, asia-caucasus, extended, new)
│   ├── transit.ts            shahar transporti va hududlar orasidagi yo'llar
│   ├── photos.ts             shahar rasmlari (litsenziyalari bilan)
│   ├── placePhotos.ts        joylar rasmlari (Wikimedia Commons havolalari, mualliflari bilan)
│   └── descriptions.ts       joylar haqida qisqa izohlar
├── planner.ts                reja tuzuvchi: hudud, temp, ovqatlanish, kunlik taklif
├── itinerary.ts              butun sayohat: tanlangan joylarni kunlarga bo'lish, yo'l tartibi, ovqat
├── route.ts                  kunlik yo'nalish, reyslar, bo'sh vaqt, xarita havolalari
├── ai.ts                     Zento AI javoblari (keyin — Claude)
├── auth.ts, sha256.ts        lokal hisoblar (vaqtinchalik, pastga qarang)
├── currency.ts               valyuta va narx formatlash (usePrice)
├── i18n/                     tillar: tr() (kalit — o'zbekcha matn), en.ts — interfeys,
│                             places.en.ts va cities.ts — baza tarjimasi
└── __tests__/                Jest testlari
```

**Qatlamlar.** `app/` faqat navigatsiya va holatni ekranga ulaydi; `screens/` va `components/` props bilan ishlaydi; `planner.ts`, `itinerary.ts`, `route.ts`, `ai.ts`, `currency.ts` — sof funksiyalar (React'siz), shuning uchun alohida test qilinadi.

**Holat.** Uchta do'kon (`trips`, `settings`, `chat`) `AppProviders` ichida. `usePersisted` ma'lumotni bir marta yuklaydi va har o'zgarishda saqlaydi; yuklangan qiymatni qayta yozmaydi.

**Navigatsiya.** Expo Router. Kirmagan foydalanuvchi uchun `Stack.Protected` faqat `sign-in` ni ochadi; kirgach — `(tabs)` va `trip/[id]`. Android "orqaga" tugmasini navigatorlar o'zi boshqaradi.

**Tillar.** `tr("O'zbekcha matn", { o'zgaruvchi })` — kalit o'zbekcha matnning o'zi, inglizcha lug'atdan olinadi, topilmasa o'zbekcha qoladi. Til o'zgarganda `useI18n()` chaqirgan komponentlar qayta chiziladi. Bazaga yangi joy qo'shilsa, `places.en.ts`ga tarjima yoziladi — aks holda test xato beradi. Foydalanuvchi yozgan matn tarjima qilinmaydi.

**Formalar.** Har bir forma `Sheet` (Modal) ichida alohida komponent: Modal yopilganda tarkibi o'chadi, shuning uchun ochilganda holat `initial` qiymatdan yangidan olinadi — qayta tiklash effektlari yo'q.

## Sifat

- **TypeScript `strict`**, ESLint (React Compiler qoidalari bilan) — `eslint-disable` izohlarisiz.
- **Testlar**: reja tuzuvchi, yo'nalish, tillar (tarjima to'liqligi), valyuta, sanalar, hisob va parol xeshi, sozlamalar, do'konlar, xato ekrani. Baza yaxlitligi ham tekshiriladi (joy id'lari takrorlanmaydi, har bir joy ma'lum hududda).
- **CI** (GitHub Actions, har `push`da): `npm ci` → typecheck → lint → Prettier → testlar → expo-doctor → web build.

## Bilish kerak

- **Server (Supabase):** jadvallar va funksiyalar `supabase/` papkasida, o'rnatish — [`supabase/README.md`](supabase/README.md). Server ulanmaguncha aviabiletlar "namuna" deb ko'rsatiladi.
- **Safar bosqichlari (`src/stops.ts`):** safar bir yoki bir necha shahardan iborat (`Trip.stops`: shahar, kechalar, mehmonxona hududi va narxi). Bosqichsiz eski safar — bitta bosqich deb o'qiladi, ma'lumot o'zgartirilmaydi. Asosiy shahar — `tripCity(trip)` (birinchi bosqich, bo'lmasa manzil). Mehmonxona, narx, viza (har davlatga), namoz vaqtlari — har bosqich o'z shahri bo'yicha. Xotiradan va serverdan kelgan safar `sanitizeTrip` (`src/tripSchema.ts`) orqali o'qiladi: buzuq maydonlar tuzatiladi, bu versiya bilmaydigan maydonlar saqlanadi.
- **Shaharlararo yo'l (`src/transfers.ts`):** ma'lum yo'llar `data/prices.json` → `routes` da (`"a-b": [[tur, nom, daqiqa, narx, havola], ...]`, ikki tomonga ham, birinchisi — tavsiya). Bazada yo'q yo'l masofaga qarab taxmin qilinadi. Tanlangan tur — `Stop.transfer`. Uydan reys — `src/tripFlights.ts`: borish birinchi shaharga, qaytish oxirgisidan (farq qilsa — ikki bir tomonlama bilet). Safar formasida yo'nalish `StopsEditor` bilan tuziladi: kechalar `balanceStops` bilan safar muddatiga tenglanadi.
- **Necha kun yetadi (`src/daysNeeded.ts`):** shahar joylarining vaqtidan eng kam (1-darajali, kuniga 8 soat) va qulay (1–2-darajali, kuniga 6 soat) kunlar; `splitNights` kechalarni shaharlarga qulay kunlarga mutanosib bo'ladi.
- **Oson boshlash (`src/quickPlan.ts`, `src/templates.ts`):** yangi safar saqlanganda reja darhol tuziladi (1-darajali joylar, tavsiya mehmonxona hududi, Umra bosqichlari); formada tayyor namunalar.
- **Davlat ma'lumotlari (`src/countryInfo.ts`):** valyuta, SIM, favqulodda raqamlar, rozetka va maslahatlar; viza narxi va izohi — `data/prices.json` → `countries`.
- **Bosqichli reja (`src/tripPlan.ts`):** `buildTripItinerary` — bitta shahar uchun `buildItinerary`, Umra uchun `buildUmraItinerary` (`src/umraPlan.ts`), qolgan ko'p shaharli safar uchun har bosqich alohida tuziladi va `mergeStages` bilan birlashadi. O'tish kuni: yo'lga chiqish (samolyot 12:00, 8 soatdan uzun yer yo'li 08:00, qolgani 11:00), yetib kelish = yo'l vaqti + soat mintaqasi farqi; yer yo'lida vokzal shahar markazida deb olinadi. Yo'lning o'zi rejada `move-N` joy (narxi 0 — narx transportda).
- **Hisoblar — Supabase Auth.** `.env` da server kalitlari bo'lsa, kirish va ro'yxatdan o'tish serverda, sayohatlar hisob bilan sinxronlanadi (`src/sync.ts`: eng yangi holat g'olib, o'chirilganlar belgilanadi). Kalitlar bo'lmasa (testlar, web namuna) — hisoblar qurilmada, parol tuz bilan SHA-256 orqali xeshlanadi.
- **Narxlar bazada AQSh dollarida.** Ilova ochilganda (va fondan 30 daqiqadan keyin qaytganda) hammasi yangilanadi (`src/store/live.tsx`):
  - **valyuta kursi** — Markaziy bank (cbu.uz), ochilmasa zaxira manba; internet bo'lmasa — oxirgi olingan kurs;
  - **narx jadvali** — mehmonxona, ovqat, transport, viza: [`data/prices.json`](data/prices.json). Faylni GitHub'da o'zgartirish kifoya — ilovalar keyingi ochilishda yangi narxlarni oladi (APK yangilash shart emas);
  - **aviabilet** — kelgusi safarlar uchun (ilova ochilganda 6 soatda bir, safar ochilganda 30 daqiqada bir): tanlangan reysning yangi narxi yoki eng arzon reys. Qo'lda kiritilgan narx o'zgarmaydi.
- **Web'ni joylashtirish**: Expo Router bitta sahifali ilova (SPA). Server noma'lum yo'llarni (`/trip/...`, `/profile`) `index.html`ga yo'naltirishi kerak, aks holda sahifani yangilaganda 404 chiqadi.

## Telefonga o'rnatish (EAS Build)

- Android APK: `npx eas-cli@latest build -p android --profile preview`
- iPhone: Apple Developer Program a'zoligi kerak, so'ng `eas build -p ios` va `eas submit -p ios` (TestFlight).

## Keyingi bosqichlar

2. Zento AI'ni Claude'ga ulash (Supabase Edge Function orqali, kalit serverda).
