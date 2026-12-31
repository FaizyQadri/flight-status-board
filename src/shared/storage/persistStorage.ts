import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

import { useStorageStatusStore } from './storageStatus';

const isValidJson = (value: string): boolean => {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

export const persistStorage: StateStorage<Promise<void>> = {
  getItem: async (key) => {
    const value = await AsyncStorage.getItem(key);
    return value !== null && isValidJson(value) ? value : null;
  },
  setItem: async (key, value) => {
    const { hydration, setWriteFailed } = useStorageStatusStore.getState();
    if (hydration[key] === 'error') {
      setWriteFailed(key, true);
      return;
    }
    try {
      await AsyncStorage.setItem(key, value);
      setWriteFailed(key, false);
    } catch {
      setWriteFailed(key, true);
    }
  },
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export const reportHydration =
  (key: string) =>
  () =>
  (_state: unknown, error?: unknown): void => {
    useStorageStatusStore.getState().setHydration(key, error ? 'error' : 'ready');
  };
