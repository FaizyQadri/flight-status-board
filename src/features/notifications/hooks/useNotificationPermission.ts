import { useCallback, useEffect, useState } from 'react';

import { useAppActive } from '@/shared/hooks/useAppActive';

import { notificationService } from '../services/notificationService';
import type { PermissionState } from '../types';

export type PermissionViewState = PermissionState | 'loading' | 'error';

const settle = (permission: Promise<PermissionState>): Promise<PermissionViewState> =>
  permission.catch(() => 'error' as const);

export const useNotificationPermission = () => {
  const [permission, setPermission] = useState<PermissionViewState>('loading');

  const check = useCallback(async () => {
    setPermission(await settle(notificationService.getPermission()));
  }, []);

  const request = useCallback(async () => {
    const result = await settle(notificationService.requestPermission());
    setPermission(result);
    return result;
  }, []);

  useEffect(() => {
    let isMounted = true;
    void settle(notificationService.getPermission()).then((result) => {
      if (isMounted) setPermission(result);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useAppActive(() => void check());

  return { permission, check, request };
};
