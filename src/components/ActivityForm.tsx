import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { colors } from '../theme';
import { currencyInfo, fromUsd, toUsd } from '../currency';
import { Activity } from '../types';
import { formatDate, parseAmount, uid } from '../utils';
import TimePicker, { TimeField } from './TimePicker';
import { Button, Field, Sheet } from './ui';
import { tr, useI18n } from '../i18n';

type Props = {
  visible: boolean;
  date: string;
  initial?: Activity | null;
  /** Sayohat valyutasi — narx shu valyutada kiritiladi (bazada dollarda saqlanadi) */
  currency?: string;
  /** Safar kunlari — vaqt oynasida rejani boshqa kunga ko'chirish uchun */
  days?: string[];
  onClose: () => void;
  onSave: (a: Activity) => void;
};

export default function ActivityForm({ visible, date, initial, currency = "so'm", days, onClose, onSave }: Props) {
  useI18n();
  return (
    <Sheet
      visible={visible}
      title={`${initial ? tr('Tahrirlash') : tr("Reja qo'shish")} · ${formatDate(initial?.date ?? date)}`}
      onClose={onClose}
    >
      <ActivityFormBody date={date} initial={initial} currency={currency} days={days} onSave={onSave} />
    </Sheet>
  );
}

/**
 * Forma maydonlari. Sheet (Modal) yopilganda ichidagisi o'chiriladi, shuning uchun
 * har ochilishda holat `initial`dan yangidan olinadi — qayta tiklash effekti kerak emas.
 */
function ActivityFormBody({
  date,
  initial,
  currency = "so'm",
  days,
  onSave,
}: Pick<Props, 'date' | 'initial' | 'currency' | 'days' | 'onSave'>) {
  useI18n();
  const costShown = initial?.cost ? String(fromUsd(initial.cost, currency)) : '';
  const [cost, setCost] = useState(costShown);
  const [time, setTime] = useState(initial?.time ?? '');
  const [day, setDay] = useState(initial?.date ?? date);
  const [picker, setPicker] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [place, setPlace] = useState(initial?.place ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = tr('Nomini kiriting');
    const t = time.trim();
    if (t && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)) e.time = tr('Format: 09:30');
    const c = cost.trim();
    const amount = c ? parseAmount(c) : 0;
    if (c && !(amount >= 0)) e.cost = tr("Summani to'g'ri kiriting");
    setErrors(e);
    if (Object.keys(e).length) return;
    const normTime = t ? t.padStart(5, '0') : '';
    onSave({
      // Rejadagi joy tahrirlansa ham bazadagi joyga bog'lanishi (rasm, tavsif, narx) saqlanib qoladi
      ...initial,
      id: initial?.id ?? uid(),
      date: day,
      time: normTime,
      title: title.trim(),
      place: place.trim(),
      note: note.trim(),
      done: initial?.done ?? false,
      // Narx o'zgartirilmagan bo'lsa — bazadagi aniq qiymat (yaxlitlanmasdan) qoladi
      cost: c === costShown ? initial?.cost : amount > 0 ? toUsd(amount, currency) : undefined,
    });
  };

  return (
    <>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ width: 118 }}>
          <TimeField label={tr('Vaqt')} value={time} onPress={() => setPicker(true)} error={errors.time} />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label={tr('Nima qilinadi')}
            value={title}
            onChangeText={setTitle}
            placeholder={tr('Registon maydoniga sayr')}
            error={errors.title}
          />
        </View>
      </View>
      <Field label={tr('Joy / manzil')} value={place} onChangeText={setPlace} placeholder={tr("Registon ko'chasi")} />
      <Field
        label={tr('Narxi ({currency}), bir kishi uchun', { currency: currencyInfo(currency).code })}
        value={cost}
        onChangeText={setCost}
        placeholder="0"
        keyboardType="numeric"
        error={errors.cost}
      />
      <Field label={tr('Izoh')} value={note} onChangeText={setNote} placeholder={tr('Chipta oldindan olinsin...')} multiline />
      {day !== (initial?.date ?? date) ? (
        <Text style={{ color: colors.primary, fontWeight: '700', marginBottom: 12 }}>
          {tr("Reja {date} kuniga ko'chiriladi", { date: formatDate(day) })}
        </Text>
      ) : null}
      <Button title={tr('Saqlash')} onPress={submit} />
      <TimePicker
        visible={picker}
        onClose={() => setPicker(false)}
        targets={[{ key: 't', label: title.trim() || tr('Vaqt'), value: time, date: day }]}
        dates={days && days.includes(day) ? days : undefined}
        clearLabel={time ? tr('Tozalash') : undefined}
        onConfirm={(v, d) => {
          setTime(v.t);
          if (d) setDay(d);
          setPicker(false);
        }}
      />
    </>
  );
}
