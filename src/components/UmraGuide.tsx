import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { tr, useI18n } from '../i18n';
import { miqatNote, UMRA_DOCS, UMRA_NOTICE, UMRA_STEPS, UmraStart } from '../umra';
import { useSeen } from '../store/settings';
import { Button, Icon } from './ui';

/**
 * Umra yo'riqnomasi: asosiy ogohlantirish (haj-umra.gov.uz), ehromga qayerda kiriladi,
 * safardan oldingi hujjatlar va Umra amallari tartibi.
 * Bir marta to'liq ko'rsatiladi; "Tanishib chiqdim" bosilgach — har kuni faqat bitta ixcham qator
 * (bosilsa yana ochiladi).
 */
export default function UmraGuide({ start }: { start: UmraStart }) {
  useI18n();
  const [seen, markSeen] = useSeen('umra-guide');
  const [opened, setOpen] = useState(false);
  const open = opened || !seen;
  return (
    <View style={[st.box, !open && st.boxSmall]}>
      <Pressable
        onPress={() => (seen ? setOpen((v) => !v) : markSeen())}
        style={st.head}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={tr("Umra yo'riqnomasi")}
      >
        <Text style={st.emoji}>🕋</Text>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>{tr("Umra yo'riqnomasi")}</Text>
          {!open && <Text style={st.hint}>{tr('Hujjatlar, ehrom va Umra tartibi')}</Text>}
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.text} />
      </Pressable>
      {open && (
        <>
          <View style={st.warn}>
            <Icon name="alert-triangle" size={16} color={colors.accent} />
            <Text style={st.warnText}>{tr(UMRA_NOTICE)}</Text>
          </View>
          <Text style={st.h}>{tr('Ehromga qayerda kiriladi')}</Text>
          <Text style={st.p}>{tr(miqatNote(start))}</Text>

          <Text style={st.h}>{tr('Safardan oldin')}</Text>
          {UMRA_DOCS.map((d) => (
            <Pressable
              key={d.id}
              disabled={!d.url}
              onPress={() => d.url && Linking.openURL(d.url)}
              style={st.row}
              accessibilityRole={d.url ? 'link' : 'text'}
            >
              <Icon name={d.url ? 'external-link' : 'check-square'} size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[st.rowTitle, !!d.url && { color: colors.primary }]}>{tr(d.title)}</Text>
                <Text style={st.rowText}>{tr(d.detail)}</Text>
              </View>
            </Pressable>
          ))}

          <Text style={st.h}>{tr('Umra tartibi')}</Text>
          {UMRA_STEPS.map((s, i) => (
            <View key={s.title} style={st.row}>
              <View style={st.num}>
                <Text style={st.numText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.rowTitle}>{tr(s.title)}</Text>
                <Text style={st.rowText}>{tr(s.detail)}</Text>
              </View>
            </View>
          ))}
          {!seen && <Button title={tr('Tanishib chiqdim')} onPress={markSeen} style={{ marginTop: 10 }} />}
        </>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  box: { backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 22 },
  boxSmall: { paddingVertical: 10 },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
  hint: { fontSize: 12, color: colors.muted, marginTop: 1 },
  warn: { flexDirection: 'row', gap: 8, backgroundColor: colors.accentLight, borderRadius: 12, padding: 10, marginTop: 10 },
  warnText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 18 },
  h: { fontSize: 13, fontWeight: '800', color: colors.muted, textTransform: 'uppercase', marginTop: 14, marginBottom: 6 },
  p: { fontSize: 14, color: colors.text, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 6 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  rowText: { fontSize: 13, color: colors.muted, lineHeight: 18, marginTop: 1 },
  num: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText: { color: '#fff', fontSize: 12, fontWeight: '800' },
});
