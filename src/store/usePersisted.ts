import { useEffect, useRef, useState } from 'react';

/**
 * Qurilmada saqlanadigan holat: bir marta yuklanadi, keyin har o'zgarishda saqlanadi.
 *
 * Saqlash oxirgi yozilgan (yoki yuklangan) qiymat bilan solishtiriladi, shuning uchun
 * yuklangan ma'lumot qayta yozilmaydi va effekt ikki marta ishlasa ham (React StrictMode)
 * ortiqcha saqlash bo'lmaydi.
 */
export function usePersisted<T>(initial: T, load: () => Promise<T>, save: (value: T) => Promise<void>) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const lastSaved = useRef<T>(initial);

  useEffect(() => {
    let alive = true;
    load().then((v) => {
      if (!alive) return;
      lastSaved.current = v;
      setValue(v);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  useEffect(() => {
    if (!loaded || value === lastSaved.current) return;
    lastSaved.current = value;
    save(value);
  }, [value, loaded, save]);

  return [value, setValue, loaded] as const;
}
