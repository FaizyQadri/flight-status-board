import { create } from 'zustand';

export type HydrationStatus = 'pending' | 'ready' | 'error';

interface StorageStatusState {
  hydration: Record<string, HydrationStatus>;
  writeFailed: Record<string, boolean>;
  setHydration: (key: string, status: HydrationStatus) => void;
  setWriteFailed: (key: string, failed: boolean) => void;
}

export const useStorageStatusStore = create<StorageStatusState>()((set) => ({
  hydration: {},
  writeFailed: {},
  setHydration: (key, status) =>
    set((state) => ({ hydration: { ...state.hydration, [key]: status } })),
  setWriteFailed: (key, failed) =>
    set((state) =>
      Boolean(state.writeFailed[key]) === failed
        ? state
        : { writeFailed: { ...state.writeFailed, [key]: failed } },
    ),
}));

export const useHydrationStatus = (key: string): HydrationStatus =>
  useStorageStatusStore((state) => state.hydration[key] ?? 'pending');

export const useHasWriteFailed = (keys: readonly string[]): boolean =>
  useStorageStatusStore((state) => keys.some((key) => state.writeFailed[key]));
