import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Lang, LANGS } from '../i18n';

type Props = { value: Lang; onChange: (l: Lang) => void };

/** Til tanlash: O'z | Ўз | Ру | En (shaffof fon ustida, rasm ustida o'qiladi) */
export default function LangPills({ value, onChange }: Props) {
  return (
    <View style={st.wrap} accessibilityRole="radiogroup">
      {LANGS.map((l) => {
        const on = l.code === value;
        return (
          <Pressable
            key={l.code}
            onPress={() => onChange(l.code)}
            style={[st.pill, on && st.on]}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={l.name}
          >
            <Text style={[st.text, on && st.textOn]}>{l.short}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: 'rgba(10,10,40,0.35)', borderRadius: 999, padding: 3, gap: 2 },
  pill: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  on: { backgroundColor: '#fff' },
  text: { color: '#fff', fontWeight: '700', fontSize: 13 },
  textOn: { color: '#4343B0' },
});
