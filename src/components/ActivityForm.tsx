import React, { useEffect, useState } from 'react';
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
  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    setTime(initial?.time ?? '');
    setTitle(initial?.title ?? '');
    setPlace(initial?.place ?? '');
    setNote(initial?.note ?? '');
    setErrors({});
  }, [visible, initial]);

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
    <Sheet visible={visible} title={`${initial ? 'Tahrirlash' : 'Reja qo\'shish'} · ${formatDate(initial?.date ?? date)}`} onClose={onClose}>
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
    </Sheet>
  );
}
