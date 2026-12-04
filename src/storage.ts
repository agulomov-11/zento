import AsyncStorage from '@react-native-async-storage/async-storage';
import { Trip } from './types';

const KEY = 'sayohat.trips.v1';

export async function loadTrips(): Promise<Trip[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Trip[]) : [];
  } catch {
    return [];
  }
}

export async function saveTrips(trips: Trip[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(trips));
  } catch {
    // saqlashda xatolik — keyingi o'zgarishda qayta urinib ko'riladi
  }
}
