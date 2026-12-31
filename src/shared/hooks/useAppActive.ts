import { useEffect, useEffectEvent } from 'react';
import { AppState } from 'react-native';

export const useAppActive = (onActive: () => void): void => {
  const handleActive = useEffectEvent(onActive);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') handleActive();
    });
    return () => subscription.remove();
  }, []);
};
