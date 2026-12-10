import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { currencyInfo, fromUsd, toUsd } from '../currency';
import { City } from '../destinations/types';
import { tr, useI18n } from '../i18n';
import { STYLE_INFO } from '../planner';
import { useLive } from '../store/live';
import { useDepartureCode } from '../store/settings';
import { colors } from '../theme';
import { CostKey, CostLine, roomsOf, travelersOf, tripCost } from '../tripCost';
import { Trip } from '../types';
import { formatMoney, parseAmount } from '../utils';
import { Button, Card, Field, Icon, Sheet } from './ui';

type Props = { trip: Trip; city: City | null; onChange: (t: Trip) => void };

const FLIGHT_KIND: Record<'estimate' | 'auto' | 'picked' | 'manual', () => string> = {
  estimate: () => tr('taxminiy'),
  auto: () => tr('eng arzon reys'),
  picked: () => tr('tanlangan reys'),
  manual: () => tr('siz kiritgan'),
};

/** "hozirgina", "5 daqiqa oldin", "3 soat oldin", "2 kun oldin" */
export function ago(at: number, now = Date.now()): string {
  const min = Math.max(0, Math.round((now - at) / 60_000));
  if (min < 1) return tr('hozirgina');
  if (min < 60) return tr('{n} daqiqa oldin', { n: min });
  const h = Math.round(min / 60);
  if (h < 24) return tr('{n} soat oldin', { n: h });
  return tr('{n} kun oldin', { n: Math.round(h / 24) });
}

const ICON: Record<CostKey, string> = { flight: '✈️', hotel: '🏨', food: '🍽️', sights: '🎟️', transport: '🚕', docs: '🛂' };

/**
 * "Safar narxi" kartasi: kishilar va xonalar soni, har bir xarajat turi (aviabilet, mehmonxona,
 * ovqat, joylar, transport, viza/sug'urta), jami — hammaga va kishi boshiga.
 */
