import { describe, expect, it } from '@jest/globals';
import { sha256 } from '../sha256';

// Kutilgan qiymatlar Node `crypto.createHash('sha256')` bilan hisoblangan
const VECTORS: [string, string][] = [
  ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
  ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
  ['Zento', 'bd927b8674e0393add6b9f698090cd2e4389123567423dc1f68844203406ab77'],
  ["o'zbekcha matn — ŞÇ ж 🚀", 'b1561f0ef8a3e110f625029733bfdc732351a2e397540c98bfbd008b47a6b137'],
  ['a'.repeat(1000), '41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3'],
];

describe('sha256', () => {
  it.each(VECTORS)('UTF-8 matn uchun to‘g‘ri xesh: %#', (text, hex) => {
    expect(sha256(text)).toBe(hex);
  });
});
