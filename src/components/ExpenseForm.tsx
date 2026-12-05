import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Expense, ExpenseCategory } from '../types';
import { colors } from '../theme';
import { CATEGORIES, parseAmount, parseDate, todayISO, uid } from '../utils';
import { Button, Field, Sheet } from './ui';

type Props = {
  visible: boolean;
  currency: string;
  defaultDate: string;
  initial?: Expense | null;
  onClose: () => void;
  onSave: (e: Expense) => void;
};

export default function ExpenseForm({ visible, currency, defaultDate, initial, onClose, onSave }: Props) {
  return (
    <Sheet visible={visible} title={initial ? 'Xarajatni tahrirlash' : 'Yangi xarajat'} onClose={onClose}>
      <ExpenseFormBody currency={currency} defaultDate={defaultDate} initial={initial} onSave={onSave} />
    </Sheet>
  );
}

/**
 * Forma maydonlari. Sheet (Modal) yopilganda ichidagisi o'chiriladi, shuning uchun
 * har ochilishda holat `initial`dan yangidan olinadi — qayta tiklash effekti kerak emas.
 */
function ExpenseFormBody({ currency, defaultDate, initial, onSave }: Omit<Props, 'visible' | 'onClose'>) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [category, setCategory] = useState<ExpenseCategory>(initial?.category ?? 'ovqat');
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayISO());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Nomini kiriting';
    const a = parseAmount(amount);
    if (!amount.trim() || Number.isNaN(a) || a <= 0) e.amount = 'Musbat summa kiriting';
    if (!parseDate(date)) e.date = 'Format: YYYY-MM-DD';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ id: initial?.id ?? uid(), title: title.trim(), amount: a, category, date });
  };

  return (
    <>
      <Field label="Nima uchun" value={title} onChangeText={setTitle} placeholder="Tushlik" error={errors.title} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Field
            label={`Summa (${currency})`}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="120000"
            error={errors.amount}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Sana" value={date} onChangeText={setDate} placeholder="2026-12-20" error={errors.date} />
        </View>
      </View>
      <Text style={st.label}>Toifa</Text>
      <View style={st.chips}>
        {CATEGORIES.map((c) => {
          const active = c.key === category;
          return (
            <Pressable key={c.key} onPress={() => setCategory(c.key)} style={[st.chip, active && st.chipActive]}>
              <Text style={[st.chipText, active && { color: '#fff' }]}>
                {c.icon} {c.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Button title="Saqlash" onPress={submit} />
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
