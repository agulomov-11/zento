import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { currencyInfo, fromUsd, toUsd } from '../currency';
import { hotelArea, MADINA } from '../destinations/prices';
import { City } from '../destinations/types';
import { tr, useI18n } from '../i18n';
import { areaName, cityName } from '../i18n/data';
import { airbnbLink, bookingLink } from '../links';
import { useLive } from '../store/live';
import { colors } from '../theme';
import { HotelStay, hotelStays, roomsOf, travelersOf } from '../tripCost';
import { Trip } from '../types';
import { formatMoney, formatRange, parseAmount } from '../utils';
import { Button, Card, Field, Icon, Sheet } from './ui';

type Props = { trip: Trip; city: City | null; onChange: (t: Trip) => void };

/** Uslub bo'yicha qanday mehmonxona nazarda tutilgan */
const CLASS: Record<1 | 2 | 3, string> = { 1: '2–3★', 2: '3–4★', 3: '5★' };

/**
 * "Mehmonxona" kartasi: har bir turish joyi (Umra'da ikkita) — hudud, sanalar, kishilar va xonalar,
 * bir kechalik narx (shahar, uslub va hudud bo'yicha taxminiy yoki o'zingiz kiritgan) va
 * shu ma'lumotlar bilan to'ldirilgan Booking va Airbnb qidiruvi.
 */
export default function HotelCard({ trip, city, onChange }: Props) {
  useI18n();
  useLive(); // narx jadvali yoki kurs yangilansa — qayta chiziladi
  const [editing, setEditing] = useState<HotelStay | null>(null);
  if (!city) return null;
  const stays = hotelStays(trip, city).filter((s) => s.nights > 0);
  if (!stays.length) return null;
  const people = travelersOf(trip);
  const rooms = roomsOf(trip);
  const style = trip.style ?? 2;
  const step = currencyInfo(trip.currency).step;
  const money = (usd: number) => formatMoney(Math.round(fromUsd(usd, trip.currency) / step) * step, trip.currency);

  const setPrice = (stay: HotelStay, usd: number | undefined) => {
    if (stay.stop === null) onChange({ ...trip, hotelPrice: usd });
    else onChange({ ...trip, stops: trip.stops?.map((s, i) => (i === stay.stop ? { ...s, hotelPrice: usd } : s)) });
    setEditing(null);
  };

  return (
    <Card>
      <Text style={st.title}>{stays.length > 1 ? tr('Mehmonxonalar') : tr('Mehmonxona')}</Text>
      {stays.map((s, i) => {
        const q = { stay: s, city, adults: people, rooms, style };
        // Umra shahri ikki qismli: har mehmonxona o'z shahri bilan
        const town = s.key === MADINA ? tr('Madina') : s.key === 'makka' ? tr('Makka') : cityName(city);
        // Hudud shahar o'rtachasidan qanchaga farq qiladi (yaxlitlangan narxdan emas, koeffitsientdan)
        const diff = s.manual ? 0 : Math.round(((hotelArea(s.cityId, s.area)?.factor ?? 1) - 1) * 100);
        return (
          <View key={`${s.key}-${s.checkin}`} style={[st.stay, i > 0 && st.divider]}>
            <View style={st.row}>
              <Text style={st.icon}>🏨</Text>
              <View style={{ flex: 1 }}>
                <Text style={st.place}>{s.area ? `${town} · ${areaName(s.area)}` : town}</Text>
                <Text style={st.detail}>{tr('{dates} · {n} kecha', { dates: formatRange(s.checkin, s.checkout), n: s.nights })}</Text>
                <Text style={st.detail}>{tr('{p} kishi, {r} xona', { p: people, r: rooms })}</Text>
              </View>
            </View>

            <Pressable
              onPress={() => setEditing(s)}
              style={st.price}
              accessibilityRole="button"
              accessibilityLabel={tr('Mehmonxona narxini kiritish')}
            >
              <View style={{ flex: 1 }}>
                <Text style={st.night}>{tr('{price} / kecha', { price: money(s.night) })}</Text>
                <Text style={st.detail}>
                  {s.manual
                    ? tr('siz kiritgan')
                    : `${tr('taxminiy')} · ${CLASS[style]}${diff ? ` · ${diff > 0 ? tr('hudud {n}% qimmatroq', { n: diff }) : tr('hudud {n}% arzonroq', { n: -diff })}` : ''}`}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={st.total}>{money(s.night * s.nights * rooms)}</Text>
                <Text style={st.detail}>{tr('{n} kecha × {r} xona', { n: s.nights, r: rooms })}</Text>
              </View>
              <Icon name="edit-2" size={14} color={colors.primary} />
            </Pressable>

            <View style={st.links}>
              <Button title="Booking.com" onPress={() => Linking.openURL(bookingLink(q))} style={{ flex: 1 }} />
              <Button title="Airbnb" variant="ghost" onPress={() => Linking.openURL(airbnbLink(q))} style={{ flex: 1 }} />
            </View>
          </View>
        );
      })}
      <Text style={st.hint}>
        {tr('Havola sanalar, hudud, kishilar va xonalar bilan ochiladi. Bron qilgach narxini kiriting — safar narxi aniqlashadi.')}
      </Text>

      <Sheet visible={!!editing} title={tr('Mehmonxona narxi')} onClose={() => setEditing(null)}>
        {editing && (
          <HotelPrice
            key={`${editing.key}-${editing.checkin}`}
            stay={editing}
            currency={trip.currency}
            onSave={(usd) => setPrice(editing, usd)}
          />
        )}
      </Sheet>
    </Card>
  );
}

function HotelPrice({ stay, currency, onSave }: { stay: HotelStay; currency: string; onSave: (usd: number | undefined) => void }) {
  useI18n();
  const [value, setValue] = useState(stay.manual ? String(fromUsd(stay.night, currency)) : '');
  const [error, setError] = useState('');
  const save = () => {
    const v = value.trim();
    if (!v) return onSave(undefined);
    const n = parseAmount(v);
    if (!(n > 0)) return setError(tr("Summani to'g'ri kiriting"));
    onSave(toUsd(n, currency));
  };
  return (
    <>
      <Field
        label={tr('Bir xona, bir kecha ({currency})', { currency })}
        value={value}
        onChangeText={setValue}
        keyboardType="numeric"
        placeholder={String(fromUsd(stay.night, currency))}
        error={error}
      />
      <Text style={[st.hint, { marginBottom: 14 }]}>{tr("Bo'sh qoldirsangiz — Zento taxminiy narxni hisoblaydi.")}</Text>
      <Button title={tr('Saqlash')} onPress={save} />
    </>
  );
}

const st = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 4 },
  stay: { paddingTop: 10, gap: 10 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 14 },
  row: { flexDirection: 'row', gap: 10 },
  icon: { fontSize: 22, width: 28, textAlign: 'center' },
  place: { fontSize: 16, fontWeight: '800', color: colors.text },
  detail: { fontSize: 12, color: colors.muted, marginTop: 2 },
  price: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.bg, borderRadius: 14, padding: 12 },
  night: { fontSize: 15, fontWeight: '800', color: colors.text },
  total: { fontSize: 15, fontWeight: '700', color: colors.text },
  links: { flexDirection: 'row', gap: 10 },
  hint: { fontSize: 12, color: colors.muted, marginTop: 10, lineHeight: 17 },
});
