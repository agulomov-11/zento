import { Platform, TextStyle } from 'react-native';

/**
 * Zento dizayn tizimi — "Qutb shafag'i": ko'k-binafsha asosiy rang,
 * shafaqning yashil-moviy va pushti ranglari kichik urg'ular uchun.
 */
export const colors = {
  primary: '#5B5BD6',
  primaryDark: '#4343B0',
  primaryLight: '#ECECFC',
  /** Shafaqning yashil-moviy rangi (muvaffaqiyat, "davom etmoqda") */
  aurora: '#1FB38E',
  auroraLight: '#E2F7F0',
  /** Pushti urg'u ("kutilmoqda") */
  rose: '#D9468F',
  roseLight: '#FCE8F2',
  /** Iliq urg'u (Zento taklifi, ogohlantirishlar) */
  accent: '#F08A3C',
  accentLight: '#FFF1E6',
  night: '#141432',
  danger: '#DC4B4B',
  bg: '#F3F3F9',
  card: '#FFFFFF',
  text: '#1B1B2F',
  muted: '#8A8AA3',
  border: '#E7E7F1',
  success: '#1FB38E',
};

/** Web'da brauzerning qora fokus ramkasini o'chiradi (maydonlarning o'z fokus uslubi bor) */
export const noOutline: TextStyle | null = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

export const radius = 22;

export const shadow = {
  shadowColor: '#2B2B6B',
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
} as const;
