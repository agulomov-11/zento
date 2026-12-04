import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Trip } from '../types';
import { colors } from '../theme';
import { DEFAULT_PACKING, parseAmount, parseDate, todayISO, toISO, uid } from '../utils';
import { Button, Field, Sheet } from './ui';

type Props = {
  visible: boolean;
  initial?: Trip | null;
  onClose: () => void;
  onSave: (trip: Trip) => void;
};

export default function TripForm({ visible, initial, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState("so'm");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    const t = new Date();
    setName(initial?.name ?? '');
    setDestination(initial?.destination ?? '');
    setStart(initial?.startDate ?? todayISO());
    setEnd(initial?.endDate ?? toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 3)));
    setBudget(initial ? String(initial.budget || '') : '');
    setCurrency(initial?.currency ?? "so'm");
    setErrors({});
  }, [visible, initial]);

  const submit = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Sayohat nomini kiriting';
    if (!destination.trim()) e.destination = "Manzilni kiriting";
    if (!parseDate(startDate)) e.startDate = 'Format: YYYY-MM-DD';
    if (!parseDate(endDate)) e.endDate = 'Format: YYYY-MM-DD';
    if (!e.startDate && !e.endDate && endDate < startDate) e.endDate = 'Tugash sanasi boshlanishdan oldin';
    const b = budget.trim() ? parseAmount(budget) : 0;
    if (Number.isNaN(b) || b < 0) e.budget = "Raqam kiriting";
    setErrors(e);
    if (Object.keys(e).length) return;

    onSave({
      id: initial?.id ?? uid(),
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      budget: b,
      currency: currency.trim() || "so'm",
      activities: initial?.activities ?? [],
      expenses: initial?.expenses ?? [],
      packing: initial?.packing ?? DEFAULT_PACKING.map((n) => ({ id: uid(), name: n, packed: false })),
      createdAt: initial?.createdAt ?? Date.now(),
    });
  };

  return (
    <Sheet visible={visible} title={initial ? 'Sayohatni tahrirlash' : 'Yangi sayohat'} onClose={onClose}>
      <Field label="Sayohat nomi" value={name} onChangeText={setName} placeholder="Masalan: Yozgi ta'til" error={errors.name} />
      <Field label="Manzil" value={destination} onChangeText={setDestination} placeholder="Masalan: Samarqand" error={errors.destination} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Field label="Boshlanish" value={startDate} onChangeText={setStart} placeholder="2026-12-20" error={errors.startDate} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Tugash" value={endDate} onChangeText={setEnd} placeholder="2026-12-25" error={errors.endDate} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 2 }}>
          <Field label="Byudjet (ixtiyoriy)" value={budget} onChangeText={setBudget} keyboardType="numeric" placeholder="5 000 000" error={errors.budget} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Valyuta" value={currency} onChangeText={setCurrency} placeholder="so'm" />
        </View>
      </View>
      {!initial && (
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 14 }}>
          💡 Jomadon ro'yxati standart buyumlar bilan to'ldiriladi — keyin o'zgartirishingiz mumkin.
        </Text>
      )}
      <Button title={initial ? 'Saqlash' : "Sayohat qo'shish"} onPress={submit} />
    </Sheet>
  );
}
