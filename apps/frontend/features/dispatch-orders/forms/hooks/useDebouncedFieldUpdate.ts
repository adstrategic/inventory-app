import { useEffect, useRef, useCallback } from "react";
import { Control, useWatch } from "react-hook-form";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";

type FieldName = "DOUCantidad" | "DOUVrUnitario" | "DOUDescuento";

interface UseDebouncedFieldUpdateOptions<T = any> {
  control: Control<DispatchOrderFormData>;
  index: number;
  fieldName: FieldName;
  serverValue: T | undefined;
  itemExistsInDb: boolean;
  onUpdate: (fieldName: FieldName, value: T) => Promise<void>;
  onFlushUpdate?: (fieldName: FieldName, value: T) => Promise<void>;
  delayMs?: number;
}

/**
 * Hook that watches a form field and triggers an update callback after a debounce delay.
 * Skips update if value hasn't changed from server value or if item doesn't exist in DB.
 */
export function useDebouncedFieldUpdate<T = any>({
  control,
  index,
  fieldName,
  serverValue,
  itemExistsInDb,
  onUpdate,
  onFlushUpdate,
  delayMs = 600,
}: UseDebouncedFieldUpdateOptions<T>) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingValueRef = useRef<T | null>(null);
  const lastServerValueRef = useRef<T | undefined>(serverValue);
  const isFirstRenderRef = useRef(true);
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;
  const onFlushUpdateRef = useRef(onFlushUpdate ?? onUpdate);
  onFlushUpdateRef.current = onFlushUpdate ?? onUpdate;

  const currentValue = useWatch({
    control,
    name: `dispatchOrderU.${index}.${fieldName}` as const,
  });

  useEffect(() => {
    lastServerValueRef.current = serverValue;
    if (
      pendingValueRef.current !== null &&
      Number(pendingValueRef.current) === Number(serverValue)
    ) {
      pendingValueRef.current = null;
    }
  }, [serverValue]);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (!itemExistsInDb) {
      return;
    }

    const valueToUpdate = currentValue as T;

    if (Number(valueToUpdate) === Number(lastServerValueRef.current)) {
      pendingValueRef.current = null;
      return;
    }

    pendingValueRef.current = valueToUpdate;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      pendingValueRef.current = null;
      void onUpdateRef.current(fieldName, valueToUpdate).then(() => {
        lastServerValueRef.current = valueToUpdate;
      });
    }, delayMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [currentValue, itemExistsInDb, fieldName, delayMs]);

  const hasPendingUpdate = useCallback(() => {
    return (
      timeoutRef.current !== null ||
      (pendingValueRef.current !== null &&
        Number(pendingValueRef.current) !==
          Number(lastServerValueRef.current))
    );
  }, []);

  const flushPendingUpdate = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (pendingValueRef.current === null) {
      return;
    }

    if (
      Number(pendingValueRef.current) === Number(lastServerValueRef.current)
    ) {
      pendingValueRef.current = null;
      return;
    }

    const valueToUpdate = pendingValueRef.current;
    pendingValueRef.current = null;

    await onFlushUpdateRef.current(fieldName, valueToUpdate);
    lastServerValueRef.current = valueToUpdate;
  }, [fieldName]);

  const cancelPendingUpdate = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingValueRef.current = null;
  }, []);

  return { cancelPendingUpdate, flushPendingUpdate, hasPendingUpdate };
}
