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
