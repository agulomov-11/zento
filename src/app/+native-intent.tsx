/**
 * Google/Apple bilan kirishdan qaytishda telefon "zento://auth-callback?code=…" ochadi.
 * Kodni brauzer oynasi o'zi qaytaradi (signInWithProvider), shuning uchun ilova ichida
 * alohida sahifa kerak emas — bosh sahifaga yo'naltiriladi.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  return path.includes('auth-callback') ? '/' : path;
}
