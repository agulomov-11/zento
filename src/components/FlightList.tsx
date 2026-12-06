import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePrice } from '../currency';
import { City } from '../destinations/types';
import { airlineName, dayOf, Flight, hhmm, Leg, searchFlights, searchLink } from '../flights';
import { tr, useI18n } from '../i18n';
import { colors } from '../theme';
import { formatDate } from '../utils';
import { Icon } from './ui';

type Props = {
  from: string;
  city: City;
  depart: string;
  ret: string;
  selected: string | null;
  onSelect: (f: Flight) => void;
};

/** Sana bo'yicha topilgan reyslar: tanlansa — qo'nish va uchish vaqti rejaga o'zi yoziladi */
export default function FlightList({ from, city, depart, ret, selected, onSelect }: Props) {
  useI18n();
  const formatUsd = usePrice();
  // Qaysi so'rovning javobi turibdi: so'rov o'zgarsa — javob kelguncha "qidirilmoqda"
  const key = `${from}|${city.id}|${depart}|${ret}`;
  const [result, setResult] = useState<{ key: string; flights: Flight[]; sample: boolean } | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    let alive = true;
    searchFlights({ from, city, depart, ret }).then((r) => alive && setResult({ key, ...r }));
    return () => {
      alive = false;
    };
  }, [key, from, city, depart, ret]);

  const state = { loading: result?.key !== key, flights: result?.flights ?? [], sample: !!result?.sample };
  if (state.loading) {
    return (
      <View style={st.loading}>
        <ActivityIndicator color={colors.primary} />
        <Text style={st.muted}>{tr('Reyslar qidirilmoqda…')}</Text>
      </View>
    );
  }
  if (!state.flights.length) {
    return (
      <View style={{ gap: 8 }}>
        <Text style={st.muted}>{tr("Bu sanalarga tayyor narx topilmadi — vaqtni o'zingiz kiriting.")}</Text>
        {!!city.iata && city.iata !== from && (
          <Pressable onPress={() => Linking.openURL(searchLink(from, city.iata, depart, ret))} style={st.buy} accessibilityRole="link">
            <Text style={st.buyText}>{tr("Aviasales'da bu sanalarga reys qidirish")}</Text>
            <Icon name="external-link" size={14} color={colors.primary} />
          </Pressable>
        )}
      </View>
    );
  }

  const shown = all ? state.flights : state.flights.slice(0, 3);
  return (
    <View style={{ gap: 8 }}>
      {state.sample && (
        <View style={st.sample}>
          <Icon name="info" size={14} color="#8A5A00" />
          <Text style={st.sampleText}>{tr('Namuna reyslar: haqiqiy narx va vaqtlar server ulangach chiqadi.')}</Text>
        </View>
      )}
      {shown.map((f, i) => {
        const on = selected === f.id;
        return (
          <Pressable
            key={f.id}
            onPress={() => onSelect(f)}
            style={[st.card, on && st.cardOn]}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`${airlineName(f.airline)} ${hhmm(f.out.depart)}`}
          >
            <View style={st.head}>
              <Text style={st.airline} numberOfLines={1}>
                {airlineName(f.airline)}
              </Text>
              {i === 0 && !all && <Text style={st.cheap}>{tr('Eng arzon')}</Text>}
              <Text style={st.price}>{formatUsd(f.price)}</Text>
            </View>
            <LegRow icon="arrow-up-right" leg={f.out} />
            {f.back && <LegRow icon="arrow-down-left" leg={f.back} />}
            {on && (
              <Pressable onPress={() => Linking.openURL(f.link)} style={st.buy} accessibilityRole="link">
                <Text style={st.buyText}>{tr("Aviasales'da ko'rish va sotib olish")}</Text>
                <Icon name="external-link" size={14} color={colors.primary} />
              </Pressable>
            )}
          </Pressable>
        );
      })}
      {state.flights.length > 3 && !all && (
        <Pressable onPress={() => setAll(true)} hitSlop={6}>
          <Text style={st.more}>{tr('Yana {n} ta reys', { n: state.flights.length - 3 })}</Text>
        </Pressable>
      )}
      <Text style={st.muted}>{tr('Narx — 1 kishi uchun, borish-qaytish, taxminiy.')}</Text>
    </View>
  );
}

function LegRow({ icon, leg }: { icon: 'arrow-up-right' | 'arrow-down-left'; leg: Leg }) {
  const nextDay = dayOf(leg.arrive) > dayOf(leg.depart);
  const h = Math.floor(leg.minutes / 60);
  const m = leg.minutes % 60;
  return (
    <View style={st.leg}>
      <Icon name={icon} size={16} color={colors.muted} />
      <Text style={st.legDate}>{formatDate(dayOf(leg.depart))}</Text>
      <Text style={st.legTime}>
        {hhmm(leg.depart)} → {hhmm(leg.arrive)}
        {nextDay ? <Text style={st.plus}> +1</Text> : null}
      </Text>
      <Text style={st.legMeta} numberOfLines={1}>
        {m ? tr('{h} s {m} d', { h, m }) : tr('{h} soat', { h })} ·{' '}
        {leg.transfers ? tr("{n} ta o'tish", { n: leg.transfers }) : tr("to'g'ri")}
      </Text>
    </View>
  );
}

const st = StyleSheet.create({
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  muted: { fontSize: 12, color: colors.muted, lineHeight: 17 },
  sample: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#FFF6E5', borderRadius: 10, padding: 8 },
  sampleText: { flex: 1, fontSize: 12, color: '#8A5A00' },
  card: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 16, padding: 12, gap: 6, backgroundColor: '#fff' },
  cardOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  airline: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
  cheap: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.success,
    backgroundColor: '#E3F7F1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  price: { fontSize: 16, fontWeight: '800', color: colors.primary },
  leg: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legDate: { fontSize: 12, color: colors.muted, width: 64 },
  legTime: { fontSize: 15, fontWeight: '700', color: colors.text },
  plus: { fontSize: 11, color: colors.danger, fontWeight: '800' },
  legMeta: { flex: 1, fontSize: 12, color: colors.muted, textAlign: 'right' },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 2 },
  buyText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  more: { fontSize: 14, fontWeight: '700', color: colors.primary, textAlign: 'center', paddingVertical: 4 },
});
