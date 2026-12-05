import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { daysBetween, formatDate, formatMoney, formatRange, parseAmount, parseDate, toISO, tripDays, tripStatus } from '../utils';

describe('sanalar', () => {
  it('parseDate mahalliy vaqtda o‘qiydi va noto‘g‘ri sanani rad etadi', () => {
    const d = parseDate('2027-03-09');
    expect(d?.getFullYear()).toBe(2027);
    expect(d?.getMonth()).toBe(2);
    expect(d?.getDate()).toBe(9);
    expect(parseDate('2027-02-30')).toBeNull();
    expect(parseDate('09.03.2027')).toBeNull();
    expect(parseDate('')).toBeNull();
  });

  it('toISO ↔ parseDate o‘zaro teskari', () => {
    expect(toISO(parseDate('2027-12-31')!)).toBe('2027-12-31');
  });

  it('daysBetween va tripDays oy chegarasidan o‘tadi', () => {
    expect(daysBetween('2027-01-30', '2027-02-02')).toBe(3);
    expect(tripDays('2027-01-30', '2027-02-02')).toEqual(['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02']);
    expect(tripDays('2027-02-02', '2027-01-30')).toEqual([]);
  });

  it('formatDate va formatRange o‘zbekcha', () => {
    expect(formatDate('2027-03-09')).toBe('9-mart');
    expect(formatDate('2027-03-09', true)).toBe('9-mart, Seshanba');
    expect(formatRange('2027-03-09', '2027-03-12')).toBe('9-mart – 12-mart 2027');
    expect(formatDate('xato')).toBe('xato');
  });
});

describe('tripStatus', () => {
  beforeAll(() => {
    jest.useFakeTimers({ now: new Date(2027, 2, 10, 12) });
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it('kelgusi, davom etayotgan va yakunlangan sayohatlar', () => {
    expect(tripStatus('2027-03-11', '2027-03-15')).toEqual({ label: 'Ertaga boshlanadi', kind: 'upcoming' });
    expect(tripStatus('2027-03-20', '2027-03-25').label).toBe('10 kundan keyin');
    expect(tripStatus('2027-03-08', '2027-03-12')).toEqual({ label: 'Davom etmoqda · 3/5-kun', kind: 'active' });
    expect(tripStatus('2027-03-01', '2027-03-05').kind).toBe('past');
  });
});

describe('pul', () => {
  it('formatMoney minglarni bo‘sh joy bilan ajratadi', () => {
    expect(formatMoney(1234567)).toBe('1 234 567');
    expect(formatMoney(-1500.5, 'USD')).toBe('-1 500,5 USD');
    expect(formatMoney(0)).toBe('0');
  });

  it('parseAmount bo‘sh joy va vergulni qabul qiladi', () => {
    expect(parseAmount('15 000 000')).toBe(15000000);
    expect(parseAmount('12,5')).toBe(12.5);
    expect(parseAmount('abc')).toBeNaN();
  });
});
