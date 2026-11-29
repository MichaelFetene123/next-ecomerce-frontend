import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Returns false on SSR/initial hydration and true on the client without triggering an effect re-render.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
