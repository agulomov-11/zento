import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Trip } from '../types';
import { colors, noOutline, shadow } from '../theme';
import { todayISO } from '../utils';
import { Icon } from '../components/ui';
import { AIAction, askZento, ChatMessage, newMessage, starterChips } from '../ai';
import { aiLeft, aiLimit, Settings } from '../settings';
import { tr, useI18n } from '../i18n';

type Props = {
  trips: Trip[];
  settings: Settings;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  /** Bitta savol sarflandi */
  onSpend: () => void;
  /** Limit tugadi — tariflarni ko'rsatish */
  onLimit: () => void;
  /** Javobdagi tugma; true qaytarsa — bajarildi */
  onAction: (a: AIAction) => boolean;
  /** Mehmon: AI faqat hisob bilan */
  locked: boolean;
  onLogin: () => void;
};

export default function AIScreen({ trips, settings, messages, setMessages, onSpend, onLimit, onAction, locked, onLogin }: Props) {
  useI18n();
  const today = todayISO();
  const current = useMemo(
    () => trips.filter((t) => t.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [trips, today],
  );
  const [tripId, setTripId] = useState<string | null>(current[0]?.id ?? null);
  const trip = trips.find((t) => t.id === tripId) ?? null;
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [chips, setChips] = useState<string[]>(() => starterChips(trip));
  const scroll = useRef<ScrollViewInstance>(null);
  const left = aiLeft(settings);
  const limit = aiLimit(settings);

  /** Sayohat almashganda — suhbat hali boshlanmagan bo'lsa, tayyor savollar ham yangilanadi */
  const pickTrip = (id: string | null) => {
    if (id === tripId) return;
    setTripId(id);
    if (!messages.length) setChips(starterChips(trips.find((t) => t.id === id) ?? null));
  };

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    if (left !== null && left <= 0) {
      onLimit();
      return;
    }
    setText('');
    setChips([]);
    setMessages((m) => [...m, newMessage('user', question)]);
    setBusy(true);
    onSpend();
    try {
      const reply = await askZento(question, { trips, trip, currency: settings.currency });
      setMessages((m) => [...m, newMessage('assistant', reply.text, reply.actions)]);
      setChips(reply.chips ?? []);
    } catch {
      setMessages((m) => [...m, newMessage('assistant', tr("Kechirasiz, javob olishda xatolik bo'ldi. Qaytadan urinib ko'ring."))]);
    } finally {
      setBusy(false);
    }
  };

  const act = (msg: ChatMessage, a: AIAction) => {
    if (onAction(a) && a.type === 'addPlan') {
      setMessages((m) => m.map((x) => (x.id === msg.id ? { ...x, done: true } : x)));
    }
  };

  if (locked) {
    return (
      <View style={st.lockWrap}>
        <LinearGradient colors={['#4343B0', '#5B5BD6', '#1FB38E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.lockIcon}>
          <Icon name="message-circle" size={34} color="#fff" />
        </LinearGradient>
        <Text style={st.lockTitle}>{tr('Zento AI uchun hisobingizga kiring')}</Text>
        <Text style={st.lockText}>
          {tr('Hisob bilan har kuni {n} ta bepul savol beriladi: kunlik reja, ovqat, byudjet, chiptalar — hammasi bir joyda.', {
            n: limit ?? 10,
          })}
        </Text>
        <Pressable onPress={onLogin} style={({ pressed }) => [st.lockBtn, pressed && { opacity: 0.9 }]}>
          <Icon name="log-in" size={18} color="#fff" />
          <Text style={st.lockBtnText}>{tr("Kirish yoki ro'yxatdan o'tish")}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={st.header}>
        <View style={st.logo}>
          <Icon name="message-circle" size={20} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>{tr('Zento AI')}</Text>
          <Text style={st.subtitle}>{tr('Sayohat yordamchingiz')}</Text>
        </View>
        <View style={[st.counter, left === 0 && { backgroundColor: colors.roseLight }]}>
          <Icon name="zap" size={14} color={left === 0 ? colors.rose : colors.primary} />
          <Text style={[st.counterText, left === 0 && { color: colors.rose }]}>{left === null ? tr('Cheksiz') : `${left}/${limit}`}</Text>
        </View>
      </View>

      {current.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.tripsWrap} contentContainerStyle={st.trips}>
          {[
            ...current.map((t) => ({ id: t.id as string | null, label: t.destination.split(',')[0] })),
            { id: null, label: tr('Umumiy') },
          ].map((t) => {
            const active = t.id === tripId;
            return (
              <Pressable key={t.id ?? 'none'} onPress={() => pickTrip(t.id)} style={[st.tripChip, active && st.tripChipActive]}>
                {t.id && <Icon name="map-pin" size={13} color={active ? '#fff' : colors.muted} />}
                <Text style={[st.tripChipText, active && { color: '#fff' }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={st.list}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
      >
        {messages.length === 0 && (
          <>
            <LinearGradient colors={['#4343B0', '#5B5BD6', '#1FB38E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.promo}>
              <Text style={st.promoBig}>{left === null ? '∞' : left}</Text>
              <Text style={st.promoTitle}>{left === null ? tr('Cheksiz savollar') : tr('Bugun {left} ta bepul savol', { left })}</Text>
              <Text style={st.promoText}>
                {tr("Kunlik reja tuzaman, ovqatlanish joylarini topaman, xarajatni hisoblayman — va bir bosishda rejangizga qo'shaman.")}
              </Text>
            </LinearGradient>
            <View style={st.notice}>
              <Icon name="info" size={16} color={colors.accent} />
              <Text style={st.noticeText}>
                {tr(
                  "Sinov rejimi: javoblar hozircha Zento bazasidan. Claude asosidagi to'liq AI tez orada ulanadi (hisobga kirish bilan).",
                )}
              </Text>
            </View>
          </>
        )}

        {messages.map((m) => (
          <View key={m.id} style={[st.bubble, m.role === 'user' ? st.user : st.bot]}>
            <Text style={[st.msg, m.role === 'user' && { color: '#fff' }]}>{m.text}</Text>
            {m.actions?.map((a, i) => {
              const done = m.done && a.type === 'addPlan';
              return (
                <Pressable
                  key={i}
                  disabled={done}
                  onPress={() => act(m, a)}
                  style={({ pressed }) => [st.action, done && st.actionDone, pressed && { opacity: 0.85 }]}
                >
                  <Icon
                    name={done ? 'check' : a.type === 'addPlan' ? 'plus-circle' : a.type === 'openShop' ? 'shopping-bag' : 'map'}
                    size={16}
                    color={done ? colors.aurora : '#fff'}
                  />
                  <Text style={[st.actionText, done && { color: colors.aurora }]}>{done ? tr("Rejaga qo'shildi") : a.label}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {busy && (
          <View style={[st.bubble, st.bot, st.typing]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={st.typingText}>{tr('Zento yozmoqda…')}</Text>
          </View>
        )}

        {!busy && chips.length > 0 && (
          <View style={st.chips}>
            {chips.map((c) => (
              <Pressable key={c} onPress={() => send(c)} style={({ pressed }) => [st.chip, pressed && { opacity: 0.8 }]}>
                <Text style={st.chipText}>{c}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={st.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={left === 0 ? tr('Bugungi savollar tugadi') : tr('Savolingizni yozing…')}
          placeholderTextColor={colors.muted}
          style={[st.input, noOutline]}
          multiline
          onSubmitEditing={() => send(text)}
          blurOnSubmit
          returnKeyType="send"
        />
        <Pressable
          onPress={() => (left === 0 ? onLimit() : send(text))}
          style={[st.send, (!text.trim() || busy) && left !== 0 && { opacity: 0.45 }]}
          accessibilityLabel={tr('Yuborish')}
        >
          <Icon name={left === 0 ? 'lock' : 'arrow-up'} size={20} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  lockWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  lockIcon: { width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  lockTitle: { fontSize: 21, fontWeight: '800', color: colors.text, textAlign: 'center' },
  lockText: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 22,
    marginTop: 8,
  },
  lockBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10 },
  logo: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  counterText: { fontSize: 13, fontWeight: '800', color: colors.primary },
  tripsWrap: { flexGrow: 0 },
  trips: { gap: 8, paddingHorizontal: 20, paddingBottom: 8 },
  tripChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tripChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tripChipText: { fontSize: 13, fontWeight: '700', color: colors.text },
  list: { padding: 20, paddingTop: 8, gap: 10 },
  promo: { borderRadius: 26, padding: 20 },
  promoBig: { color: '#fff', fontSize: 44, fontWeight: '900' },
  promoTitle: { color: '#fff', fontSize: 19, fontWeight: '800', marginTop: 2 },
  promoText: { color: '#E6E6FF', fontSize: 14, lineHeight: 20, marginTop: 6 },
  notice: { flexDirection: 'row', gap: 8, backgroundColor: colors.accentLight, borderRadius: 16, padding: 12 },
  noticeText: { flex: 1, fontSize: 12, color: colors.text, lineHeight: 17 },
  bubble: { maxWidth: '88%', borderRadius: 20, padding: 13 },
  user: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bot: { alignSelf: 'flex-start', backgroundColor: colors.card, borderBottomLeftRadius: 6, ...shadow },
  msg: { fontSize: 15, color: colors.text, lineHeight: 21 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 10,
  },
  actionDone: { backgroundColor: colors.auroraLight },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  typing: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typingText: { fontSize: 13, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  chip: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  chipText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 44,
    backgroundColor: '#F7F7FC',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    color: colors.text,
  },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
