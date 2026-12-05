import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Empty, Icon, ProgressBar } from '../../components/ui';
import { colors, noOutline } from '../../theme';
import { Trip } from '../../types';
import { uid } from '../../utils';
import { common } from './styles';
import { tr, useI18n } from '../../i18n';

type Props = {
  trip: Trip;
  onChange: (t: Trip) => void;
};

/** "Jomadon" tabi: tayyorgarlik foizi, buyum qo'shish va belgilash */
export default function PackingTab({ trip, onChange }: Props) {
  useI18n();
  const [newItem, setNewItem] = useState('');
  const packedCount = trip.packing.filter((p) => p.packed).length;

  const add = () => {
    const name = newItem.trim();
    if (!name) return;
    onChange({ ...trip, packing: [...trip.packing, { id: uid(), name, packed: false }] });
    setNewItem('');
  };
  const toggle = (id: string) => onChange({ ...trip, packing: trip.packing.map((p) => (p.id === id ? { ...p, packed: !p.packed } : p)) });
  const remove = (id: string) => onChange({ ...trip, packing: trip.packing.filter((p) => p.id !== id) });

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Card>
        <View style={common.rowBetween}>
          <Text style={common.cardTitle}>{tr('Tayyorgarlik')}</Text>
          <Text style={common.muted}>
            {packedCount}/{trip.packing.length}
          </Text>
        </View>
        <View style={{ marginTop: 10 }}>
          <ProgressBar value={trip.packing.length ? packedCount / trip.packing.length : 0} color={colors.success} />
        </View>
        {trip.packing.length > 0 && packedCount === trip.packing.length && (
          <Text style={{ marginTop: 8, color: colors.success, fontWeight: '600' }}>{tr("🎉 Hammasi tayyor! Yaxshi yo'l!")}</Text>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={add}
          placeholder={tr("Yangi buyum qo'shish...")}
          placeholderTextColor="#A3A3BC"
          returnKeyType="done"
          style={[st.addInput, noOutline]}
        />
        <Button title={tr("Qo'shish")} onPress={add} style={{ paddingVertical: 11 }} />
      </View>

      <Card style={{ paddingVertical: 4 }}>
        {trip.packing.length === 0 ? (
          <Empty icon="🎒" title={tr("Ro'yxat bo'sh")} />
        ) : (
          [...trip.packing]
            .sort((a, b) => Number(a.packed) - Number(b.packed))
            .map((p, i, arr) => (
              <View key={p.id} style={[st.packRow, i < arr.length - 1 && st.divider]}>
                <Pressable onPress={() => toggle(p.id)} style={st.packMain} hitSlop={6}>
                  <View style={[common.check, p.packed && common.checkOn]}>{p.packed && <Icon name="check" size={15} color="#fff" />}</View>
                  <Text style={[st.packText, p.packed && common.doneText]}>{tr(p.name)}</Text>
                </Pressable>
                <Pressable onPress={() => remove(p.id)} hitSlop={8}>
                  <Icon name="x" size={18} color={colors.muted} />
                </Pressable>
              </View>
            ))
        )}
      </Card>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  addInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: colors.card,
    color: colors.text,
  },
  packRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  packMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  packText: { fontSize: 16, color: colors.text },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});
