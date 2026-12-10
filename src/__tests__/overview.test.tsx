import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Linking } from 'react-native';
import TripForm from '../components/TripForm';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { searchLink } from '../flights';
import { tripBookings, tripDocs } from '../overview';
import OverviewTab from '../screens/trip/OverviewTab';
import { Trip } from '../types';
import { tripDays } from '../utils';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const base: Trip = {
  id: 't',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-18',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 2,
  hotelArea: 'Eski shahar',
};
const umra: Trip = {
  ...base,
  destination: 'Makka',
  startDate: '2027-02-01',
  endDate: '2027-02-08',
  hotelArea: undefined,
  stops: [
    { city: 'makka', region: 1, nights: 3, hotelArea: 'Masjid an-Nabaviy' },
    { city: 'makka', region: 0, nights: 4, hotelArea: 'Masjid al-Haram' },
  ],
};
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('hujjatlar', () => {
  it('davlatga qarab: vizasiz Turkiya, vizali Dubay, Umra, ichki safar', () => {
    const tr = tripDocs(base, city('istanbul'));
    expect(ids(tr)).toEqual(['passport', 'visa', 'insurance', 'copies']);
    expect(tr[1].title).toBe('Viza kerak emas');
    expect(tr[2].detail).toBe('5 kunga, 2 kishi');
    const ae = tripDocs({ ...base, destination: 'Dubay' }, city('dubai'));
    expect(ae[1]).toMatchObject({ title: 'Viza', detail: 'Turistik viza · ~$100 kishi boshiga' });
    expect(ids(tripDocs(umra, city('makka')))).toEqual(['portal', 'passport', 'visa', 'vaccine', 'rawdah', 'insurance', 'copies']);
    expect(ids(tripDocs(base, city('samarqand')))).toEqual(['copies']);
  });
});

describe('bronlar', () => {
  it('Umra: aviabilet, Madina mehmonxonasi, poyezd, Makka mehmonxonasi — havolalari bilan', () => {
    const b = tripBookings(umra, city('makka'), 'TAS');
    // Madinaga uchib boriladi, Jiddadan qaytiladi (open-jaw): ikkita bir tomonlama bilet
    expect(ids(b)).toEqual(['flight', 'hotel-0', 'train-0', 'hotel-1', 'flight-back']);
    expect(b[0].url).toBe(searchLink('TAS', 'MED', '2027-02-01', '', 2));
    expect(b[0].title).toBe('Aviabilet · bir tomonga');
    expect(b[4].url).toBe(searchLink('JED', 'TAS', '2027-02-08', '', 2));
    expect(b[4].detail).toContain('Makka → Toshkent');
    expect(b[1].url).toContain('ss=Al%20Haram%2C%20Medina');
    expect(b[2]).toMatchObject({ id: 'train-0', kind: 'train', title: 'Poyezd · Madina → Makka', url: 'https://sar.hhr.sa', usd: 120 });
    expect(b[2].detail).toContain('Haramayn · ~2 soat 20 daq · 2 kishi');
    expect(b[3].url).toContain('checkin=2027-02-04&checkout=2027-02-08');
  });

  it('tanlangan reys havolasi bo‘lsa — o‘sha; uchish shahrining o‘zi bo‘lsa — aviabilet yo‘q', () => {
    const b = tripBookings({ ...base, flightLink: 'https://www.aviasales.com/search/X', flightPrice: 300 }, city('istanbul'), 'TAS');
    expect(b[0]).toMatchObject({ url: 'https://www.aviasales.com/search/X', usd: 600 });
    expect(ids(tripBookings({ ...base, destination: 'Samarqand' }, city('samarqand'), 'SKD'))).toEqual(['hotel-0']);
  });
});

describe('Umumiy sahifa', () => {
  it('xulosa, bronlar va hujjatlar; belgilash saqlanadi; havola ochiladi', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const onChange = jest.fn();
    const onOpen = jest.fn();
    await render(
      <OverviewTab trip={base} city={city('istanbul')} days={tripDays(base.startDate, base.endDate)} onChange={onChange} onOpen={onOpen} />,
    );
    expect(screen.getByText('Toshkent → Istanbul')).toBeTruthy();
    expect(screen.getByText('Istanbul · Eski shahar · 4 kecha')).toBeTruthy();
    expect(screen.getByText('Reja: 0 / 5 kun tayyor')).toBeTruthy();
    expect(screen.getByText('0 / 2 bron qilindi')).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByLabelText('Bron qilindi: Aviabilet')));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ checked: ['book:flight'] }));
    await act(async () => fireEvent.press(screen.getByLabelText('Tayyor: Pasport')));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ checked: ['doc:passport'] }));

    await fireEvent.press(screen.getByLabelText('Mehmonxona · Istanbul'));
    expect(open).toHaveBeenCalledWith(expect.stringContaining('ss=Sultanahmet%2C%20Istanbul'));
    await fireEvent.press(screen.getByText('Narx tafsiloti'));
    expect(onOpen).toHaveBeenCalledWith('budget');
  });

  it('belgilanganini qayta bosish — belgini oladi', async () => {
    const onChange = jest.fn();
    const trip = { ...base, checked: ['book:flight', 'doc:passport'] };
    await render(<OverviewTab trip={trip} city={city('istanbul')} days={[]} onChange={onChange} onOpen={() => {}} />);
    expect(screen.getByText('1 / 2 bron qilindi')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByLabelText('Bron qilindi: Aviabilet')));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ checked: ['doc:passport'] }));
  });
});

describe('safar tahriri', () => {
  it('sanalar o‘zgarsa — bron belgilari olinadi, hujjatlar qoladi; o‘zgarmasa — hammasi qoladi', async () => {
    const onSave = jest.fn();
    const trip = { ...base, checked: ['book:flight', 'doc:passport'] };
    await render(<TripForm visible initial={trip} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ checked: ['book:flight', 'doc:passport'] }));

    await fireEvent.changeText(screen.getByPlaceholderText('Masalan: Istanbul'), 'Antalya');
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ destination: 'Antalya', checked: ['doc:passport'] }));
  });

  it('byudjetga moslab tuzilgan reja: uslub pasaygani va olib tashlangan joylar ko‘rsatiladi', async () => {
    const trip: Trip = { ...base, budget: 500, currency: 'USD', style: 1, budgetFit: { chosen: 3, removed: 2, fits: false } };
    await render(<OverviewTab trip={trip} city={city('istanbul')} days={[]} onChange={() => {}} onOpen={() => {}} />);
    const note = screen.getByTestId('budget-fit');
    expect(note.props.children).toContain('Hashamatli');
    expect(note.props.children).toContain('2 ta pullik joy');
  });
});
