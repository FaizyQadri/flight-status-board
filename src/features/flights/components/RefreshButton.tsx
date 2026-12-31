import { HeaderButton } from '@/shared/components/HeaderButton';

import { useFlightsStore } from '../store/flightsStore';

export function RefreshButton() {
  const isRefreshing = useFlightsStore((state) => state.isRefreshing);
  const refresh = useFlightsStore((state) => state.refresh);
  return (
    <HeaderButton
      icon="refresh"
      label="Refresh flights"
      isBusy={isRefreshing}
      onPress={() => void refresh()}
    />
  );
}
