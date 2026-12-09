import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ExpenseForm from '../../components/ExpenseForm';
import HotelCard from '../../components/HotelCard';
import TripCostCard from '../../components/TripCostCard';
import { City } from '../../destinations/types';
import { Card, Empty, Fab, Icon, ProgressBar } from '../../components/ui';
import { confirm } from '../../confirm';
import { colors } from '../../theme';
import { activityCategory, activityTotal, budgetSummary } from '../../budget';
import { CITIES } from '../../destinations/data';
import { placeById } from '../../planner';
import { Activity, Expense, Trip } from '../../types';
import { CATEGORIES, categoryInfo, formatDate, formatMoney, todayISO } from '../../utils';
import { common } from './styles';
import { tr, useI18n } from '../../i18n';
import { activityTitle } from '../../i18n/data';
import { useLive } from '../../store/live';

type Props = {
  trip: Trip;
  /** Zento bazasidagi shahar (safar narxini hisoblash uchun) */
  city?: City | null;
  dayCount: number;
  onChange: (t: Trip) => void;
};

/** Rejadagi joy (sarlavhani joriy tilda ko'rsatish uchun) */
const findPlace = (id: string | undefined) => {
  if (!id) return null;
  for (const c of CITIES) {
    const p = placeById(c, id);
    if (p) return p;
  }
  return null;
};

type Row = { kind: 'expense'; e: Expense; date: string } | { kind: 'activity'; a: Activity; date: string };

/**
 * "Byudjet" tabi: sarflangan summa (qo'lda yozilgan xarajatlar + rejada bajarildi deb
 * belgilangan ishlar), reja bo'yicha jami, toifalar va xarajatlar ro'yxati
 */
