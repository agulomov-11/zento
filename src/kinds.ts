import { Place, TransitMode } from './destinations/types';
import { IconName } from './components/ui';
import { tr, tk } from './i18n';

export type KindStyle = { icon: IconName; color: string; bg: string; label: string };

/** Shaharlararo yo'l (rejadagi o'tish): emoji → nomi */
const MOVE: Record<string, string> = { '🚄': tk('Poyezd'), '🚌': tk('Avtobus'), '✈️': tk('Samolyot'), '🚕': tk('Mashina') };

/** Joy turi uchun chiziqli ikonka va rang (emoji o'rniga) */
export function kindStyle(p: Place): KindStyle {
  if (p.kind === 'ovqat') {
    if (p.meal === 'shirinlik') return { icon: 'gift', color: '#D9468F', bg: '#FCE8F2', label: tr('Shirinlik') };
    if (p.meal === 'kechki') return { icon: 'sunset', color: '#C2410C', bg: '#FFEDE1', label: tr('Kechki ovqat') };
    return { icon: 'coffee', color: '#B45309', bg: '#FFF4E0', label: tr('Tushlik') };
  }
  if (p.icon && MOVE[p.icon]) return { icon: 'navigation', color: '#B3263A', bg: '#FDE8EB', label: tr(MOVE[p.icon]) };
  switch (p.kind) {
    case 'din':
      return p.icon === '⛪'
        ? { icon: 'bell', color: '#0E8A6E', bg: '#E2F7F0', label: tr('Ibodatxona') }
        : { icon: 'moon', color: '#0E8A6E', bg: '#E2F7F0', label: tr('Masjid / ziyoratgoh') };
    case 'tarix':
      return { icon: 'clock', color: '#5B5BD6', bg: '#ECECFC', label: tr('Tarixiy joy') };
    case 'muzey':
      return { icon: 'book-open', color: '#9333EA', bg: '#F3E8FF', label: tr('Muzey') };
    case 'bozor':
      return { icon: 'shopping-bag', color: '#EA580C', bg: '#FFEDD5', label: tr('Bozor') };
    case 'tabiat':
      return { icon: 'sun', color: '#16A34A', bg: '#DCFCE7', label: tr('Tabiat') };
    case 'tajriba':
      return { icon: 'star', color: '#CA8A04', bg: '#FEF9C3', label: tr('Tajriba') };
    case 'manzara':
      return { icon: 'camera', color: '#2563EB', bg: '#DBEAFE', label: tr('Manzara') };
    case 'sayr':
    default:
      return { icon: 'compass', color: '#DB2777', bg: '#FCE7F3', label: tr('Sayr') };
  }
}

/** Transport turi uchun ikonka va nom */
export const MODE_STYLE: Record<TransitMode, { icon: IconName; label: string; color: string }> = {
  piyoda: { icon: 'user', label: tk('Piyoda'), color: '#16A34A' },
  metro: { icon: 'git-commit', label: tk('Metro'), color: '#DC2626' },
  tramvay: { icon: 'git-branch', label: tk('Tramvay'), color: '#EA580C' },
  avtobus: { icon: 'truck', label: tk('Avtobus'), color: '#2563EB' },
  parom: { icon: 'anchor', label: tk('Parom'), color: '#0891B2' },
  taksi: { icon: 'navigation', label: tk('Taksi'), color: '#CA8A04' },
  poyezd: { icon: 'fast-forward', label: tk('Poyezd'), color: '#7C3AED' },
  funikulyor: { icon: 'trending-up', label: tk('Funikulyor'), color: '#DB2777' },
  kanat: { icon: 'trending-up', label: tk("Kanat yo'li"), color: '#DB2777' },
  monorels: { icon: 'git-commit', label: tk('Monorels'), color: '#9333EA' },
};
