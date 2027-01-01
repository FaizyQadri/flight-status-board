import { useHasWriteFailed } from '@/shared/storage/storageStatus';

import { Notice } from './Notice';

export function SaveFailedNotice({ storageKeys }: { storageKeys: readonly string[] }) {
  if (!useHasWriteFailed(storageKeys)) return null;
  return <Notice icon="error" message="Your latest change could not be saved on this device." />;
}
