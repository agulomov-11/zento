import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Expense, ExpenseCategory } from '../types';
import { colors } from '../theme';
import { CATEGORIES, parseAmount, parseDate, todayISO, uid } from '../utils';
import { Button, Field, Sheet } from './ui';
import { tr, useI18n } from '../i18n';

type Props = {
  visible: boolean;
  currency: string;
  defaultDate: string;
  initial?: Expense | null;
  onClose: () => void;
  onSave: (e: Expense) => void;
};

export default function ExpenseForm({ visible, currency, defaultDate, initial, onClose, onSave }: Props) {
  useI18n();
  return (
    <Sheet visible={visible} title={initial ? tr('Xarajatni tahrirlash') : tr('Yangi xarajat')} onClose={onClose}>
      <ExpenseFormBody currency={currency} defaultDate={defaultDate} initial={initial} onSave={onSave} />
    </Sheet>
  );
}

/**
 * Forma maydonlari. Sheet (Modal) yopilganda ichidagisi o'chiriladi, shuning uchun
 * har ochilishda holat `initial`dan yangidan olinadi — qayta tiklash effekti kerak emas.
 */
function ExpenseFormBody({ currency, defaultDate, initial, onSave }: Omit<Props, 'visible' | 'onClose'>) {
  useI18n();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [category, setCategory] = useState<ExpenseCategory>(initial?.category ?? 'ovqat');
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayISO());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = tr('Nomini kiriting');
    const a = parseAmount(amount);
    if (!amount.trim() || Number.isNaN(a) || a <= 0) e.amount = tr('Musbat summa kiriting');
    if (!parseDate(date)) e.date = tr('Format: YYYY-MM-DD');
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ id: initial?.id ?? uid(), title: title.trim(), amount: a, category, date });
  };

  return (
    <>
      <Field label={tr('Nima uchun')} value={title} onChangeText={setTitle} placeholder={tr('Tushlik')} error={errors.title} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Field
            label={tr('Summa ({currency})', { currency })}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="120000"
            error={errors.amount}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={tr('Sana')} value={date} onChangeText={setDate} placeholder="2026-12-20" error={errors.date} />
        </View>
      </View>
      <Text style={st.label}>{tr('Toifa')}</Text>
      <View style={st.chips}>
        {CATEGORIES.map((c) => {
          const active = c.key === category;
          return (
            <Pressable key={c.key} onPress={() => setCategory(c.key)} style={[st.chip, active && st.chipActive]}>
              <Text style={[st.chipText, active && { color: '#fff' }]}>
                {c.icon} {tr(c.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Button title={tr('Saqlash')} onPress={submit} />
    </>
  );
}

const st = StyleSheet.create({
  label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FAFBFC',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text },
});
