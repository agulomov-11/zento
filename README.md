# Sayohat Rejasi 🧳

Sayohatlarni rejalashtirish uchun mobil ilova. Bitta ilovaning uchta versiyasi bor:

| Papka | Til | Platforma | Qanday ochiladi |
|---|---|---|---|
| `/` (ildiz) | TypeScript (Expo / React Native) | Android + iOS + Web | VS Code, `npx expo start` |
| `kotlin-android/` | Kotlin (Jetpack Compose) | Android | Android Studio |
| `swift-ios/` | Swift (SwiftUI) | iPhone | Xcode (faqat Mac) |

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

## Kotlin (Android) versiyasi
1. Android Studio'ni o'rnating.
2. **File → Open** → `kotlin-android` papkasini tanlang.
3. Gradle sinxronlanishini kuting, so'ng ▶️ **Run** (emulyator yoki USB orqali ulangan telefon).

Terminaldan: `cd kotlin-android && ./gradlew assembleDebug` → `app/build/outputs/apk/debug/app-debug.apk`

## Swift (iOS) versiyasi
Mac va Xcode 15+ kerak.
1. `brew install xcodegen`
2. `cd swift-ios && xcodegen` → `SayohatRejasi.xcodeproj` yaratiladi
3. Xcode'da oching va ▶️ Run (iPhone simulyatori yoki telefon).

XcodeGen'siz: Xcode → New Project → iOS App (nomi `SayohatRejasi`, SwiftUI) → `swift-ios/SayohatRejasi` ichidagi `.swift` fayllarni loyihaga sudrab tashlang.
