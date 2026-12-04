# Sayohat Rejasi 🧳

Sayohatlarni rejalashtirish uchun mobil ilova (Expo / React Native, TypeScript).

## Imkoniyatlar
- **Sayohatlar ro'yxati**: manzil, sanalar, holat (kutilmoqda / davom etmoqda / yakunlangan)
- **Kunlik reja**: har bir kun uchun vaqt, joy va izoh bilan tadbirlar, bajarilganini belgilash
- **Byudjet**: xarajatlar toifalar bo'yicha, qolgan summa, kunlik o'rtacha limit
- **Jomadon ro'yxati**: standart buyumlar + o'zingiz qo'shganlar, tayyorgarlik foizi
- Barcha ma'lumotlar qurilmada saqlanadi (AsyncStorage), internet kerak emas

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
src/utils.ts               – sana, pul formatlash, yordamchi funksiyalar
src/storage.ts             – ma'lumotlarni saqlash
```
