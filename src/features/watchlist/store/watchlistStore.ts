import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createPersistOptions } from '@/shared/storage/createPersistOptions';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';

export interface WatchlistState {
  watchedIds: string[];
  toggle: (flightId: string) => void;
}

type PersistedWatchlist = Pick<WatchlistState, 'watchedIds'>;

const readWatchedIds = (persisted: unknown): string[] => {
  const watchedIds = (persisted as Partial<PersistedWatchlist> | null | undefined)?.watchedIds;
  if (!Array.isArray(watchedIds)) return [];
  return [...new Set(watchedIds.filter((id) => typeof id === 'string'))];
};

export const createWatchlistStore = () =>
  create<WatchlistState>()(
    persist<WatchlistState, [], [], PersistedWatchlist>(
      (set) => ({
        watchedIds: [],
        toggle: (flightId) =>
          set((state) => ({
            watchedIds: state.watchedIds.includes(flightId)
              ? state.watchedIds.filter((id) => id !== flightId)
              : [...state.watchedIds, flightId],
          })),
      }),
      createPersistOptions({
        key: STORAGE_KEYS.watchlist,
        select: ({ watchedIds }) => ({ watchedIds }),
        restore: (persisted) => ({ watchedIds: readWatchedIds(persisted) }),
      }),
    ),
  );

export const useWatchlistStore = createWatchlistStore();

export const useIsWatched = (flightId: string): boolean =>
  useWatchlistStore((state) => state.watchedIds.includes(flightId));
