import { useEffect, useRef, useCallback } from "react";
import { Control, useWatch } from "react-hook-form";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";

type FieldName =
  | "DOUCantidad"
  | "DOUPallets"
  | "DOUVrUnitario"
  | "DOUDescuento";

/** Marks "nothing pending": null cannot, since clearing pallets is a real update. */
const NONE = Symbol("none");

function isSameValue(fieldName: FieldName, a: unknown, b: unknown) {
  if (fieldName === "DOUPallets" && (a == null || b == null)) {
    return a == null && b == null;
  }
  return Number(a) === Number(b);
}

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
  const pendingValueRef = useRef<T | typeof NONE>(NONE);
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
      pendingValueRef.current !== NONE &&
      isSameValue(fieldName, pendingValueRef.current, serverValue)
    ) {
      pendingValueRef.current = NONE;
    }
  }, [serverValue, fieldName]);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (!itemExistsInDb) {
      return;
    }

    const valueToUpdate = currentValue as T;

    if (isSameValue(fieldName, valueToUpdate, lastServerValueRef.current)) {
      pendingValueRef.current = NONE;
      return;
    }

    pendingValueRef.current = valueToUpdate;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      pendingValueRef.current = NONE;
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
      (pendingValueRef.current !== NONE &&
        !isSameValue(
          fieldName,
          pendingValueRef.current,
          lastServerValueRef.current,
        ))
    );
  }, [fieldName]);

  const flushPendingUpdate = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const valueToUpdate = pendingValueRef.current;
    pendingValueRef.current = NONE;

    if (
      valueToUpdate === NONE ||
      (valueToUpdate === null && fieldName !== "DOUPallets") ||
      isSameValue(fieldName, valueToUpdate, lastServerValueRef.current)
    ) {
      return;
    }

    await onFlushUpdateRef.current(fieldName, valueToUpdate);
    lastServerValueRef.current = valueToUpdate;
  }, [fieldName]);

  const cancelPendingUpdate = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingValueRef.current = NONE;
  }, []);

  return { cancelPendingUpdate, flushPendingUpdate, hasPendingUpdate };
}
