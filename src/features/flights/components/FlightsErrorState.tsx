import { StateView } from '@/shared/components/StateView';

import { useFlightsStore } from '../store/flightsStore';

export function FlightsErrorState() {
  const error = useFlightsStore((state) => state.error);
  const refresh = useFlightsStore((state) => state.refresh);
  return (
    <StateView
      icon="error"
      title="Couldn't load flights"
      message={error ?? 'Please try again.'}
      actionLabel="Try again"
      onAction={() => void refresh()}
    />
  );
}
