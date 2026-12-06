/**
 * Hisobni butunlay o'chirish (Google Play talabi: foydalanuvchi ilova ichidan hisobini o'chira olishi kerak).
 * Chaqiruvchining o'zi o'chiriladi; profil va sayohatlar "on delete cascade" bilan birga ketadi.
 *
 * POST /functions/v1/delete-account   (Authorization: Bearer <foydalanuvchi tokeni>)
 */
import { createClient } from 'npm:@supabase/supabase-js@2';
import { cors, json } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!jwt) return json({ error: 'auth' }, 401);

  // Supabase bu ikkisini funksiyaga o'zi beradi; service role kaliti faqat serverda qoladi
  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
    auth: { persistSession: false },
  });
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data.user) return json({ error: 'auth' }, 401);

  const del = await admin.auth.admin.deleteUser(data.user.id);
  if (del.error) return json({ error: 'delete' }, 500);
  return json({ ok: true });
});
