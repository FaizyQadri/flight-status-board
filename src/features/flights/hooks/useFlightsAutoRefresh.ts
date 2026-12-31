import { useEffect } from 'react';
import { AppState } from 'react-native';

import { AUTO_REFRESH_INTERVAL_MS } from '@/shared/config/constants';
import { useAppActive } from '@/shared/hooks/useAppActive';

import { useFlightsStore } from '../store/flightsStore';

export const useFlightsAutoRefresh = (): void => {
  const initialize = useFlightsStore((state) => state.initialize);
  const refresh = useFlightsStore((state) => state.refresh);

  useEffect(() => {
    void initialize();
    const interval = setInterval(() => {
      if (AppState.currentState !== 'background') void refresh();
    }, AUTO_REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [initialize, refresh]);

  useAppActive(() => void refresh());
};
