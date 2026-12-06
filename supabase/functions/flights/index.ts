/**
 * Aviabiletlar: Travelpayouts Data API orqali (oxirgi 48 soatda topilgan narxlar keshidan).
 * Token faqat shu serverda — ilovaga hech qachon yuborilmaydi.
 *
 * GET /functions/v1/flights?origin=TAS&destination=IST&depart=2027-05-03&return=2027-05-07
 *     &tz=Europe/Istanbul&originTz=Asia/Tashkent
 *
 * Sirlar (Supabase → Edge Functions → Secrets):
 *   TRAVELPAYOUTS_TOKEN  — majburiy
 *   TRAVELPAYOUTS_MARKER — ixtiyoriy (hamkorlik ID; berilmasa — DEFAULT_MARKER)
 */
import { cors, json } from '../_shared/cors.ts';
import { DEFAULT_MARKER, Flight, normalize, RawTicket } from '../_shared/flights.ts';

const IATA = /^[A-Z]{3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TZ = /^[A-Za-z]+(\/[A-Za-z_+-]+){1,2}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'GET') return json({ error: 'method' }, 405);

  const token = Deno.env.get('TRAVELPAYOUTS_TOKEN');
  if (!token) return json({ error: 'not_configured' }, 503);
  const marker = Deno.env.get('TRAVELPAYOUTS_MARKER') || DEFAULT_MARKER;

  const q = new URL(req.url).searchParams;
  const origin = (q.get('origin') ?? '').toUpperCase();
  const destination = (q.get('destination') ?? '').toUpperCase();
  const depart = q.get('depart') ?? '';
  const ret = q.get('return') ?? '';
  const tz = q.get('tz') ?? '';
  const originTz = q.get('originTz') ?? 'Asia/Tashkent';
  if (!IATA.test(origin) || !IATA.test(destination) || origin === destination) return json({ error: 'route' }, 400);
  if (!DATE.test(depart) || (ret && !DATE.test(ret)) || (ret && ret < depart)) return json({ error: 'dates' }, 400);
  if (!TZ.test(tz) || !TZ.test(originTz)) return json({ error: 'tz' }, 400);

  const params = new URLSearchParams({
    origin,
    destination,
    departure_at: depart,
    one_way: ret ? 'false' : 'true',
    currency: 'usd',
    sorting: 'price',
    unique: 'false',
    limit: '30',
    page: '1',
  });
  if (ret) params.set('return_at', ret);

  let body: { success?: boolean; data?: RawTicket[] };
  try {
    const r = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${params}`, {
      headers: { 'X-Access-Token': token, 'Accept-Encoding': 'gzip' },
    });
    if (!r.ok) return json({ error: 'upstream', status: r.status }, 502);
    body = await r.json();
  } catch {
    return json({ error: 'upstream' }, 502);
  }

  const seen = new Set<string>();
  const flights: Flight[] = [];
  for (const t of body.data ?? []) {
    const f = normalize(t, tz, originTz, marker);
    if (!f || seen.has(f.id)) continue;
    // Faqat so'ralgan kunlarga (kesh boshqa kunlarni ham qaytarishi mumkin)
    if (f.out.depart.slice(0, 10) !== depart || (ret && f.back && f.back.depart.slice(0, 10) !== ret)) continue;
    seen.add(f.id);
    flights.push(f);
  }
  // Narxlar 30 daqiqa keshlanadi (Travelpayouts ma'lumoti ham keshdan)
  return json({ flights }, 200, { 'Cache-Control': 'public, max-age=1800' });
});
