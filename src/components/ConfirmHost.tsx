import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { setConfirmHandler } from '../confirm';
import { tr, useI18n } from '../i18n';

type Pending = { title: string; message: string; onOk: () => void; okText: string };

/** Web uchun o'chirishni tasdiqlash oynasi (mobil qurilmada tizim Alert'i ishlatiladi) */
export default function ConfirmHost() {
  useI18n();
  const [pending, setPending] = useState<Pending | null>(null);

  useEffect(() => {
    setConfirmHandler((title, message, onOk, okText) => setPending({ title, message, onOk, okText }));
    return () => setConfirmHandler(null);
  }, []);

  const close = () => setPending(null);

  return (
    <Modal visible={!!pending} transparent animationType="fade" onRequestClose={close}>
      <View style={st.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={st.box}>
          <Text style={st.title}>{pending?.title}</Text>
          <Text style={st.message}>{pending?.message}</Text>
          <View style={st.row}>
            <Pressable onPress={close} style={({ pressed }) => [st.btn, pressed && { opacity: 0.7 }]}>
              <Text style={st.cancel}>{tr('Bekor qilish')}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                pending?.onOk();
                close();
              }}
              style={({ pressed }) => [st.btn, st.danger, pressed && { opacity: 0.8 }]}
            >
              <Text style={st.ok}>{pending?.okText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', padding: 24 },
  box: { width: '100%', maxWidth: 360, backgroundColor: colors.card, borderRadius: 18, padding: 20 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  message: { fontSize: 15, color: colors.muted, marginTop: 8, lineHeight: 21 },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  btn: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 10 },
  danger: { backgroundColor: colors.danger },
  cancel: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  ok: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
