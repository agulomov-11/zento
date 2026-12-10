# Zento server (Supabase)

Ilova serversiz ham ishlaydi (hisoblar qurilmada, reyslar — "namuna"). Server ulansa:

- **Aviabiletlar** — Travelpayouts (Aviasales) narxlari `flights` funksiyasi orqali;
- **Hisobni o'chirish** — `delete-account` funksiyasi (Google Play talabi);
- keyingi bosqichda: Supabase Auth hisoblari va sayohatlarni sinxronlash (`profiles`, `trips` jadvallari).

## O'rnatish

1. [supabase.com](https://supabase.com) → **New project** (region: Frankfurt yoki eng yaqini).
2. **SQL Editor** → `migrations/20261206000000_init.sql` mazmunini qo'yib, **Run**.
3. **Edge Functions** → `flights` va `delete-account` funksiyalarini yaratish
   (yoki Supabase CLI bilan: `supabase functions deploy flights` va `supabase functions deploy delete-account`).
   `_shared/` papkasi ikkalasiga ham kerak.
4. **Edge Functions → Secrets** (maxfiy kalitlar faqat shu yerda turadi):
   - `TRAVELPAYOUTS_TOKEN` — Travelpayouts kabinetidagi API token;
   - `TRAVELPAYOUTS_MARKER` — hamkor raqami (ixtiyoriy: berilmasa kodning o'zidagi `817778` ishlatiladi).

   `SUPABASE_URL` va `SUPABASE_SERVICE_ROLE_KEY` Supabase tomonidan o'zi beriladi.

5. **Project Settings → API**: `Project URL` va `anon public` kalitini ilovaga bering
   (`.env` yoki `eas.json` → `env`):

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```

   Bu ikkisi ochiq kalit — ilova ichida turishi normal, ma'lumotlar RLS bilan himoyalangan.
   **`service_role` kalitini hech qachon ilovaga yoki chatga qo'ymang.**

## Tekshirish

```bash
curl "https://xxxx.supabase.co/functions/v1/flights?origin=TAS&destination=IST&depart=2027-05-03&return=2027-05-07&tz=Europe/Istanbul&originTz=Asia/Tashkent" \
  -H "Authorization: Bearer $EXPO_PUBLIC_SUPABASE_ANON_KEY"
```

`{"flights":[...]}` qaytsa — ulangan. `503 not_configured` — `TRAVELPAYOUTS_TOKEN` qo'yilmagan.

## Email tasdiqlash xati va "Email tasdiqlandi" sahifasi

Ro'yxatdan o'tgan foydalanuvchiga Zento nomidan chiroyli (o'zbekcha + inglizcha) xat boradi; havolani bosgach
`https://agulomov-11.github.io/zento/confirmed.html` ochiladi: "Email tasdiqlandi!" va **Zento ilovasini ochish** tugmasi
(Android'da ilova bo'lmasa — web versiya). Havola eskirgan bo'lsa, o'sha sahifa "Havola eskirgan" deb ko'rsatadi.

1. **Authentication → URL Configuration**
   - Site URL: `https://agulomov-11.github.io/zento`
   - Redirect URLs: `https://agulomov-11.github.io/zento/confirmed.html` va `zento://auth-callback`
2. **Authentication → Emails → Templates → Confirm signup**
   - Subject: `Zento: emailingizni tasdiqlang · Confirm your email`
   - Body: [`templates/confirmation.html`](templates/confirmation.html) mazmunini to'liq nusxalab qo'ying → **Save**.
3. **Authentication → Emails → SMTP Settings** (xat "Zento" nomidan va hamma foydalanuvchilarga borishi uchun)
   Supabase'ning o'z pochtasi soatiga bir necha xat yuboradi va faqat loyiha a'zolariga yetkazadi — haqiqiy
   foydalanuvchilar uchun o'z SMTP kerak. Eng oddiy yo'l — `zentour.support@gmail.com`:
   - Google hisobida 2 bosqichli tasdiqlashni yoqing → **App passwords** → "Zento" nomli parol yarating (16 belgi).
   - Supabase'da: Enable custom SMTP → Sender email `zentour.support@gmail.com`, Sender name `Zento`,
     Host `smtp.gmail.com`, Port `587`, Username `zentour.support@gmail.com`, Password — o'sha App password.
   - Gmail kuniga ~500 ta xat yuboradi; foydalanuvchilar ko'paysa Resend/Brevo kabi xizmatga o'ting.
   - App password — maxfiy: faqat Supabase sozlamasiga kiriting, kodga yoki chatga qo'ymang.
