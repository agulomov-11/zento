import type { ErrorBoundaryProps } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { Icon } from './ui';
import { tr, useI18n } from '../i18n';

/**
 * Kutilmagan xato chiqqanda butun ilova oq ekranga aylanmasin — tushunarli xabar va
 * "Qayta urinish" tugmasi. Ma'lumotlar qurilmada saqlangan, ular yo'qolmaydi.
 * Expo Router buni marshrut fayllaridan `export { ErrorBoundary }` orqali ishlatadi.
 */
export default function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  useI18n();
  return (
    <View style={st.wrap} accessibilityRole="alert">
      <View style={st.icon}>
        <Icon name="alert-triangle" size={30} color={colors.danger} />
      </View>
      <Text style={st.title}>{tr("Nimadir noto'g'ri ketdi")}</Text>
      <Text style={st.text}>{tr("Ilovada kutilmagan xato yuz berdi. Sayohatlaringiz telefonda saqlangan — ular yo'qolmaydi.")}</Text>
      {__DEV__ ? <Text style={st.detail}>{error.message}</Text> : null}
      <Pressable onPress={retry} style={({ pressed }) => [st.btn, pressed && { opacity: 0.9 }]} accessibilityRole="button">
        <Icon name="refresh-cw" size={18} color="#fff" />
        <Text style={st.btnText}>{tr('Qayta urinish')}</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12, backgroundColor: colors.bg },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 21, fontWeight: '800', color: colors.text, textAlign: 'center' },
  text: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  detail: { fontSize: 12, color: colors.danger, textAlign: 'center' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 22,
    marginTop: 8,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
