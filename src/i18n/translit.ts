/**
 * O'zbek lotin yozuvidan kirill yozuviga transliteratsiya.
 * `{nom}` ko'rinishidagi o'rinbosarlar va havolalar o'zgarmaydi.
 */

const APOS = /['ʻʼ‘’`]/;

const SINGLE: Record<string, string> = {
  a: 'а',
  b: 'б',
  c: 'ц',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'ҳ',
  i: 'и',
  j: 'ж',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'қ',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'в',
  x: 'х',
  y: 'й',
  z: 'з',
};

const isLetter = (ch: string | undefined) => !!ch && /[a-zA-Zʻʼ'‘’`]/.test(ch);
const isUpper = (ch: string) => ch !== ch.toLowerCase();

/** Katta harf: "Sh" → "Ш", "SH" → "Ш" (keyingi harf ham katta bo'lsa — butun so'z katta) */
function caseLike(src: string, cyr: string, next: string | undefined): string {
  if (!isUpper(src[0])) return cyr;
  const wordUpper = src.length > 1 ? isUpper(src[1]) : !!next && /[A-Z]/.test(next);
  return wordUpper ? cyr.toUpperCase() : cyr[0].toUpperCase() + cyr.slice(1);
}

/** Brend nomlari lotincha qoladi: "Zento'dan" → "Zento'дан" */
const BRANDS = /^(Zento)(['ʻʼ‘’`]?)(.*)$/;

function word(w: string): string {
  const brand = BRANDS.exec(w);
  if (brand) return brand[1] + brand[2] + (brand[3] ? word(brand[3]) : '');
  let out = '';
  let i = 0;
  while (i < w.length) {
    const c = w[i];
    const lc = c.toLowerCase();
    const n1 = w[i + 1];
    const l1 = n1?.toLowerCase();
    const next = w[i + 2];
    // o' → ў, g' → ғ
    if ((lc === 'o' || lc === 'g') && n1 && APOS.test(n1)) {
      out += caseLike(c, lc === 'o' ? 'ў' : 'ғ', w[i + 2]);
      i += 2;
      continue;
    }
    if (lc === 's' && l1 === 'h') {
      out += caseLike(c + n1, 'ш', next);
      i += 2;
      continue;
    }
    if (lc === 'c' && l1 === 'h') {
      out += caseLike(c + n1, 'ч', next);
      i += 2;
      continue;
    }
    if (lc === 'y' && l1 && 'aoue'.includes(l1) && !(l1 === 'o' && next && APOS.test(next))) {
      const map: Record<string, string> = { a: 'я', o: 'ё', u: 'ю', e: 'е' };
      out += caseLike(c + n1, map[l1], next);
      i += 2;
      continue;
    }
    if (lc === 'e' && !isLetter(w[i - 1])) {
      out += caseLike(c, 'э', n1);
      i += 1;
      continue;
    }
    if (APOS.test(c)) {
      // Tutuq belgisi: ma'lum → маълум (so'z oxirida yoki harfsiz — o'zgarmaydi)
      out += isLetter(w[i - 1]) && isLetter(n1) ? 'ъ' : c;
      i += 1;
      continue;
    }
    const cyr = SINGLE[lc];
    out += cyr ? caseLike(c, cyr, n1) : c;
    i += 1;
  }
  return out;
}

export function toCyrillic(text: string): string {
  // Havola, e-pochta va {o'rinbosar}larni o'zgartirmaymiz
  return text
    .split(/(\{[^}]+\}|https?:\/\/\S+|\S+@\S+)/)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/[A-Za-zʻʼ'‘’`]+/g, word)))
    .join('');
}
