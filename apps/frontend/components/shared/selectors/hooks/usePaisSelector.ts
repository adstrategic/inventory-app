import { useCallback, useEffect, useMemo, useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePaises } from "@/hooks/useGeography";
import type { Pais } from "@/lib/api/geography";

type PaisSelectorOption = Pick<Pais, "id" | "nombre">;

export const usePaisSelector = (
  value: number | undefined,
  initialPais?: PaisSelectorOption | null,
) => {
  const [paisQuery, setPaisQuery] = useState("");
  const [openPaises, setOpenPaises] = useState(false);

  // Hybrid fetch: initial list when query is empty, server search when typing (same as useClientSelector).
  const debouncedQuery = useDebouncedValue(paisQuery, 300);

  const {
    data: paisesData,
    isFetching: loadingPaises,
    isFetched,
  } = usePaises({
    search: debouncedQuery || undefined,
  });

  const paises = useMemo(() => paisesData?.data ?? [], [paisesData?.data]);

  const selectedPais = useMemo(() => {
    if (!value || value <= 0) return null;
    if (initialPais?.id === value) return initialPais;
    return paises.find((pais) => pais.id === value) ?? null;
  }, [value, initialPais, paises]);

  useEffect(() => {
    setPaisQuery(selectedPais?.nombre ?? "");
  }, [selectedPais?.id, selectedPais?.nombre]);

  const handlePaisSearch = useCallback((query: string) => {
    setPaisQuery(query);
  }, []);

  const togglePaisPopover = useCallback(
    (open: boolean) => {
      setOpenPaises(open);
      if (!open) {
        setPaisQuery(selectedPais?.nombre || "");
      }
    },
    [selectedPais],
  );

  const closePopover = useCallback(() => {
    setOpenPaises(false);
  }, []);

  return {
    paisQuery,
    openPaises,
    paises,
    loadingPaises,
    isFetched,
    selectedPais,
    handlePaisSearch,
    togglePaisPopover,
    closePopover,
  };
};
