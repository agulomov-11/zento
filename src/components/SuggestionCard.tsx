import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { City, MealType, Place } from '../destinations/types';
import { usePrice } from '../currency';
import { areaLabel, DayPlan, freeTimeOf, nearbyMeals, PlanItem, scheduleDay, suggestDayInTrip } from '../planner';
import { colors, shadow } from '../theme';
import { Trip } from '../types';
import PlaceCard from './PlaceCard';
import { Button, Icon } from './ui';
import { tr, useI18n } from '../i18n';
import { areaName, placeName, placeTip } from '../i18n/data';

type Props = {
  trip: Trip;
  city: City;
  date: string;
  onApply: (items: PlanItem[]) => void;
};

/** Kunga nechta joy varianti ko'rsatiladi */
const MAX_PLACES = 5;
/** Har bir ovqat uchun nechta variant */
const MAX_MEALS = 4;

/**
 * Tanlangan kun uchun Zento taklifi.
 * "Boriladigan joylar" — 4–5 ta variant, foydalanuvchi o'zi belgilaydi.
 * "Ovqatlanish" — tanlangan joylarga yaqin 3–4 ta variant (tushlik va kechki ovqat).
 */
export default function SuggestionCard({ trip, city, date, onApply }: Props) {
  useI18n();
  const formatUsd = usePrice();
  // Faqat rejaga ta'sir qiladigan o'zgarishlarda qayta hisoblanadi (jomadon va h.k. emas)
  const { activities, startDate, endDate, style: tripStyle, arrival, departure } = trip;
  const plan: DayPlan = useMemo(
    () => suggestDayInTrip({ activities, startDate, endDate, style: tripStyle, arrival, departure }, city, date),
    [activities, startDate, endDate, tripStyle, arrival, departure, city, date],
  );
  const hasOwnPlan = trip.activities.some((a) => a.date === date && a.kind !== 'ovqat');
  const style = trip.style ?? 2;

  /** Joy variantlari: Zento tanlaganlari + yaqin hududdagi muqobillar */
  const options: PlanItem[] = useMemo(() => {
    const picked = plan.items.filter((i) => !i.meal);
    const extra = plan.alternatives
      .slice(0, Math.max(0, MAX_PLACES - picked.length))
      .map((p) => ({ key: `p-${p.id}`, place: p, time: '' }));
    return [...picked, ...extra];
  }, [plan]);

  const defaultMeal = (m: MealType) => plan.items.find((i) => i.meal === m)?.place.id ?? null;

  const [open, setOpen] = useState(!hasOwnPlan);
  const zentoPicks = () => new Set(plan.items.filter((i) => !i.meal).map((i) => i.key));
  const [selected, setSelected] = useState<Set<string>>(zentoPicks);
  const [lunchId, setLunchId] = useState<string | null>(() => defaultMeal('tushlik'));
  const [dinnerId, setDinnerId] = useState<string | null>(() => defaultMeal('kechki'));

  // Reja yoki kun o'zgarsa — tanlov Zento taklifiga qaytadi.
  // Effekt o'rniga render paytida moslashtiriladi (React: "Adjusting state when a prop changes").
  const [seen, setSeen] = useState({ plan, date, hasOwnPlan });
  if (seen.plan !== plan) {
    setSeen((prev) => ({ ...prev, plan }));
    setSelected(zentoPicks());
    setLunchId(defaultMeal('tushlik'));
    setDinnerId(defaultMeal('kechki'));
  }
  if (seen.date !== date || seen.hasOwnPlan !== hasOwnPlan) {
    setSeen((prev) => ({ ...prev, date, hasOwnPlan }));
    setOpen(!hasOwnPlan);
  }

  const chosenSights = options.filter((o) => selected.has(o.key));
  const areas = chosenSights.length ? chosenSights.map((o) => o.place.area) : plan.area ? [plan.area] : [];
  const eatenBefore = useMemo(
    () => new Set(trip.activities.filter((a) => a.kind === 'ovqat' && a.placeId && a.date !== date).map((a) => a.placeId as string)),
    [trip.activities, date],
  );

  const mealOptions = (m: MealType, current: string | null): Place[] => {
    const list = nearbyMeals(city, m, areas, style, eatenBefore);
    const top = list.slice(0, MAX_MEALS);
    // Tanlangan joy o'z o'rnida qoladi (boshiga ko'chmaydi — ro'yxat sakramasin).
    // Faqat ro'yxatdan tushib qolgan bo'lsa (masalan, boshqa joylar tanlansa) — oxirgi o'ringa qo'yiladi.
    if (!current || top.some((p) => p.id === current)) return top;
    const cur = city.places.find((p) => p.id === current);
    return cur ? [...top.slice(0, MAX_MEALS - 1), cur] : top;
  };
  // Kech yetib kelinadigan kunga tushlik, erta ketiladigan kunga kechki ovqat taklif qilinmaydi
  const lunchOptions = plan.window.start <= 14 * 60 ? mealOptions('tushlik', lunchId) : [];
  const dinnerOptions = plan.window.end >= 20 * 60 ? mealOptions('kechki', dinnerId) : [];

  const lunch = lunchOptions.find((p) => p.id === lunchId) ?? null;
  const dinner = dinnerOptions.find((p) => p.id === dinnerId) ?? null;
  const schedule = scheduleDay(chosenSights, lunch, dinner, plan.window);
  const free = freeTimeOf(schedule, plan.window);
  const timeOf = new Map(schedule.map((i) => [i.place.id, i.time]));
  const cost = schedule.reduce((sum, i) => sum + i.place.cost, 0);
  const hours = chosenSights.reduce((h, i) => h + i.place.hours, 0);

  if (options.length === 0) {
    return hasOwnPlan ? null : (
      <View style={[st.collapsed, { backgroundColor: colors.auroraLight }]}>
        <Icon name="sun" size={18} color={colors.aurora} />
        <Text style={[st.collapsedText, { color: colors.text }]}>
          {tr('Shahardagi asosiy joylar oldingi kunlarga taqsimlandi — bu kun erkin dam olish uchun.')}
        </Text>
      </View>
    );
  }

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} style={({ pressed }) => [st.collapsed, pressed && { opacity: 0.85 }]}>
        <View style={st.spark}>
          <Icon name="zap" size={16} color="#fff" />
        </View>
        <Text style={st.collapsedText}>{tr("Zento'dan yana taklif ko'rish")}</Text>
        <Icon name="chevron-right" size={20} color={colors.primary} />
      </Pressable>
    );
  }

  const toggle = (key: string) =>
    setSelected((prev) => {
      const s = new Set(prev);
      if (!s.delete(key)) s.add(key);
      return s;
    });

  return (
    <View style={st.card}>
      {/* Sarlavha */}
      <View style={st.header}>
        <View style={st.spark}>
          <Icon name="zap" size={16} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>{tr('Zento taklifi')}</Text>
          <Text style={st.sub}>
            {plan.area ? `${areaLabel(plan.area)} · ` : ''}
            {hasOwnPlan ? tr("vaqt qolsa qo'shing") : tr("o'zingizga yoqqanini tanlang")}
          </Text>
        </View>
        {hasOwnPlan && (
          <Pressable onPress={() => setOpen(false)} hitSlop={10} style={st.closeBtn}>
            <Icon name="x" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>

      {date === startDate && arrival ? (
        <View style={st.pace}>
          <Icon name="navigation" size={15} color={colors.primary} />
          <Text style={st.paceText}>
            {tr('{arrival} da yetib kelasiz — reja joylashib olganingizdan keyin, {fmt} dan boshlanadi.', {
              arrival,
              fmt: fmt(plan.window.start),
            })}
          </Text>
        </View>
      ) : null}
      {date === endDate && departure ? (
        <View style={st.pace}>
          <Icon name="navigation" size={15} color={colors.primary} />
          <Text style={st.paceText}>
            {tr("Reys {departure} da — {fmt} gacha aeroportga yo'lga chiqing.", { departure, fmt: fmt(plan.window.end) })}
          </Text>
        </View>
      ) : null}
      {plan.pace.note && (
        <View style={st.pace}>
          <Icon name="trending-up" size={15} color={colors.primary} />
          <Text style={st.paceText}>{plan.pace.note}</Text>
        </View>
      )}

      {/* Boriladigan joylar */}
      <View style={st.sectionRow}>
        <Text style={st.section}>{tr('Boriladigan joylar')}</Text>
        <Text style={st.count}>{tr('{length}/{length2} tanlandi', { length: chosenSights.length, length2: options.length })}</Text>
      </View>
      {options.map((o) => (
        <PlaceCard
          key={o.key}
          place={o.place}
          time={selected.has(o.key) ? timeOf.get(o.place.id) : undefined}
          selected={selected.has(o.key)}
          badge={o.carriedActivityId ? tr('Ulgurmagan edingiz') : undefined}
          onPress={() => toggle(o.key)}
        />
      ))}

      {/* Ovqatlanish */}
      <MealGroup title={tr('Tushlik')} icon="coffee" options={lunchOptions} value={lunchId} onChange={setLunchId} timeOf={timeOf} />
      <MealGroup title={tr('Kechki ovqat')} icon="sunset" options={dinnerOptions} value={dinnerId} onChange={setDinnerId} timeOf={timeOf} />

      {free && chosenSights.length > 0 && (
        <View style={st.free}>
          <Icon name="sun" size={16} color={colors.aurora} />
          <Text style={st.freeText}>
            <Text style={{ fontWeight: '800' }}>{tr("Bo'sh vaqt {from}–{to}.", { from: free.from, to: free.to })}</Text>{' '}
            {tr("Dam oling, bozor yoki do'konlarni aylaning, yoqqan joyga qayta boring.")}
          </Text>
        </View>
      )}

      {/* Yakun */}
      <View style={st.summary}>
        <View style={st.sumItem}>
          <Icon name="map-pin" size={15} color={colors.primary} />
          <Text style={st.sumText}>{tr('{length} ta joy', { length: chosenSights.length })}</Text>
        </View>
        <View style={st.sumItem}>
          <Icon name="clock" size={15} color={colors.primary} />
          <Text style={st.sumText}>{tr('~{v} soat', { v: Math.round(hours) })}</Text>
        </View>
        <View style={st.sumItem}>
          <Icon name="credit-card" size={15} color={colors.primary} />
          <Text style={st.sumText}>{formatUsd(cost)}</Text>
        </View>
      </View>
      <Button
        title={tr("Rejaga qo'shish ({length})", { length: schedule.length })}
        onPress={() => onApply(schedule)}
        disabled={schedule.length === 0}
        style={{ marginTop: 12 }}
      />
      <Text style={st.note}>{tr('Narx va ish vaqtlari taxminiy. Kartochkani bosib tanlang, “Batafsil” — maslahat.')}</Text>
    </View>
  );
}

function MealGroup({
  title,
  icon,
  options,
  value,
  onChange,
  timeOf,
}: {
  title: string;
  icon: 'coffee' | 'sunset';
  options: Place[];
  value: string | null;
  onChange: (id: string | null) => void;
  timeOf: Map<string, string>;
}) {
  useI18n();
  const formatUsd = usePrice();
  if (!options.length) return null;
  return (
    <>
      <View style={st.sectionRow}>
        <View style={st.mealTitle}>
          <Icon name={icon} size={16} color={colors.accent} />
          <Text style={st.section}>{title}</Text>
        </View>
        <Text style={st.count}>{value && timeOf.get(value) ? timeOf.get(value) : tr('yaqin joylar')}</Text>
      </View>
      {options.map((p) => {
        const on = p.id === value;
        return (
          <Pressable
            key={p.id}
            onPress={() => onChange(on ? null : p.id)}
            style={({ pressed }) => [st.meal, on && st.mealOn, pressed && { opacity: 0.9 }]}
          >
            <View style={[st.radio, on && st.radioOn]}>{on && <View style={st.radioDot} />}</View>
            <View style={{ flex: 1 }}>
              <Text style={[st.mealName, !on && { color: colors.text }]} numberOfLines={1}>
                {placeName(p)}
              </Text>
              <Text style={st.meta} numberOfLines={on ? 3 : 1}>
                {p.area !== '*' ? `${areaName(p.area)} · ` : ''}
                {formatUsd(p.cost)} · {'$'.repeat(p.tier ?? 2)}
                {on ? `\n${placeTip(p)}` : ''}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </>
  );
}

/** Daqiqa → "HH:MM" */
const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const st = StyleSheet.create({
  free: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: colors.auroraLight,
    padding: 12,
    borderRadius: 16,
    marginTop: 14,
  },
  freeText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  card: { backgroundColor: colors.card, borderRadius: 26, padding: 16, marginBottom: 14, ...shadow },
  collapsed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  collapsedText: { flex: 1, color: colors.primary, fontWeight: '700', fontSize: 15, lineHeight: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  spark: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 1 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F3F9', alignItems: 'center', justifyContent: 'center' },
  pace: { flexDirection: 'row', gap: 8, backgroundColor: colors.primaryLight, padding: 10, borderRadius: 14, marginTop: 12 },
  paceText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 18 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 8 },
  section: { fontSize: 15, fontWeight: '800', color: colors.text },
  mealTitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontSize: 12, fontWeight: '700', color: colors.muted },
  meta: { fontSize: 12, color: colors.muted, flexShrink: 1, lineHeight: 17 },
  meal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 6,
    backgroundColor: '#FBFBFE',
  },
  mealOn: { backgroundColor: colors.accentLight },
  mealName: { fontSize: 14, fontWeight: '700', color: colors.text },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F7F7FC',
    borderRadius: 16,
    padding: 12,
    marginTop: 14,
  },
  sumItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sumText: { fontSize: 14, fontWeight: '700', color: colors.text },
  note: { fontSize: 12, color: colors.muted, marginTop: 10, textAlign: 'center' },
});
