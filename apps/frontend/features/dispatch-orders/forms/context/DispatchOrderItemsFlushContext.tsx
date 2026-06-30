"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DispatchOrderItemUpdateError } from "../errors/DispatchOrderItemUpdateError";

type RowFlushFn = () => Promise<void>;
type RowHasPendingFn = () => boolean;

interface RowRegistration {
  flush: RowFlushFn;
  hasPending: RowHasPendingFn;
}

interface DispatchOrderItemsFlushContextValue {
  registerRowFlush: (
    rowKey: string,
    registration: RowRegistration,
  ) => void;
  unregisterRowFlush: (rowKey: string) => void;
  flushAllPendingItemUpdates: () => Promise<void>;
  hasPendingItemUpdates: () => boolean;
  isFlushingItems: boolean;
}

const DispatchOrderItemsFlushContext =
  createContext<DispatchOrderItemsFlushContextValue | null>(null);

export function DispatchOrderItemsFlushProvider({
  children,
}: {
  children: ReactNode;
}) {
  const registryRef = useRef<Map<string, RowRegistration>>(new Map());
  const [isFlushingItems, setIsFlushingItems] = useState(false);

  const registerRowFlush = useCallback(
    (rowKey: string, registration: RowRegistration) => {
      registryRef.current.set(rowKey, registration);
    },
    [],
  );

  const unregisterRowFlush = useCallback((rowKey: string) => {
    registryRef.current.delete(rowKey);
  }, []);

  const hasPendingItemUpdates = useCallback(() => {
    for (const registration of registryRef.current.values()) {
      if (registration.hasPending()) {
        return true;
      }
    }
    return false;
  }, []);

  const flushAllPendingItemUpdates = useCallback(async () => {
    const registrations = Array.from(registryRef.current.values());
    if (registrations.length === 0) {
      return;
    }

    setIsFlushingItems(true);
    try {
      const results = await Promise.allSettled(
        registrations.map((registration) => registration.flush()),
      );

      const failures = results.filter(
        (result): result is PromiseRejectedResult =>
          result.status === "rejected",
      );

      if (failures.length > 0) {
        const firstItemError = failures.find(
          (failure) => failure.reason instanceof DispatchOrderItemUpdateError,
        );

        throw firstItemError?.reason ?? failures[0].reason;
      }
    } finally {
      setIsFlushingItems(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      registerRowFlush,
      unregisterRowFlush,
      flushAllPendingItemUpdates,
      hasPendingItemUpdates,
      isFlushingItems,
    }),
    [
      registerRowFlush,
      unregisterRowFlush,
      flushAllPendingItemUpdates,
      hasPendingItemUpdates,
      isFlushingItems,
    ],
  );

  return (
    <DispatchOrderItemsFlushContext.Provider value={value}>
      {children}
    </DispatchOrderItemsFlushContext.Provider>
  );
}

export function useDispatchOrderItemsFlush() {
  const context = useContext(DispatchOrderItemsFlushContext);
  if (!context) {
    throw new Error(
      "useDispatchOrderItemsFlush must be used within DispatchOrderItemsFlushProvider",
    );
  }
  return context;
}
