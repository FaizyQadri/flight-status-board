import { Notice } from '@/shared/components/Notice';
import { useNow } from '@/shared/hooks/useNow';
import { formatAirportTime, formatUpdatedAgo, SECOND_MS } from '@/shared/utils/time';

import { selectIsStale, useFlightsStore } from '../store/flightsStore';

export function StaleNotice() {
  const now = useNow(5 * SECOND_MS);
  const isStale = useFlightsStore((state) => selectIsStale(state, now));
  const lastUpdated = useFlightsStore((state) => state.lastUpdated);

  if (!isStale || lastUpdated === null) return null;
  return (
    <Notice
      icon="offline"
      message={`Showing last known status from ${formatAirportTime(lastUpdated)} (${formatUpdatedAgo(lastUpdated, now)}). It may be out of date.`}
    />
  );
}
