import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

/** Sayohat sahifasining tablari uchun umumiy uslublar */
export const common = StyleSheet.create({
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10, marginTop: 4 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary },
  actTitle: { fontSize: 16, fontWeight: '600', color: colors.text, flexShrink: 1 },
  doneText: { textDecorationLine: 'line-through', color: colors.muted },
  meta: { fontSize: 13, color: colors.muted },
  muted: { color: colors.muted, fontSize: 13 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
});
