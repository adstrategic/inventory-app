import { useState, useCallback } from "react";
import { useMovementTypes } from "@/features/movement-types";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { TipoMovimiento } from "@/features/movement-types";

export const useTipoMovimientoSelector = (initialTipo: TipoMovimiento | null) => {
  const [query, setQuery] = useState(initialTipo?.TAbreviatura || "");
  const [open, setOpen] = useState(false);
  const [selectedTipo, setSelectedTipo] = useState<TipoMovimiento | null>(initialTipo);

  const debouncedQuery = useDebouncedValue(query, 300);

  const { data, isFetching: loading, isFetched } = useMovementTypes({
    search: debouncedQuery || undefined,
  });

  const tipos = data?.data || [];

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
  }, []);

  const togglePopover = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen);
      if (!isOpen) {
        setQuery(selectedTipo?.TAbreviatura || "");
      }
    },
    [selectedTipo],
  );

  const handleSelect = useCallback((tipo: TipoMovimiento) => {
    setSelectedTipo(tipo);
    setOpen(false);
    setQuery(tipo.TAbreviatura);
  }, []);

  const clearSelectedTipo = useCallback(() => {
    setSelectedTipo(null);
    setQuery("");
  }, []);

  return {
    query,
    open,
    tipos,
    loading,
    isFetched,
    selectedTipo,
    handleSearch,
    handleSelect,
    clearSelectedTipo,
    togglePopover,
  };
};
