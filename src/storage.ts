import AsyncStorage from '@react-native-async-storage/async-storage';
import { Trip } from './types';
import { sanitizeTrips } from './tripSchema';

const KEY = 'zento.trips.v1';

export async function loadTrips(): Promise<Trip[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    // Eski yoki buzuq yozuvlar ham xavfsiz o'qiladi
    return raw ? sanitizeTrips(JSON.parse(raw)) : [];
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
