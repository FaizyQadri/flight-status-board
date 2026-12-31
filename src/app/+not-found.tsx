import { router } from 'expo-router';

import { StateView } from '@/shared/components/StateView';

export default function NotFoundScreen() {
  return (
    <StateView
      icon="error"
      title="Page not found"
      message="This link does not match any screen in the app."
      actionLabel="Go to the board"
      onAction={() => router.replace('/')}
    />
  );
}
