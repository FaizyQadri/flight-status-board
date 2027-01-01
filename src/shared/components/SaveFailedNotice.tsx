import { useHasWriteFailed } from '@/shared/storage/storageStatus';

import { Notice } from './Notice';

export function SaveFailedNotice({ storageKey }: { storageKey: string }) {
  if (!useHasWriteFailed(storageKey)) return null;
  return <Notice icon="error" message="Your latest change could not be saved on this device." />;
}
