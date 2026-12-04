import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { City, Place } from '../destinations/types';
import { areaLabel, DayPlan, formatUsd, MEAL_LABEL, PlanItem, placeIcon, suggestDayInTrip } from '../planner';
import { colors } from '../theme';
import { Trip } from '../types';
import { Button } from './ui';

type Props = {
  trip: Trip;
  city: City;
  date: string;
  onApply: (items: PlanItem[]) => void;
};

/**
 * Tanlangan kun uchun Zento taklifi: foydalanuvchi keraklilarini belgilaydi,
 * yoqmaganini 🔄 bilan almashtiradi va rejaga qo'shadi.
 */
export default function SuggestionCard({ trip, city, date, onApply }: Props) {
  // Faqat rejaga ta'sir qiladigan o'zgarishlarda qayta hisoblanadi (jomadon va h.k. emas)
  const plan: DayPlan = useMemo(
    () => suggestDayInTrip(trip, city, date),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trip.activities, trip.style, trip.startDate, trip.endDate, city, date]
  );
  const hasOwnPlan = trip.activities.some((a) => a.date === date && a.kind !== 'ovqat');

  const [open, setOpen] = useState(!hasOwnPlan);
  const [items, setItems] = useState<PlanItem[]>(plan.items);
  const [selected, setSelected] = useState<Set<string>>(new Set(plan.items.map((i) => i.key)));
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setItems(plan.items);
    setSelected(new Set(plan.items.map((i) => i.key)));
    setExpanded(null);
  }, [plan]);

  useEffect(() => setOpen(!hasOwnPlan), [date, hasOwnPlan]);

  if (plan.items.length === 0 && plan.alternatives.length === 0) {
    return hasOwnPlan ? null : (
      <View style={st.collapsed}>
        <Text style={st.collapsedText}>🌿 Shahardagi asosiy joylar oldingi kunlarga taqsimlandi — bu kun erkin dam olish uchun.</Text>
      </View>
    );
  }

  const shownIds = new Set(items.map((i) => i.place.id));

  /** Elementni keyingi variant bilan almashtirish */
  const swap = (item: PlanItem) => {
    const pool: Place[] = item.meal
      ? plan.mealAlternatives.filter((p) => p.meal === item.meal)
      : plan.alternatives;
    const next = pool.find((p) => !shownIds.has(p.id));
    if (!next) return;
    const key = `${item.meal ? 'm' : 'p'}-${next.id}`;
    setItems((prev) => prev.map((i) => (i.key === item.key ? { key, place: next, time: i.time, meal: i.meal } : i)));
    setSelected((prev) => {
      const s = new Set(prev);
      if (s.delete(item.key)) s.add(key);
      return s;
    });
  };

  const toggle = (key: string) =>
    setSelected((prev) => {
      const s = new Set(prev);
      if (!s.delete(key)) s.add(key);
      return s;
    });

  const chosen = items.filter((i) => selected.has(i.key));
  const cost = chosen.reduce((sum, i) => sum + i.place.cost, 0);
  const sightCount = items.filter((i) => !i.meal).length;

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} style={({ pressed }) => [st.collapsed, pressed && { opacity: 0.8 }]}>
        <Text style={st.collapsedText}>✨ Zento'dan yana taklif ko'rish</Text>
        <Text style={st.chev}>›</Text>
      </Pressable>
    );
  }

  return (
    <View style={st.card}>
      <View style={st.header}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>✨ Zento taklifi</Text>
          <Text style={st.sub}>
            {sightCount > 0
              ? `${sightCount} ta ish${plan.area ? ` · ${areaLabel(plan.area)}` : ''} · ${formatUsd(plan.estCost)}`
              : hasOwnPlan
                ? "Bu kun rejangiz to'la. Vaqt qolsa, quyidagilarni ko'ring:"
                : "Asosiy joylar oldingi kunlarga taqsimlandi. Bu kunni dam olishga yoki quyidagilarga qoldiring:"}
          </Text>
        </View>
        {hasOwnPlan && (
          <Pressable onPress={() => setOpen(false)} hitSlop={10}>
            <Text style={st.close}>✕</Text>
          </Pressable>
        )}
      </View>

      {plan.pace.note && <Text style={st.pace}>📈 {plan.pace.note}</Text>}

      {items.map((it) => {
        const on = selected.has(it.key);
        const isOpen = expanded === it.key;
        return (
          <View key={it.key} style={st.row}>
            <Pressable onPress={() => toggle(it.key)} hitSlop={6} style={[st.check, on && st.checkOn]}>
              {on && <Text style={st.checkMark}>✓</Text>}
            </Pressable>
            <Pressable style={{ flex: 1 }} onPress={() => setExpanded(isOpen ? null : it.key)}>
              <View style={st.line}>
                <Text style={st.time}>{it.time}</Text>
                <Text style={[st.name, !on && { color: colors.muted }]} numberOfLines={isOpen ? undefined : 1}>
                  {placeIcon(it.place)} {it.meal ? `${MEAL_LABEL[it.meal]}: ` : ''}
                  {it.place.name}
                </Text>
              </View>
              <Text style={st.meta}>
                {it.carriedActivityId ? "⏭ Ulgurmagan edingiz · " : ''}
                {it.place.area !== '*' ? `${it.place.area} · ` : ''}
                {it.place.hours >= 1 ? `${it.place.hours} soat` : `${Math.round(it.place.hours * 60)} daq`} ·{' '}
                {formatUsd(it.place.cost)}
              </Text>
              {isOpen && <Text style={st.tip}>💡 {it.place.tip}</Text>}
            </Pressable>
            {!it.carriedActivityId && (
              <Pressable onPress={() => swap(it)} hitSlop={8} style={st.swap}>
                <Text style={st.swapText}>🔄</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      {sightCount === 0 && plan.alternatives.slice(0, 4).map((p) => (
        <Text key={p.id} style={st.alt}>
          {placeIcon(p)} {p.name} · {formatUsd(p.cost)}
        </Text>
      ))}

      {sightCount > 0 && (
        <>
          <Text style={st.note}>🔄 — boshqa variant · nomga bosing — maslahat. Narx va ish vaqtlari taxminiy.</Text>
          <Button
            title={`Rejaga qo'shish (${chosen.length}) · ${formatUsd(cost)}`}
            onPress={() => onApply(chosen)}
            disabled={chosen.length === 0}
            style={{ marginTop: 10 }}
          />
        </>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  card: {
    backgroundColor: '#FFFBF5',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F7D9B5',
    padding: 14,
    marginBottom: 14,
  },
  collapsed: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBF5',
    borderWidth: 1.5,
    borderColor: '#F7D9B5',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  collapsedText: { flex: 1, color: '#B5651D', fontWeight: '700', fontSize: 15 },
  chev: { color: '#B5651D', fontSize: 22, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  title: { fontSize: 17, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  close: { fontSize: 16, color: colors.muted, padding: 4 },
  pace: { fontSize: 13, color: '#8A5A12', backgroundColor: '#FDEBD3', padding: 10, borderRadius: 10, marginVertical: 6, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#F3E6D6' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkOn: { backgroundColor: colors.accent },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 13 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { fontSize: 12, fontWeight: '700', color: '#8A5A12', backgroundColor: '#FDEBD3', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden', flexShrink: 0 },
  name: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 3 },
  tip: { fontSize: 13, color: colors.text, marginTop: 6, lineHeight: 18 },
  swap: { paddingHorizontal: 4, paddingVertical: 2 },
  swapText: { fontSize: 17 },
  alt: { fontSize: 14, color: colors.text, paddingVertical: 6 },
  note: { fontSize: 12, color: colors.muted, marginTop: 10, lineHeight: 17 },
});
