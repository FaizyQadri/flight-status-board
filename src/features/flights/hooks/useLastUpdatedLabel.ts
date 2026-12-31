import { useNow } from '@/shared/hooks/useNow';
import { formatUpdatedAgo, SECOND_MS } from '@/shared/utils/time';

import { useFlightsStore } from '../store/flightsStore';

export const useLastUpdatedLabel = (): string => {
  const now = useNow(5 * SECOND_MS);
  const lastUpdated = useFlightsStore((state) => state.lastUpdated);
  return lastUpdated === null ? 'Not updated yet' : `Updated ${formatUpdatedAgo(lastUpdated, now)}`;
};