export default function BudgetTab({ trip, city = null, dayCount, onChange }: Props) {
  useI18n();
  useLive(); // kurs yangilansa — qayta chiziladi
  const [form, setForm] = useState<{ open: boolean; item: Expense | null }>({ open: false, item: null });

  const sum = budgetSummary(trip);
  const spent = sum.spent;
  const money = (n: number) => formatMoney(n, trip.currency);
  const byCategory = CATEGORIES.map((c) => ({ ...c, total: sum.byCategory[c.key] }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const rows: Row[] = [
    ...trip.expenses.map((e): Row => ({ kind: 'expense', e, date: e.date })),
    ...sum.doneItems.map((a): Row => ({ kind: 'activity', a, date: a.date })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const overPlan = trip.budget > 0 && sum.projected > trip.budget;
  const undo = (a: Activity) => onChange({ ...trip, activities: trip.activities.map((x) => (x.id === a.id ? { ...x, done: false } : x)) });
  // Yangi xarajat sanasi: sayohat davomida — bugun, aks holda birinchi kun
  const today = todayISO();
  const defaultDate = today >= trip.startDate && today <= trip.endDate ? today : trip.startDate;

  const save = (e: Expense) => {
    const exists = trip.expenses.some((x) => x.id === e.id);
    onChange({ ...trip, expenses: exists ? trip.expenses.map((x) => (x.id === e.id ? e : x)) : [...trip.expenses, e] });
    setForm({ open: false, item: null });
  };
  const remove = (e: Expense) =>
    confirm(tr("Xarajatni o'chirish"), tr("“{title}” o'chirilsinmi?", { title: e.title }), () =>
      onChange({ ...trip, expenses: trip.expenses.filter((x) => x.id !== e.id) }),
    );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 12 }}>
        <TripCostCard trip={trip} city={city} onChange={onChange} />
        <HotelCard trip={trip} city={city ?? null} onChange={onChange} />
        <Card>
          <Text style={common.muted}>{tr('Sarflangan')}</Text>
          <Text style={st.big}>{money(spent)}</Text>
          {trip.budget > 0 ? (
            <>
              <View style={{ marginTop: 10 }}>
                <ProgressBar value={spent / trip.budget} color={spent > trip.budget ? colors.danger : colors.primary} />
              </View>
              <View style={[common.rowBetween, { marginTop: 8 }]}>
                <Text style={common.muted}>{tr('Byudjet: {money}', { money: money(trip.budget) })}</Text>
                <Text style={{ color: spent > trip.budget ? colors.danger : colors.success, fontWeight: '700' }}>
                  {spent > trip.budget
                    ? tr('Oshib ketdi: {money}', { money: money(spent - trip.budget) })
                    : tr('Qoldi: {money}', { money: money(trip.budget - spent) })}
                </Text>
              </View>
              {dayCount > 0 && (
                <Text style={[common.muted, { marginTop: 6 }]}>
                  {tr("Kunlik o'rtacha limit: {money}", { money: money(Math.round(trip.budget / dayCount)) })}
                </Text>
              )}
            </>
          ) : (
            <Text style={[common.muted, { marginTop: 6 }]}>{tr("Byudjet belgilanmagan. ✏️ tugmasi orqali qo'shishingiz mumkin.")}</Text>
          )}
          {sum.done + sum.pending > 0 && (
            <View style={st.split}>
              <Line label={tr("Xarajatlar (qo'lda)")} value={money(sum.expenses)} />
              <Line label={tr('Bajarilgan rejalar')} value={money(sum.done)} />
              <Line label={tr('Rejada qolgan')} value={money(sum.pending)} muted />
              <View style={st.splitTotal}>
                <Line label={tr("Reja bo'yicha jami")} value={money(sum.projected)} bold danger={overPlan} />
              </View>
              {overPlan && (
                <Text style={st.warn}>{tr('Reja byudjetdan {money} oshadi', { money: money(sum.projected - trip.budget) })}</Text>
              )}
              <Text style={[common.meta, { marginTop: 6 }]}>
                {tr("Rejadagi narxlar taxminiy va kishilar soniga ko'paytiriladi. Ishni ✓ belgilasangiz, narxi sarflanganga qo'shiladi.")}
              </Text>
            </View>
          )}
        </Card>

        {byCategory.length > 0 && (
          <Card>
            <Text style={common.cardTitle}>{tr("Toifalar bo'yicha")}</Text>
            {byCategory.map((c) => (
              <View key={c.key} style={{ marginTop: 10 }}>
                <View style={common.rowBetween}>
                  <Text style={st.catLabel}>
                    {c.icon} {tr(c.label)}
                  </Text>
                  <Text style={st.catLabel}>{money(c.total)}</Text>
                </View>
                <View style={{ marginTop: 4 }}>
                  <ProgressBar value={c.total / spent} color={colors.accent} />
                </View>
              </View>
            ))}
          </Card>
        )}

        <Text style={common.section}>{tr('Xarajatlar')}</Text>
        {rows.length === 0 ? (
          <Empty
            icon="💸"
            title={tr("Hali xarajat yo'q")}
            hint={tr("“+” tugmasi orqali xarajat qo'shing yoki rejadagi ishni ✓ belgilang.")}
          />
        ) : (
          rows.map((r) => {
            if (r.kind === 'activity') {
              const a = r.a;
              const c = categoryInfo(activityCategory(a));
              return (
                <Card key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ fontSize: 26 }}>{c.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={common.actTitle}>{activityTitle(a, findPlace(a.placeId))}</Text>
                    <Text style={common.meta}>
                      ✓ {tr('Rejadan')} · {formatDate(a.date)}
                    </Text>
                  </View>
                  <Text style={st.amount}>{money(activityTotal(a, trip))}</Text>
                  <Pressable onPress={() => undo(a)} hitSlop={8} accessibilityLabel={tr('Belgini olib tashlash')}>
                    <Icon name="rotate-ccw" size={17} color={colors.muted} />
                  </Pressable>
                </Card>
              );
            }
            const e = r.e;
            const c = categoryInfo(e.category);
            return (
              <Pressable key={e.id} onPress={() => setForm({ open: true, item: e })}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ fontSize: 26 }}>{c.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={common.actTitle}>{e.title}</Text>
                    <Text style={common.meta}>
                      {tr(c.label)} · {formatDate(e.date)}
                    </Text>
                  </View>
                  <Text style={st.amount}>{money(e.amount)}</Text>
                  <Pressable onPress={() => remove(e)} hitSlop={8}>
                    <Icon name="x" size={18} color={colors.muted} />
                  </Pressable>
                </Card>
              </Pressable>
            );
          })
        )}
      </ScrollView>
      <Fab onPress={() => setForm({ open: true, item: null })} />

      <ExpenseForm
        visible={form.open}
        currency={trip.currency}
        defaultDate={defaultDate}
        initial={form.item}
        onClose={() => setForm({ open: false, item: null })}
        onSave={save}
      />
    </View>
  );
}

function Line({ label, value, muted, bold, danger }: { label: string; value: string; muted?: boolean; bold?: boolean; danger?: boolean }) {
  const style = [st.lineText, muted && { color: colors.muted }, bold && { fontWeight: '800' as const }, danger && { color: colors.danger }];
  return (
    <View style={common.rowBetween}>
      <Text style={style}>{label}</Text>
      <Text style={style}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  split: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border, gap: 5 },
  splitTotal: { marginTop: 3, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border },
  lineText: { fontSize: 14, color: colors.text },
  warn: { color: colors.danger, fontSize: 13, fontWeight: '700', marginTop: 4 },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 2 },
  catLabel: { fontSize: 14, color: colors.text },
  amount: { fontSize: 15, fontWeight: '700', color: colors.text },
});