export default function TripCostCard({ trip, city, onChange }: Props) {
  useI18n();
  const from = useDepartureCode();
  useLive(); // kurs yoki narx jadvali yangilansa — qayta hisoblanadi
  const [flightSheet, setFlightSheet] = useState(false);
  const people = travelersOf(trip);
  const rooms = roomsOf(trip);
  const cost = tripCost(trip, city, from);
  // Taxminiy summalar valyuta qadamiga yaxlitlanadi (so'm — mingtagacha)
  const step = currencyInfo(trip.currency).step;
  const money = (usd: number) => formatMoney(Math.round(fromUsd(usd, trip.currency) / step) * step, trip.currency);

  const setPeople = (n: number) => {
    const travelers = Math.max(1, Math.min(20, n));
    // Xonalar qo'lda tanlanmagan bo'lsa — o'zi (har 2 kishiga bitta); kishidan ko'p bo'lmaydi
    const r = trip.rooms === undefined ? undefined : Math.min(trip.rooms, travelers);
    onChange({ ...trip, travelers, rooms: r });
  };
  const setRooms = (n: number) => onChange({ ...trip, rooms: Math.max(1, Math.min(people, n)) });

  const detail = (l: CostLine): string => {
    if (!cost) return '';
    switch (l.key) {
      case 'flight':
        if (!l.usd) return tr("Uchish shahringizning o'zi");
        return [
          `${people} × ${money(cost.flightEach)}`,
          cost.openJaw ? tr('ikki bir tomonlama bilet') : '',
          FLIGHT_KIND[cost.flightKind](),
          // Reys narxi kurs va jadvaldan alohida tekshiriladi — o'z vaqti bilan
          (cost.flightKind === 'auto' || cost.flightKind === 'picked') && trip.flightCheckedAt ? ago(trip.flightCheckedAt) : '',
        ]
          .filter(Boolean)
          .join(' · ');
      case 'hotel':
        return tr('{n} kecha × {r} xona · {price}/kecha', { n: cost.nights, r: rooms, price: money(cost.hotelNight) });
      case 'food':
        return tr('{d} kun × {p} kishi', { d: cost.days, p: people });
      case 'sights':
        return l.usd ? tr('Rejadagi joylarga kirish') : tr("Reja tuzilgach qo'shiladi");
      case 'transport':
        return tr('Shahar ichida va aeroport taksisi');
      case 'docs':
        return cost.docsNote ? tr(cost.docsNote) : tr('Kerak emas');
    }
  };
  const label: Record<CostKey, string> = {
    flight: tr('Aviabilet'),
    hotel: tr('Mehmonxona'),
    food: tr('Ovqat'),
    sights: tr('Joylar'),
    transport: tr('Transport'),
    docs: tr("Viza va sug'urta"),
  };

  const over = cost && trip.budget > 0 ? fromUsd(cost.total, trip.currency) - trip.budget : null;

  return (
    <Card>
      <View style={st.head}>
        <Text style={st.title}>{tr('Safar narxi')}</Text>
        <Text style={st.badge}>
          {STYLE_INFO[trip.style ?? 2].icon} {tr(STYLE_INFO[trip.style ?? 2].label)}
        </Text>
      </View>

      <View style={st.steppers}>
        <Stepper icon="user" label={tr('Kishilar')} value={people} onChange={setPeople} min={1} max={20} />
        <Stepper icon="key" label={tr('Xonalar')} value={rooms} onChange={setRooms} min={1} max={people} />
      </View>

      {!cost ? (
        <Text style={st.hint}>{tr("Bu manzil Zento bazasida yo'q — narxni hisoblab bo'lmaydi. Xarajatlarni pastda yozib boring.")}</Text>
      ) : (
        <>
          {cost.lines.map((l) => {
            const row = (
              <View style={st.line}>
                <Text style={st.icon}>{ICON[l.key]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={st.lineLabel}>{label[l.key]}</Text>
                  <Text style={st.lineDetail}>{detail(l)}</Text>
                </View>
                <Text style={[st.lineValue, !l.usd && { color: colors.muted }]}>{l.usd ? money(l.usd) : '—'}</Text>
                {l.key === 'flight' ? <Icon name="edit-2" size={14} color={colors.primary} /> : null}
              </View>
            );
            return l.key === 'flight' ? (
              <Pressable
                key={l.key}
                onPress={() => setFlightSheet(true)}
                accessibilityRole="button"
                accessibilityLabel={tr('Aviabilet narxini kiritish')}
              >
                {row}
              </Pressable>
            ) : (
              <View key={l.key}>{row}</View>
            );
          })}
          <View style={st.total}>
            <View style={st.totalRow}>
              <Text style={st.totalLabel}>{tr('Jami ({n} kishi)', { n: people })}</Text>
              <Text style={st.totalValue}>{money(cost.total)}</Text>
            </View>
            {people > 1 && (
              <View style={st.totalRow}>
                <Text style={st.perLabel}>{tr('Kishi boshiga')}</Text>
                <Text style={st.perValue}>{money(cost.perPerson)}</Text>
              </View>
            )}
            {over !== null && (
              <Text style={[st.budget, { color: over > 0 ? colors.danger : colors.success }]}>
                {over > 0
                  ? tr('Byudjetdan {money} oshadi', { money: formatMoney(over, trip.currency) })
                  : tr("Byudjetga sig'adi, {money} qoladi", { money: formatMoney(-over, trip.currency) })}
              </Text>
            )}
            <Text style={st.hint}>{tr("Narxlar taxminiy — mo'ljal uchun. Aviabilet narxini bosib o'zgartirish mumkin.")}</Text>
            <Updated trip={trip} />
          </View>
        </>
      )}

      <Sheet visible={flightSheet} title={tr('Aviabilet narxi')} onClose={() => setFlightSheet(false)}>
        <FlightPrice
          trip={trip}
          onSave={(usd) => {
            // Qo'lda kiritilgan narx internetdan yangilanmaydi; bo'sh — yana avtomatik
            onChange({
              ...trip,
              flightPrice: usd,
              flightSource: usd === undefined ? undefined : 'manual',
              flightId: undefined,
              flightCheckedAt: undefined,
              flightFrom: undefined,
              flightLink: undefined,
            });
            setFlightSheet(false);
          }}
        />
      </Sheet>
    </Card>
  );
}

/** Kurs va narxlar qachon yangilangani, "Yangilash" tugmasi */
function Updated({ trip }: { trip: Trip }) {
  const live = useLive();
  const info = currencyInfo(trip.currency);
  // Kurs va narx jadvali vaqti; reys narxi vaqti aviabilet qatorida alohida ko'rsatiladi
  const at = Math.max(live.rates?.at ?? 0, live.pricesAt ?? 0);
  const parts = [
    info.code === 'USD'
      ? ''
      : tr('1$ = {rate}', { rate: formatMoney(info.code === 'RUB' ? info.perUsd : Math.round(info.perUsd), info.code) }) +
        (live.rates ? ` (${tr('Markaziy bank')})` : ''),
    at ? tr('yangilandi {ago}', { ago: ago(at) }) : tr('internetdan hali olinmadi'),
  ].filter(Boolean);
  return (
    <View style={st.updated}>
      <Icon name="clock" size={13} color={colors.muted} />
      <Text style={st.updatedText}>{parts.join(' · ')}</Text>
      {live.refreshing ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <Pressable
          onPress={() => live.refreshNow(trip)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={tr('Narxlarni yangilash')}
        >
          <Text style={st.refresh}>{tr('Yangilash')}</Text>
        </Pressable>
      )}
    </View>
  );
}

function FlightPrice({ trip, onSave }: { trip: Trip; onSave: (usd: number | undefined) => void }) {
  useI18n();
  const [value, setValue] = useState(trip.flightPrice !== undefined ? String(fromUsd(trip.flightPrice, trip.currency)) : '');
  const [error, setError] = useState('');
  const save = () => {
    const v = value.trim();
    if (!v) return onSave(undefined);
    const n = parseAmount(v);
    if (!(n >= 0)) return setError(tr("Summani to'g'ri kiriting"));
    onSave(toUsd(n, trip.currency));
  };
  return (
    <>
      <Field
        label={tr('Bir kishi uchun, borish-qaytish ({currency})', { currency: trip.currency })}
        value={value}
        onChangeText={setValue}
        keyboardType="numeric"
        placeholder="0"
        error={error}
      />
      <Text style={[st.hint, { marginBottom: 14 }]}>{tr("Bo'sh qoldirsangiz — Zento taxminiy narxni hisoblaydi.")}</Text>
      <Button title={tr('Saqlash')} onPress={save} />
    </>
  );
}

function Stepper({
  icon,
  label,
  value,
  onChange,
  min,
  max,
}: {
  icon: 'user' | 'key';
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
}) {
  return (
    <View style={st.stepper}>
      <Icon name={icon} size={16} color={colors.muted} />
      <Text style={st.stepLabel} numberOfLines={1}>
        {label}
      </Text>
      <Pressable
        onPress={() => value > min && onChange(value - 1)}
        style={[st.stepBtn, value <= min && { opacity: 0.35 }]}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`${label} −`}
      >
        <Icon name="minus" size={16} color={colors.primary} />
      </Pressable>
      <Text style={st.stepValue} accessibilityLabel={`${label}: ${value}`}>
        {value}
      </Text>
      <Pressable
        onPress={() => value < max && onChange(value + 1)}
        style={[st.stepBtn, value >= max && { opacity: 0.35 }]}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`${label} +`}
      >
        <Icon name="plus" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  badge: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  steppers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, marginBottom: 6 },
  stepper: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stepLabel: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { minWidth: 22, textAlign: 'center', fontSize: 17, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { fontSize: 20, width: 28, textAlign: 'center' },
  lineLabel: { fontSize: 15, fontWeight: '700', color: colors.text },
  lineDetail: { fontSize: 12, color: colors.muted, marginTop: 2 },
  lineValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  total: { marginTop: 10, gap: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontSize: 16, fontWeight: '800', color: colors.text },
  totalValue: { fontSize: 20, fontWeight: '800', color: colors.primary },
  perLabel: { fontSize: 14, color: colors.muted },
  perValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  budget: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  hint: { fontSize: 12, color: colors.muted, marginTop: 6, lineHeight: 17 },
  updated: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  updatedText: { flex: 1, fontSize: 12, color: colors.muted },
  refresh: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
