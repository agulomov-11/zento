import { Place, TransitMode } from './destinations/types';
import { IconName } from './components/ui';

export type KindStyle = { icon: IconName; color: string; bg: string; label: string };

/** Joy turi uchun chiziqli ikonka va rang (emoji o'rniga) */
export function kindStyle(p: Place): KindStyle {
  if (p.kind === 'ovqat') {
    if (p.meal === 'shirinlik') return { icon: 'gift', color: '#D9468F', bg: '#FCE8F2', label: 'Shirinlik' };
    if (p.meal === 'kechki') return { icon: 'sunset', color: '#C2410C', bg: '#FFEDE1', label: 'Kechki ovqat' };
    return { icon: 'coffee', color: '#B45309', bg: '#FFF4E0', label: 'Tushlik' };
  }
  switch (p.kind) {
    case 'din':
      return p.icon === '⛪'
        ? { icon: 'bell', color: '#0E8A6E', bg: '#E2F7F0', label: 'Ibodatxona' }
        : { icon: 'moon', color: '#0E8A6E', bg: '#E2F7F0', label: 'Masjid / ziyoratgoh' };
    case 'tarix':
      return { icon: 'clock', color: '#5B5BD6', bg: '#ECECFC', label: 'Tarixiy joy' };
    case 'muzey':
      return { icon: 'book-open', color: '#9333EA', bg: '#F3E8FF', label: 'Muzey' };
    case 'bozor':
      return { icon: 'shopping-bag', color: '#EA580C', bg: '#FFEDD5', label: 'Bozor' };
    case 'tabiat':
      return { icon: 'sun', color: '#16A34A', bg: '#DCFCE7', label: 'Tabiat' };
    case 'tajriba':
      return { icon: 'star', color: '#CA8A04', bg: '#FEF9C3', label: 'Tajriba' };
    case 'manzara':
      return { icon: 'camera', color: '#2563EB', bg: '#DBEAFE', label: 'Manzara' };
    case 'sayr':
    default:
      return { icon: 'compass', color: '#DB2777', bg: '#FCE7F3', label: 'Sayr' };
  }
}

/** Transport turi uchun ikonka va nom */
export const MODE_STYLE: Record<TransitMode, { icon: IconName; label: string; color: string }> = {
  piyoda: { icon: 'user', label: 'Piyoda', color: '#16A34A' },
  metro: { icon: 'git-commit', label: 'Metro', color: '#DC2626' },
  tramvay: { icon: 'git-branch', label: 'Tramvay', color: '#EA580C' },
  avtobus: { icon: 'truck', label: 'Avtobus', color: '#2563EB' },
  parom: { icon: 'anchor', label: 'Parom', color: '#0891B2' },
  taksi: { icon: 'navigation', label: 'Taksi', color: '#CA8A04' },
  poyezd: { icon: 'fast-forward', label: 'Poyezd', color: '#7C3AED' },
  funikulyor: { icon: 'trending-up', label: 'Funikulyor', color: '#DB2777' },
  kanat: { icon: 'trending-up', label: "Kanat yo'li", color: '#DB2777' },
  monorels: { icon: 'git-commit', label: 'Monorels', color: '#9333EA' },
};
