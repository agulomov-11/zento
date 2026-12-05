import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { City } from '../destinations/types';
import { usePrice } from '../currency';
import { areaLabel, DayPlan, MEAL_LABEL, PlanItem, STYLE_INFO, suggestTrip } from '../planner';
import { kindStyle } from '../kinds';
import { colors } from '../theme';
import { Trip } from '../types';
import { formatDate, tripDays } from '../utils';
import { Button, Icon, Sheet } from './ui';
import { tr, useI18n } from '../i18n';
import { cityIntro, cityName, placeName } from '../i18n/data';

type Props = {
  visible: boolean;
  trip: Trip;
  city: City;
  onClose: () => void;
  onApply: (plans: DayPlan[]) => void;
};

/** Butun sayohat uchun kunma-kun reja taklifi: "bugun shu, ertaga shu" */
export default function TripPlanSheet({ visible, trip, city, onClose, onApply }: Props) {
  useI18n();
  return (
    <Sheet visible={visible} title={tr('{flag} {name}: butun reja', { flag: city.flag, name: cityName(city) })} onClose={onClose}>
      <TripPlanBody trip={trip} city={city} onApply={onApply} />
    </Sheet>
  );
}

/** Kun elementlari va bo'sh vaqt — vaqt tartibida */
function withFree(p: DayPlan): (PlanItem | 'free')[] {
  const list: (PlanItem | 'free')[] = [...p.items];
  if (!p.free) return list;
  const at = p.items.findIndex((i) => i.time > (p.free as { from: string }).from);
  list.splice(at < 0 ? list.length : at, 0, 'free');
  return list;
}

/** Sheet ochiq paytdagi tarkib: reja faqat ko'rinayotganda hisoblanadi, tanlov har ochilishda yangilanadi */
function TripPlanBody({ trip, city, onApply }: Pick<Props, 'trip' | 'city' | 'onApply'>) {
  useI18n();
  const formatUsd = usePrice();
  const plans = useMemo(() => suggestTrip(trip, city), [trip, city]);
  // Standart: hamma kunlar belgilangan
  const [selected, setSelected] = useState<Set<string>>(() => new Set(plans.map((p) => p.date)));
  const days = tripDays(trip.startDate, trip.endDate);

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
    <>
      <Text style={st.intro}>
        {tr('{intro} Joylar har kuni bitta hududda jamlangan, ovqatlanish — “{label}” uslubiga mos.', {
          intro: cityIntro(city),
          label: tr(style.label),
        })}
      </Text>
      {plans.length > 0 && plans[0].pace.note && <Text style={st.pace}>📈 {plans[0].pace.note}</Text>}
      {plans.length === 0 && <Text style={st.empty}>{tr("Bo'sh kunlar qolmadi yoki bazadagi joylarning hammasi rejangizda bor 🎉")}</Text>}
      {plans.map((p) => {
        const on = selected.has(p.date);
        const n = days.indexOf(p.date) + 1;
        return (
          <Pressable key={p.date} onPress={() => toggle(p.date)} style={[st.day, !on && { opacity: 0.55 }]}>
            <View style={st.dayHead}>
              <View style={[st.check, on && st.checkOn]}>{on && <Icon name="check" size={14} color="#fff" />}</View>
              <Text style={st.dayTitle}>{tr('{n}-kun · {date}', { n, date: formatDate(p.date, true) })}</Text>
              <Text style={st.cost}>{formatUsd(p.estCost)}</Text>
            </View>
            {p.area && <Text style={st.area}>{areaLabel(p.area)}</Text>}
            {withFree(p).map((it) => {
              if (it === 'free') {
                return (
                  <View key="free" style={st.itemRow}>
                    <Text style={st.time}>{p.free?.from}</Text>
                    <View style={[st.kind, { backgroundColor: colors.auroraLight }]}>
                      <Icon name="sun" size={12} color={colors.aurora} />
                    </View>
                    <Text style={[st.item, { color: colors.muted }]} numberOfLines={1}>
                      {tr("Bo'sh vaqt — dam olish, bozor, xarid")}
                    </Text>
                  </View>
                );
              }
              const k = kindStyle(it.place);
              return (
                <View key={it.key} style={st.itemRow}>
                  <Text style={st.time}>{it.time}</Text>
                  <View style={[st.kind, { backgroundColor: k.bg }]}>
                    <Icon name={k.icon} size={12} color={k.color} />
                  </View>
                  <Text style={[st.item, it.meal && { color: colors.muted }]} numberOfLines={1}>
                    {it.meal ? `${MEAL_LABEL[it.meal]}: ` : ''}
                    {it.meal ? `${tr(MEAL_LABEL[it.meal])}: ${placeName(it.place)}` : placeName(it.place)}
                  </Text>
                </View>
              );
            })}
          </Pressable>
        );
      })}
      {plans.length > 0 && (
        <>
          <Text style={st.note}>
            {tr(
              "Kunni bosib olib tashlashingiz mumkin. Qo'shgandan keyin har bir kunni alohida o'zgartira olasiz. Narxlar taxminiy, 1 kishi uchun.",
            )}
          </Text>
          <Button
            title={tr("{length} kunni rejaga qo'shish · {usd}", { length: chosen.length, usd: formatUsd(total) })}
            onPress={() => onApply(chosen)}
            disabled={chosen.length === 0}
          />
        </>
      )}
    </>
  );
}

const st = StyleSheet.create({
  intro: { fontSize: 14, color: colors.muted, lineHeight: 20, marginBottom: 10 },
  pace: {
    fontSize: 13,
    color: colors.text,
    backgroundColor: colors.primaryLight,
    padding: 10,
    borderRadius: 14,
    marginBottom: 10,
    lineHeight: 18,
  },
  empty: { fontSize: 15, color: colors.text, paddingVertical: 20, textAlign: 'center' },
  day: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 20, padding: 12, marginBottom: 10, backgroundColor: '#fff' },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  dayTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  cost: { fontSize: 13, fontWeight: '700', color: colors.primary },
  area: { fontSize: 12, color: colors.muted, marginBottom: 6, marginLeft: 32 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3, marginLeft: 32 },
  item: { flex: 1, fontSize: 14, color: colors.text },
  kind: { width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  time: { fontSize: 12, fontWeight: '800', color: colors.primary, width: 40 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 13 },
  note: { fontSize: 12, color: colors.muted, marginVertical: 10, lineHeight: 17 },
});
