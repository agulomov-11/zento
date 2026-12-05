# Zento — Travel Planner 🧳

**Zento** — sayohatlarni rejalashtirish uchun ilova. Bitta kod (TypeScript, Expo / React Native) Android, iPhone va brauzerda (web) ishlaydi.

> Avvalgi Kotlin (Android) va Swift (iOS) versiyalari `archive/` papkasida saqlangan va endi yangilanmaydi — qarang: [archive/README.md](archive/README.md).

## Imkoniyatlar

- **✨ Aqlli kunlik reja**: foydalanuvchi faqat shahar nomini yozadi — Zento har kunga ishlarni taklif qiladi:
  - joylar har kuni bitta hududda jamlanadi (bugun Eski shahar, ertaga Bosfor bo'yi…), yopiq kunlar hisobga olinadi;
  - tushlik va kechki ovqat yaqin joydan, **byudjet uslubiga** qarab (🎒 Tejamkor / 🧳 O'rtacha / 💎 Hashamatli);
  - **moslashuv**: oldingi kuni nechta ishga ulgurgan bo'lsangiz, shuncha ish taklif qilinadi (hammasiga ulgursangiz — ko'proq), ulgurmaganlari keyingi kunga o'tadi;
  - har bir taklifni belgilash yoki 🔄 bilan boshqasiga almashtirish, yoki **butun sayohatga** bir bosishda reja tuzish.
  - Bazadagi shaharlar: Istanbul, Antalya, Dubay, Samarqand, Buxoro, Xiva, Parij, Rim, London, Xelsinki.
- **Sayohatlar ro'yxati**: manzil, sanalar, holat (kutilmoqda / davom etmoqda / yakunlangan)
- **Kunlik reja**: har bir kun uchun vaqt, joy va izoh bilan tadbirlar, bajarilganini belgilash
- **Byudjet**: xarajatlar toifalar bo'yicha, qolgan summa, kunlik o'rtacha limit
- **Jomadon ro'yxati**: standart buyumlar + o'zingiz qo'shganlar, tayyorgarlik foizi
- Ma'lumotlar qurilmada saqlanadi (AsyncStorage). Keyingi bosqich: email bilan ro'yxatdan o'tish va telefon ↔ sayt sinxronlash (Supabase)

## Ishga tushirish

```bash
npm install
npx expo start
```

Telefoningizga **Expo Go** ilovasini o'rnating va terminaldagi QR-kodni skanerlang.
Brauzerda ko'rish uchun: `npx expo start --web`.

## Tuzilma

```
App.tsx                    – asosiy holat va navigatsiya
src/screens/               – TripListScreen, TripDetailScreen
src/components/            – formalar (TripForm, ActivityForm, ExpenseForm) va UI elementlari
src/components/SuggestionCard.tsx, TripPlanSheet.tsx – Zento takliflari (kunlik / butun sayohat)
src/planner.ts             – reja tuzuvchi: hudud, byudjet, moslashuv, ovqatlanish
src/destinations/          – shaharlar bazasi (joylar, ish vaqtlari, narxlar, maslahatlar)
src/utils.ts               – sana, pul formatlash, yordamchi funksiyalar
src/storage.ts             – ma'lumotlarni saqlash
```

## 📱 Telefonda ishlatish (Windows kompyuter bilan)

**iPhone va Android — hozir, bepul (Expo Go):**

1. Telefonga App Store / Play Market'dan **Expo Go** ni o'rnating.
2. Kompyuterda: `npm install` va `npx expo start`.
3. iPhone kamerasi (Android'da Expo Go ichidagi skaner) bilan QR-kodni skanerlang.
   Telefon va kompyuter bitta Wi-Fi'da bo'lishi kerak (yoki `npx expo start --tunnel`).

**Alohida ilova sifatida o'rnatish (EAS Build — bulutda yig'iladi, Mac kerak emas):**

- Android APK: `npm i -g eas-cli`, `eas login`, `eas build -p android --profile preview` → APK havolasi.
- iPhone: Apple Developer Program a'zoligi kerak (yiliga $99). So'ng `eas build -p ios` va `eas submit -p ios` → TestFlight orqali o'rnatasiz.

## GitHub Actions

Har bir `push` da avtomatik tekshiruv ishlaydi (**Actions** bo'limi): TypeScript tekshiruvi va web build.
