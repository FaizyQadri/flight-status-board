import { createJSONStorage, type PersistOptions } from 'zustand/middleware';

import { persistStorage, reportHydration } from './persistStorage';

interface PersistConfig<State, Persisted> {
  key: string;
  select: (state: State) => Persisted;
  restore: (persisted: unknown) => Persisted;
}

export const createPersistOptions = <State extends Persisted, Persisted>({
  key,
  select,
  restore,
}: PersistConfig<State, Persisted>): PersistOptions<State, Persisted> => ({
  name: key,
  version: 1,
  storage: createJSONStorage<Persisted>(() => persistStorage),
  partialize: select,
  merge: (persisted, current) => ({ ...current, ...restore(persisted) }),
  onRehydrateStorage: reportHydration(key),
});
