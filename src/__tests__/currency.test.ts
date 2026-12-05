import { describe, expect, it } from '@jest/globals';
import { currencyInfo, formatPrice, normCurrency, toUsd } from '../currency';

describe('normCurrency', () => {
  it('eski erkin yozilgan qiymatlarni taniydi', () => {
    expect(normCurrency('USD')).toBe('USD');
    expect(normCurrency(' $ ')).toBe('USD');
    expect(normCurrency('рубль')).toBe('RUB');
    expect(normCurrency('₽')).toBe('RUB');
    expect(normCurrency('so‘m')).toBe("so'm");
    expect(normCurrency(undefined)).toBe("so'm");
    expect(normCurrency('EUR')).toBe("so'm");
  });
});

describe('formatPrice', () => {
  it('0 — bepul', () => {
    expect(formatPrice(0, 'USD')).toBe('Bepul');
    expect(formatPrice(0, "so'm")).toBe('Bepul');
  });

  it('dollar butun songacha, kamida $1', () => {
    expect(formatPrice(12.4, 'USD')).toBe('~$12');
    expect(formatPrice(0.2, 'USD')).toBe('~$1');
  });

  it("so'm va rubl qadam bo'yicha yaxlitlanadi", () => {
    // Kurslar: 12 700 so'm/$ (qadam 1000), 82 ₽/$ (qadam 10)
    expect(formatPrice(12, "so'm")).toBe("~152 000 so'm");
    expect(formatPrice(12, 'RUB')).toBe('~980 ₽');
    expect(formatPrice(0.001, "so'm")).toBe("~1 000 so'm");
  });
});

describe('toUsd', () => {
  it('formatPrice bilan muvofiq', () => {
    expect(toUsd(100, 'USD')).toBe(100);
    expect(toUsd(currencyInfo('RUB').perUsd * 5, 'RUB')).toBeCloseTo(5);
  });
});
