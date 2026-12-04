import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { City } from '../destinations/types';
import { areaLabel, DayPlan, formatUsd, MEAL_LABEL, placeIcon, STYLE_INFO, suggestTrip } from '../planner';
import { colors } from '../theme';
import { Trip } from '../types';
import { formatDate, tripDays } from '../utils';
import { Button, Sheet } from './ui';

type Props = {
  visible: boolean;
  trip: Trip;
  city: City;
  onClose: () => void;
  onApply: (plans: DayPlan[]) => void;
};

/** Butun sayohat uchun kunma-kun reja taklifi: "bugun shu, ertaga shu" */
export default function TripPlanSheet({ visible, trip, city, onClose, onApply }: Props) {
  const plans = useMemo(() => (visible ? suggestTrip(trip, city) : []), [visible, trip, city]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const days = tripDays(trip.startDate, trip.endDate);

  useEffect(() => setSelected(new Set(plans.map((p) => p.date))), [plans]);

  const toggle = (d: string) =>
    setSelected((prev) => {
      const s = new Set(prev);
      if (!s.delete(d)) s.add(d);
      return s;
    });

  const chosen = plans.filter((p) => selected.has(p.date));
  const total = chosen.reduce((s, p) => s + p.estCost, 0);
  const style = STYLE_INFO[trip.style ?? 2];

  return (
    <Sheet visible={visible} title={`${city.flag} ${city.name}: butun reja`} onClose={onClose}>
      <Text style={st.intro}>
        {city.intro} Joylar har kuni bitta hududda jamlangan, ovqatlanish — “{style.label}” uslubiga mos.
      </Text>
      {plans.length > 0 && plans[0].pace.note && <Text style={st.pace}>📈 {plans[0].pace.note}</Text>}
      {plans.length === 0 && (
        <Text style={st.empty}>Bo'sh kunlar qolmadi yoki bazadagi joylarning hammasi rejangizda bor 🎉</Text>
      )}
      {plans.map((p) => {
        const on = selected.has(p.date);
        const n = days.indexOf(p.date) + 1;
        return (
          <Pressable key={p.date} onPress={() => toggle(p.date)} style={[st.day, !on && { opacity: 0.55 }]}>
            <View style={st.dayHead}>
              <View style={[st.check, on && st.checkOn]}>{on && <Text style={st.checkMark}>✓</Text>}</View>
              <Text style={st.dayTitle}>
                {n}-kun · {formatDate(p.date, true)}
              </Text>
              <Text style={st.cost}>{formatUsd(p.estCost)}</Text>
            </View>
            {p.area && <Text style={st.area}>📍 {areaLabel(p.area)}</Text>}
            {p.items.map((it) => (
              <Text key={it.key} style={[st.item, it.meal && { color: colors.muted }]} numberOfLines={1}>
                <Text style={st.time}>{it.time}</Text> {placeIcon(it.place)} {it.meal ? `${MEAL_LABEL[it.meal]}: ` : ''}
                {it.place.name}
                {it.carriedActivityId ? ' ⏭' : ''}
              </Text>
            ))}
          </Pressable>
        );
      })}
      {plans.length > 0 && (
        <>
          <Text style={st.note}>
            Kunni bosib olib tashlashingiz mumkin. Qo'shgandan keyin har bir kunni alohida o'zgartira olasiz. Narxlar
            taxminiy, 1 kishi uchun.
          </Text>
          <Button
            title={`${chosen.length} kunni rejaga qo'shish · ${formatUsd(total)}`}
            onPress={() => onApply(chosen)}
            disabled={chosen.length === 0}
          />
        </>
      )}
    </Sheet>
  );
}

const st = StyleSheet.create({
  intro: { fontSize: 14, color: colors.muted, lineHeight: 20, marginBottom: 10 },
  pace: { fontSize: 13, color: '#8A5A12', backgroundColor: '#FDEBD3', padding: 10, borderRadius: 10, marginBottom: 10, lineHeight: 18 },
  empty: { fontSize: 15, color: colors.text, paddingVertical: 20, textAlign: 'center' },
  day: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, marginBottom: 10, backgroundColor: '#fff' },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  dayTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  cost: { fontSize: 13, fontWeight: '700', color: colors.primary },
  area: { fontSize: 12, color: colors.muted, marginBottom: 6, marginLeft: 32 },
  item: { fontSize: 14, color: colors.text, paddingVertical: 2, marginLeft: 32 },
  time: { fontWeight: '700', color: '#8A5A12' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 13 },
  note: { fontSize: 12, color: colors.muted, marginVertical: 10, lineHeight: 17 },
});
