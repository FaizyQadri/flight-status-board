import AsyncStorage from '@react-native-async-storage/async-storage';

import { createSeatSelectionStore } from '@/features/seat-map/store/seatSelectionStore';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

const store = async (value: unknown) =>
  AsyncStorage.setItem(STORAGE_KEYS.seatSelection, JSON.stringify({ state: value, version: 1 }));

describe('seat selection store', () => {
  beforeEach(() => AsyncStorage.clear());

  it('keeps one seat per flight', () => {
    const useStore = createSeatSelectionStore();
    useStore.getState().saveSeat('FZ101', '4B');
    useStore.getState().saveSeat('FZ101', '5A');
    useStore.getState().saveSeat('FZ111', '9C');
    expect(useStore.getState().seatIdByFlight).toEqual({ FZ101: '5A', FZ111: '9C' });

    useStore.getState().removeSeat('FZ101');
    expect(useStore.getState().seatIdByFlight).toEqual({ FZ111: '9C' });
  });

  it('restores saved seats after a restart', async () => {
    const before = createSeatSelectionStore();
    await before.persist.rehydrate();
    before.getState().saveSeat('FZ101', '4B');
    await new Promise(process.nextTick);

    const after = createSeatSelectionStore();
    await after.persist.rehydrate();
    expect(after.getState().seatIdByFlight).toEqual({ FZ101: '4B' });
  });

  it.each([
    [null, {}],
    [{ seatIdByFlight: 'broken' }, {}],
    [{ seatIdByFlight: { FZ101: '4B', FZ111: 7 } }, { FZ101: '4B' }],
  ])('recovers from stored value %j', async (value, expected) => {
    await store(value);
    const useStore = createSeatSelectionStore();
    await useStore.persist.rehydrate();
    expect(useStore.getState().seatIdByFlight).toEqual(expected);
  });
});
