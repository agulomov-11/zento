/**
 * Uydan va uyga reys: borish — birinchi shaharga, qaytish — oxirgi shahardan. Ular boshqa-boshqa
 * aeroport bo'lsa (Samarqand → … → Xiva, Madina → Makka), bu "open-jaw": ikkita bir tomonlama bilet.
 */
import { airportFor } from './destinations/geo';
import { City } from './destinations/types';
import { estimateFlightUsd, oneWayFlightUsd, searchLink } from './flights';
import { cityName } from './i18n/data';
import { departureName } from './links';
import { stopRanges, stopTitle } from './stops';
import { Trip } from './types';

export type FlightLeg = { from: string; to: string; fromName: string; toName: string; date: string; usd: number };
export type TripFlight = {
  /** Borish va qaytish boshqa-boshqa shahar aeroportidan */
  openJaw: boolean;
  out: FlightLeg;
  back: FlightLeg;
  /** Bir kishiga taxminiy narx, ikki tomonga */
  usd: number;
};

/** Safar reyslari; uchish kerak bo'lmasa (uydagi shahar) — null */
export function tripFlight(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, city: City | null, from: string): TripFlight | null {
  if (!city?.iata) return null;
  const ranges = stopRanges(trip);
  const first = ranges[0];
  const last = ranges[ranges.length - 1];
  const a = first ? airportFor(first.city, first.region ?? 0) : undefined;
  const b = last ? airportFor(last.city, last.region ?? 0) : undefined;
  const inCode = a?.code ?? city.iata;
  const outCode = b?.code ?? city.iata;
  if (inCode === from && outCode === from) return null;
  const inName = first ? stopTitle(first, city) : '';
  const outName = last ? stopTitle(last, city) : inName;
  const home = departureName(from);
  const openJaw = inCode !== outCode;
  const round = estimateFlightUsd(from, city);
  const inUsd = openJaw && a ? oneWayFlightUsd(from, inCode, a.pos) : round / 2;
  const outUsd = openJaw && b ? oneWayFlightUsd(from, outCode, b.pos) : round / 2;
  return {
    openJaw,
    out: { from, to: inCode, fromName: home, toName: inName || cityName(city), date: trip.startDate, usd: inUsd },
    back: { from: outCode, to: from, fromName: outName || cityName(city), toName: home, date: trip.endDate, usd: outUsd },
    usd: inUsd + outUsd,
  };
}

/** Bir tomonga qidiruv havolasi (Aviasales) */
export const legLink = (leg: FlightLeg, people: number) => searchLink(leg.from, leg.to, leg.date, '', people);
