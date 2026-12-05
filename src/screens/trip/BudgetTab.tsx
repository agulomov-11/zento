import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ExpenseForm from '../../components/ExpenseForm';
import { Card, Empty, Fab, Icon, ProgressBar } from '../../components/ui';
import { confirm } from '../../confirm';
import { colors } from '../../theme';
import { Expense, Trip } from '../../types';
import { CATEGORIES, categoryInfo, formatDate, formatMoney, todayISO } from '../../utils';
import { common } from './styles';
import { tr, useI18n } from '../../i18n';

type Props = {
  trip: Trip;
  dayCount: number;
  onChange: (t: Trip) => void;
};

/** "Byudjet" tabi: sarflangan summa, toifalar bo'yicha taqsimot va xarajatlar ro'yxati */
export default function BudgetTab({ trip, dayCount, onChange }: Props) {
  useI18n();
  const [form, setForm] = useState<{ open: boolean; item: Expense | null }>({ open: false, item: null });

  const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    total: trip.expenses.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const expensesSorted = [...trip.expenses].sort((a, b) => b.date.localeCompare(a.date));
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
        <Card>
          <Text style={common.muted}>{tr('Sarflangan')}</Text>
          <Text style={st.big}>{formatMoney(spent, trip.currency)}</Text>
          {trip.budget > 0 ? (
            <>
              <View style={{ marginTop: 10 }}>
                <ProgressBar value={spent / trip.budget} color={spent > trip.budget ? colors.danger : colors.primary} />
              </View>
              <View style={[common.rowBetween, { marginTop: 8 }]}>
                <Text style={common.muted}>{tr('Byudjet: {money}', { money: formatMoney(trip.budget, trip.currency) })}</Text>
                <Text style={{ color: spent > trip.budget ? colors.danger : colors.success, fontWeight: '700' }}>
                  {spent > trip.budget
                    ? tr('Oshib ketdi: {money}', { money: formatMoney(spent - trip.budget) })
                    : tr('Qoldi: {money}', { money: formatMoney(trip.budget - spent) })}
                </Text>
              </View>
              {dayCount > 0 && (
                <Text style={[common.muted, { marginTop: 6 }]}>
                  {tr("Kunlik o'rtacha limit: {money}", { money: formatMoney(Math.round(trip.budget / dayCount), trip.currency) })}
                </Text>
              )}
            </>
          ) : (
            <Text style={[common.muted, { marginTop: 6 }]}>{tr("Byudjet belgilanmagan. ✏️ tugmasi orqali qo'shishingiz mumkin.")}</Text>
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
                  <Text style={st.catLabel}>{formatMoney(c.total)}</Text>
                </View>
                <View style={{ marginTop: 4 }}>
                  <ProgressBar value={c.total / spent} color={colors.accent} />
                </View>
              </View>
            ))}
          </Card>
        )}

        <Text style={common.section}>{tr('Xarajatlar')}</Text>
        {expensesSorted.length === 0 ? (
          <Empty icon="💸" title={tr("Hali xarajat yo'q")} hint={tr("“+” tugmasi orqali xarajat qo'shing.")} />
        ) : (
          expensesSorted.map((e) => {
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
                  <Text style={st.amount}>{formatMoney(e.amount)}</Text>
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

const st = StyleSheet.create({
  big: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 2 },
  catLabel: { fontSize: 14, color: colors.text },
  amount: { fontSize: 15, fontWeight: '700', color: colors.text },
});
