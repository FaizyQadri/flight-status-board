import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

import type { Flight } from '../types';
import { parseFlights } from '../utils/parseFlights';

export interface FlightsSnapshot {
  flights: Flight[];
  lastUpdated: number;
}

export const readFlightsCache = async (): Promise<FlightsSnapshot | null> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.flightsCache);
    if (stored === null) return null;

    const snapshot = JSON.parse(stored) as Partial<Record<keyof FlightsSnapshot, unknown>> | null;
    const flights = parseFlights(snapshot?.flights);
    if (!flights || typeof snapshot?.lastUpdated !== 'number') return null;
    return { flights, lastUpdated: snapshot.lastUpdated };
  } catch {
    return null;
  }
};

export const writeFlightsCache = async (snapshot: FlightsSnapshot): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.flightsCache, JSON.stringify(snapshot));
  } catch {
    return;
  }
};
