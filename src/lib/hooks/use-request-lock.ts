import { useCallback, useRef } from "react";

export function useRequestLock() {
  const isLocked = useRef(false);

  const acquire = useCallback((onDuplicate?: () => void) => {
    if (isLocked.current) {
      onDuplicate?.();
      return false;
    }

    isLocked.current = true;
    return true;
  }, []);

  const release = useCallback(() => {
    isLocked.current = false;
  }, []);

  return { acquire, release };
}
