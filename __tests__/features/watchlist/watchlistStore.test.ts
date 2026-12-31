import AsyncStorage from '@react-native-async-storage/async-storage';

import { createWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { useStorageStatusStore } from '@/shared/storage/storageStatus';

const flushStorage = () => new Promise((resolve) => setTimeout(resolve, 0));

const launchApp = async () => {
  const store = createWatchlistStore();
  await flushStorage();
  return store;
};

const readStoredIds = async (): Promise<unknown> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.watchlist);
  return stored === null ? null : JSON.parse(stored).state.watchedIds;
};

describe('watchlistStore', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useStorageStatusStore.setState({ hydration: {}, writeFailed: {} });
  });

  it('starts empty', async () => {
    const store = await launchApp();
    expect(store.getState().watchedIds).toEqual([]);
  });

  it('toggles the watched state of a flight', async () => {
    const store = await launchApp();

    store.getState().toggle('FZ101');
    store.getState().toggle('FZ205');
    expect(store.getState().watchedIds).toEqual(['FZ101', 'FZ205']);

    store.getState().toggle('FZ101');
    expect(store.getState().watchedIds).toEqual(['FZ205']);
  });

  it('persists every change to AsyncStorage', async () => {
    const store = await launchApp();

    store.getState().toggle('FZ101');
    await flushStorage();
    expect(await readStoredIds()).toEqual(['FZ101']);

    store.getState().toggle('FZ101');
    await flushStorage();
    expect(await readStoredIds()).toEqual([]);
  });

  it('rehydrates the watch list after the app reloads', async () => {
    const firstSession = await launchApp();
    firstSession.getState().toggle('FZ101');
    firstSession.getState().toggle('FZ205');
    await flushStorage();

    const secondSession = await launchApp();

    expect(secondSession).not.toBe(firstSession);
    expect(secondSession.getState().watchedIds).toEqual(['FZ101', 'FZ205']);
    expect(useStorageStatusStore.getState().hydration[STORAGE_KEYS.watchlist]).toBe('ready');
  });

  it.each([
    ['malformed JSON', '{not json'],
    ['an unexpected shape', JSON.stringify({ state: { watchedIds: 'FZ101' }, version: 1 })],
  ])('falls back to an empty list when storage holds %s', async (_label, stored) => {
    await AsyncStorage.setItem(STORAGE_KEYS.watchlist, stored);

    const store = await launchApp();

    expect(store.getState().watchedIds).toEqual([]);
    expect(useStorageStatusStore.getState().hydration[STORAGE_KEYS.watchlist]).toBe('ready');
  });

  it('reports a read failure without overwriting the saved list', async () => {
    const saved = JSON.stringify({ state: { watchedIds: ['FZ101'] }, version: 1 });
    await AsyncStorage.setItem(STORAGE_KEYS.watchlist, saved);
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('disk error'));

    const store = await launchApp();
    expect(useStorageStatusStore.getState().hydration[STORAGE_KEYS.watchlist]).toBe('error');

    store.getState().toggle('FZ999');
    await flushStorage();
    expect(await readStoredIds()).toEqual(['FZ101']);

    await store.persist.rehydrate();
    expect(store.getState().watchedIds).toEqual(['FZ101']);
    expect(useStorageStatusStore.getState().hydration[STORAGE_KEYS.watchlist]).toBe('ready');
  });

  it('reports a write failure and clears it after the next successful write', async () => {
    const store = await launchApp();
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

    store.getState().toggle('FZ101');
    await flushStorage();
    expect(useStorageStatusStore.getState().writeFailed[STORAGE_KEYS.watchlist]).toBe(true);

    store.getState().toggle('FZ205');
    await flushStorage();
    expect(useStorageStatusStore.getState().writeFailed[STORAGE_KEYS.watchlist]).toBe(false);
    expect(await readStoredIds()).toEqual(['FZ101', 'FZ205']);
  });
});
