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

## 📱 Telefonda ishlatish (Windows kompyuter bilan)

**iPhone va Android — hozir, bepul (Expo Go):**
1. Telefonga App Store / Play Market'dan **Expo Go** ni o'rnating.
2. Kompyuterda: `npm install` va `npx expo start`.
3. iPhone kamerasi (Android'da Expo Go ichidagi skaner) bilan QR-kodni skanerlang.
   Telefon va kompyuter bitta Wi-Fi'da bo'lishi kerak (yoki `npx expo start --tunnel`).

**Alohida ilova sifatida o'rnatish (EAS Build — bulutda yig'iladi, Mac kerak emas):**
- Android APK: `npm i -g eas-cli`, `eas login`, `eas build -p android --profile preview` → APK havolasi.
- iPhone: Apple Developer Program a'zoligi kerak (yiliga $99). So'ng `eas build -p ios` va `eas submit -p ios` → TestFlight orqali o'rnatasiz.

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

## GitHub Actions
Har bir `push` da avtomatik tekshiruv ishlaydi (**Actions** bo'limi):
- **Expo** — TypeScript tekshiruvi va web build
- **Android (Kotlin)** — APK yig'iladi, uni *Artifacts* bo'limidan yuklab olib telefonga o'rnatish mumkin
- **iOS (Swift)** — macOS serverda Swift kodi kompilyatsiya qilinadi (Mac'siz tekshirish)
