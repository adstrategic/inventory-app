"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createFreeTextItem,
  defaultPriceConfig,
  type PriceConfig,
  type PreviewTab,
  type SelectedProduct,
} from "../types";

interface UseLeadGenerationOptions {
  initialItems?: SelectedProduct[];
  initialPrices?: Record<number, PriceConfig>;
  hydrated?: boolean;
}

export function useLeadGeneration(options: UseLeadGenerationOptions = {}) {
  const {
    initialItems = [],
    initialPrices = {},
    hydrated = false,
  } = options;

  const [items, setItems] = useState<SelectedProduct[]>(initialItems);
  const [productPrices, setProductPrices] =
    useState<Record<number, PriceConfig>>(initialPrices);
  const [recipientsOpen, setRecipientsOpen] = useState(true);
  const [fullRecipients, setFullRecipients] = useState(false);
  const [preview, setPreview] = useState<PreviewTab | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const didHydrate = useRef(false);
  // Negative client ids avoid clashing with hydrated server LGIId values.
  const nextClientId = useRef(-1);

  useEffect(() => {
    if (!hydrated || didHydrate.current) return;
    setItems(initialItems);
    setProductPrices(initialPrices);
    didHydrate.current = true;
  }, [hydrated, initialItems, initialPrices]);

  const addItem = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = nextClientId.current;
    nextClientId.current -= 1;
    const selected = createFreeTextItem(id, trimmed);
    setItems((current) => [...current, selected]);
    setProductPrices((prices) => ({
      ...prices,
      [selected.id]: defaultPriceConfig(""),
    }));
  }, []);

  const updateItemName = useCallback((id: number, name: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, name } : item,
      ),
    );
  }, []);

  const updateItemQuantity = useCallback((id: number, value: string) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, quantity: cleaned } : item,
      ),
    );
  }, []);

  const removeProduct = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
    setProductPrices((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  const moveItem = useCallback((id: number, direction: -1 | 1) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }
      const copy = [...current];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
  }, []);

  const dropItem = useCallback(
    (targetId: number) => {
      if (draggedId === null || draggedId === targetId) return;
      setItems((current) => {
        const next = [...current];
        const from = next.findIndex((item) => item.id === draggedId);
        const to = next.findIndex((item) => item.id === targetId);
        if (from < 0 || to < 0) return current;
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        return next;
      });
      setDraggedId(null);
    },
    [draggedId],
  );

  const updateProductPrice = useCallback(
    (id: number, key: keyof PriceConfig, value: string) => {
      const cleanValue = key === "mode" ? value : value.replace(/[^0-9.]/g, "");
      setProductPrices((current) => ({
        ...current,
        [id]: {
          ...(current[id] ?? defaultPriceConfig("")),
          [key]: cleanValue,
        },
      }));
    },
    [],
  );

  return {
    items,
    productPrices,
    recipientsOpen,
    setRecipientsOpen,
    fullRecipients,
    setFullRecipients,
    preview,
    setPreview,
    draggedId,
    setDraggedId,
    newEmail,
    setNewEmail,
    newLabel,
    setNewLabel,
    addItem,
    updateItemName,
    updateItemQuantity,
    removeProduct,
    moveItem,
    dropItem,
    updateProductPrice,
  };
}
