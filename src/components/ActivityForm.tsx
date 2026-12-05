import React, { useState } from 'react';
import { View } from 'react-native';
import { Activity } from '../types';
import { formatDate, uid } from '../utils';
import { Button, Field, Sheet } from './ui';

type Props = {
  visible: boolean;
  date: string;
  initial?: Activity | null;
  onClose: () => void;
  onSave: (a: Activity) => void;
};

export default function ActivityForm({ visible, date, initial, onClose, onSave }: Props) {
  return (
    <Sheet visible={visible} title={`${initial ? 'Tahrirlash' : "Reja qo'shish"} · ${formatDate(initial?.date ?? date)}`} onClose={onClose}>
      <ActivityFormBody date={date} initial={initial} onSave={onSave} />
    </Sheet>
  );
}

/**
 * Forma maydonlari. Sheet (Modal) yopilganda ichidagisi o'chiriladi, shuning uchun
 * har ochilishda holat `initial`dan yangidan olinadi — qayta tiklash effekti kerak emas.
 */
function ActivityFormBody({ date, initial, onSave }: Pick<Props, 'date' | 'initial' | 'onSave'>) {
  const [time, setTime] = useState(initial?.time ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [place, setPlace] = useState(initial?.place ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Nomini kiriting';
    const t = time.trim();
    if (t && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)) e.time = 'Format: 09:30';
    setErrors(e);
    if (Object.keys(e).length) return;
    const normTime = t ? t.padStart(5, '0') : '';
    onSave({
      id: initial?.id ?? uid(),
      date: initial?.date ?? date,
      time: normTime,
      title: title.trim(),
      place: place.trim(),
      note: note.trim(),
      done: initial?.done ?? false,
    });
  };

  return (
    <>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ width: 100 }}>
          <Field label="Vaqt" value={time} onChangeText={setTime} placeholder="09:00" error={errors.time} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Nima qilinadi" value={title} onChangeText={setTitle} placeholder="Registon maydoniga sayr" error={errors.title} />
        </View>
      </View>
      <Field label="Joy / manzil" value={place} onChangeText={setPlace} placeholder="Registon ko'chasi" />
      <Field label="Izoh" value={note} onChangeText={setNote} placeholder="Chipta oldindan olinsin..." multiline />
      <Button title="Saqlash" onPress={submit} />
    </>
  );
}
