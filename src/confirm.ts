import { Alert, Platform } from 'react-native';
import { tr } from './i18n';

type ConfirmHandler = (title: string, message: string, onOk: () => void, okText: string) => void;
let webConfirm: ConfirmHandler | null = null;
/** Web'da tasdiqlash oynasini ko'rsatuvchi komponentni ro'yxatdan o'tkazish */
export const setConfirmHandler = (h: ConfirmHandler | null) => {
  webConfirm = h;
};

/** Web va mobil uchun tasdiqlash oynasi */
export function confirm(title: string, message: string, onOk: () => void, okText = tr("O'chirish")) {
  if (Platform.OS === 'web') {
    // Brauzerning window.confirm'i ba'zi joylarda (masalan, iframe ichida) bloklanadi,
    // shuning uchun ilovaning o'z oynasi ishlatiladi.
    webConfirm?.(title, message, onOk, okText);
    return;
  }
  Alert.alert(title, message, [
    { text: tr('Bekor qilish'), style: 'cancel' },
    { text: okText, style: 'destructive', onPress: onOk },
  ]);
}
