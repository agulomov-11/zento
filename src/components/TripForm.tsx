import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trip } from '../types';
import { colors } from '../theme';
import { DEFAULT_PACKING, parseAmount, parseDate, todayISO, toISO, uid } from '../utils';
import { Button, Field, Sheet } from './ui';
import { matchCity, STYLE_INFO } from '../planner';
import { CITIES } from '../destinations/data';
import { BudgetStyle } from '../destinations/types';

type Props = {
  visible: boolean;
  initial?: Trip | null;
  /** Bosh sahifadan tanlangan shahar (yangi sayohat uchun) */
  preset?: string;
  onClose: () => void;
  onSave: (trip: Trip) => void;
};

export default function TripForm({ visible, initial, preset, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState("so'm");
  const [style, setStyle] = useState<BudgetStyle>(2);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    const t = new Date();
    setName(initial?.name ?? (preset ? `${preset} sayohati` : ''));
    setDestination(initial?.destination ?? preset ?? '');
    setStart(initial?.startDate ?? todayISO());
    setEnd(initial?.endDate ?? toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 3)));
    setBudget(initial ? String(initial.budget || '') : '');
    setCurrency(initial?.currency ?? "so'm");
    setStyle(initial?.style ?? 2);
    setErrors({});
  }, [visible, initial, preset]);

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
      style,
      updatedAt: Date.now(),
    });
  };

  return (
    <Sheet visible={visible} title={initial ? 'Sayohatni tahrirlash' : 'Yangi sayohat'} onClose={onClose}>
      <Field label="Sayohat nomi" value={name} onChangeText={setName} placeholder="Masalan: Yozgi ta'til" error={errors.name} />
      <Field label="Manzil (shahar)" value={destination} onChangeText={setDestination} placeholder="Masalan: Istanbul" error={errors.destination} />
      <CityHint destination={destination} />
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
      <Text style={st.label}>Sayohat uslubi</Text>
      <View style={st.styles}>
        {([1, 2, 3] as BudgetStyle[]).map((k) => {
          const info = STYLE_INFO[k];
          const active = style === k;
          return (
            <Pressable key={k} onPress={() => setStyle(k)} style={[st.styleBox, active && st.styleActive]}>
              <Text style={{ fontSize: 22 }}>{info.icon}</Text>
              <Text style={[st.styleName, active && { color: colors.primary }]}>{info.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={st.styleHint}>{STYLE_INFO[style].hint} — joylar va restoranlar shunga qarab tanlanadi.</Text>
      {!initial && (
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 14 }}>
          💡 Jomadon ro'yxati standart buyumlar bilan to'ldiriladi — keyin o'zgartirishingiz mumkin.
        </Text>
      )}
      <Button title={initial ? 'Saqlash' : "Sayohat qo'shish"} onPress={submit} />
    </Sheet>
  );
}

/** Kiritilgan shahar Zento bazasida bor-yo'qligini ko'rsatadi */
function CityHint({ destination }: { destination: string }) {
  if (destination.trim().length < 3) return null;
  const city = matchCity(destination);
  return city ? (
    <Text style={[st.hint, { color: colors.success }]}>
      ✨ {city.flag} {city.name} uchun Zento har kunga tayyor reja taklif qiladi
    </Text>
  ) : (
    <Text style={st.hint}>
      Bu shahar hali bazada yo'q — rejani o'zingiz tuzasiz. Bazada: {CITIES.map((c) => c.name).join(', ')}.
    </Text>
  );
}

const st = StyleSheet.create({
  hint: { fontSize: 13, color: colors.muted, marginTop: -6, marginBottom: 14, lineHeight: 18 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '600' },
  styles: { flexDirection: 'row', gap: 8 },
  styleBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FAFBFC',
  },
  styleActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  styleName: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  styleHint: { fontSize: 13, color: colors.muted, marginTop: 8, marginBottom: 14 },
});
