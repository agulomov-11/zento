import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
  type ScrollViewInstance,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, noOutline, radius, shadow } from '../theme';
import { tr, useI18n } from '../i18n';

export type IconName = React.ComponentProps<typeof Feather>['name'];

/** Ingichka chiziqli ikonka (Feather to'plami) */
export function Icon({ name, size = 20, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  return <Feather name={name} size={size} color={color} />;
}

/** Aylana ichidagi ikonka-tugma (orqaga, qo'ng'iroqcha va h.k.) */
export function IconButton({
  name,
  onPress,
  size = 44,
  color = colors.text,
  bg = colors.card,
  style,
  label,
}: {
  name: IconName;
  onPress?: () => void;
  size?: number;
  color?: string;
  bg?: string;
  style?: ViewStyle;
  label?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' },
        bg !== 'transparent' && s.iconBtnBorder,
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      <Feather name={name} size={Math.round(size * 0.45)} color={color} />
    </Pressable>
  );
}

/** Kichik rangli belgi: "Kutilmoqda", "Davom etmoqda" */
export function Pill({ text, color, bg, icon }: { text: string; color: string; bg: string; icon?: IconName }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {icon && <Feather name={icon} size={12} color={color} />}
      <Text style={[s.pillText, { color }]}>{text}</Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  style,
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
}) {
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.danger : 'transparent';
  const fg = variant === 'ghost' ? colors.primary : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        variant === 'ghost' && { borderWidth: 1.5, borderColor: colors.primary },
        style,
      ]}
    >
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#A0AEB5"
        {...props}
        style={[
          s.input,
          noOutline,
          props.multiline && { minHeight: 70, textAlignVertical: 'top' },
          error ? { borderColor: colors.danger } : null,
        ]}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function Sheet({
  visible,
  title,
  onClose,
  children,
  tall,
  scrollRef,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Balandlik qat'iy (ichidagi ro'yxat o'zgarsa ham oyna sakramaydi — masalan, qidiruvda) */
  tall?: boolean;
  /** Ichidagi aylantirish (masalan, keyingi qadamga o'tganda tepaga qaytish uchun) */
  scrollRef?: React.Ref<ScrollViewInstance>;
}) {
  useI18n();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[s.sheet, tall && s.sheetTall]}>
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>{title}</Text>
            <IconButton name="x" onPress={onClose} size={36} bg={colors.bg} label={tr('Yopish')} />
          </View>
          <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Empty({ icon, title, hint }: { icon: string; title: string; hint?: string }) {
  return (
    <View style={s.empty}>
      <Text style={{ fontSize: 44 }}>{icon}</Text>
      <Text style={s.emptyTitle}>{title}</Text>
      {hint ? <Text style={s.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

export function Fab({ onPress, label = '+' }: { onPress: () => void; label?: string }) {
  useI18n();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label === '+' ? tr("Qo'shish") : label}
      style={({ pressed }) => [s.fab, pressed && { opacity: 0.85 }]}
    >
      {label === '+' ? <Feather name="plus" size={28} color="#fff" /> : <Text style={s.fabText}>{label}</Text>}
    </Pressable>
  );
}

export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={s.track}>
      <View style={[s.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const s = StyleSheet.create({
  btn: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 999, alignItems: 'center' },
  iconBtnBorder: { borderWidth: 1, borderColor: colors.border },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillText: { fontSize: 12, fontWeight: '700' },
  btnText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 13, color: colors.muted, marginBottom: 6, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: '#F7F7FC',
  },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,20,50,0.4)' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 16,
    maxHeight: '90%',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  sheetTall: { height: '90%' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  close: { fontSize: 20, color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius,
    padding: 16,
    ...shadow,
  },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: colors.text, marginTop: 12, textAlign: 'center' },
  emptyHint: { fontSize: 14, color: colors.muted, marginTop: 6, textAlign: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 30, fontWeight: '500', marginTop: -2 },
  track: { height: 8, backgroundColor: colors.primaryLight, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
