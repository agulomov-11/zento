import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';
import { Tier, TIERS } from '../settings';
import { Button, Icon, IconName, Sheet } from './ui';

type Props = {
  visible: boolean;
  current: Tier;
  /** 'welcome' — birinchi ochilish, 'limit' — bepul savollar tugadi, 'profile' — profildan */
  reason: 'welcome' | 'limit' | 'profile';
  onClose: () => void;
};

const TITLE = {
  welcome: 'Zento\'ga xush kelibsiz!',
  limit: 'Bugungi bepul savollar tugadi',
  profile: 'Tarif rejalari',
} as const;

const SUB = {
  welcome: 'Bepul tarifda har kuni 10 ta savolni Zento AI yordamchisiga berishingiz mumkin. Ko\'proq kerak bo\'lsa — Plus yoki Pro.',
  limit: 'Ertaga yana 10 ta bepul savol beriladi. Hozir davom etish uchun kattaroq tarifni tanlang.',
  profile: 'O\'zingizga mos rejani tanlang.',
} as const;

export default function TariffsSheet({ visible, current, reason, onClose }: Props) {
  return (
    <Sheet visible={visible} title={TITLE[reason]} onClose={onClose}>
      <Text style={st.sub}>{SUB[reason]}</Text>
      {TIERS.map((t) => {
        const active = t.id === current;
        const featured = t.id === 'plus';
        const body = (
          <>
            <View style={st.head}>
              <View style={[st.icon, featured && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Icon name={t.icon as IconName} size={20} color={featured ? '#fff' : colors.primary} />
              </View>
              <Text style={[st.name, featured && { color: '#fff' }]}>{t.name}</Text>
              {active ? (
                <View style={[st.badge, { backgroundColor: colors.auroraLight }]}>
                  <Text style={[st.badgeText, { color: colors.aurora }]}>Joriy</Text>
                </View>
              ) : t.soon ? (
                <View style={[st.badge, featured && { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
                  <Text style={[st.badgeText, featured && { color: '#fff' }]}>Tez orada</Text>
                </View>
              ) : null}
            </View>
            <Text style={[st.limit, featured && { color: '#fff' }]}>
              {t.aiPerDay === null ? 'Cheksiz AI savollar' : `Kuniga ${t.aiPerDay} ta AI savol`}
            </Text>
            {t.perks.slice(1).map((p) => (
              <View key={p} style={st.perk}>
                <Icon name="check" size={16} color={featured ? '#fff' : colors.aurora} />
                <Text style={[st.perkText, featured && { color: '#EDEDFF' }]}>{p}</Text>
              </View>
            ))}
          </>
        );
        return featured ? (
          <LinearGradient key={t.id} colors={['#4343B0', '#5B5BD6', '#1FB38E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.card}>
            {body}
          </LinearGradient>
        ) : (
          <View key={t.id} style={[st.card, st.plain, active && { borderColor: colors.primary }]}>
            {body}
          </View>
        );
      })}
      <Text style={st.note}>
        Sinov davrida to'lov hali ochilmagan — Plus va Pro tez orada. Narxlar ishga tushishdan oldin e'lon qilinadi.
      </Text>
      <Button title={reason === 'welcome' ? 'Bepul boshlash' : 'Tushunarli'} onPress={onClose} style={{ marginTop: 6 }} />
      {reason === 'limit' && (
        <Pressable onPress={onClose} style={{ alignSelf: 'center', marginTop: 12 }}>
          <Text style={st.later}>Ertagacha kutaman</Text>
        </Pressable>
      )}
    </Sheet>
  );
}

const st = StyleSheet.create({
  sub: { fontSize: 14, color: colors.muted, lineHeight: 20, marginBottom: 14 },
  card: { borderRadius: 22, padding: 16, marginBottom: 12 },
  plain: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1, fontSize: 19, fontWeight: '800', color: colors.text },
  badge: { backgroundColor: colors.primaryLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  limit: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 12, marginBottom: 6 },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  perkText: { fontSize: 14, color: colors.text },
  note: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 2, marginBottom: 6 },
  later: { fontSize: 14, color: colors.muted, fontWeight: '600' },
});
