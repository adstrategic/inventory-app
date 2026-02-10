import { useState, useCallback, useMemo } from "react";
import { useLotesDisponibles } from "@/features/movements";

interface UseLotSelectorParams {
  productoId?: number;
  almacenId?: number;
  excludedLots?: Array<{ lote: number; nroDocumento: string }>;
  currentLote?: { lote: number; nroDocumento: string } | undefined;
}

export const useLotSelector = ({
  productoId,
  almacenId,
  excludedLots = [],
  currentLote,
}: UseLotSelectorParams) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch available lots for the product
  const { data: lotesDisponibles = [], isLoading: loadingLotes } =
    useLotesDisponibles({
      productoId,
      almacenId,
      enabled: !!productoId && !!almacenId,
    });

  // Filter lots to exclude already selected ones (but keep current if editing)
  const lotesDisponiblesFiltrados = useMemo(() => {
    return lotesDisponibles.filter((lote) => {
      const isExcluded = excludedLots.some(
        (excluded) =>
          excluded.lote === lote.KLLote &&
          excluded.nroDocumento === lote.KLNroDocumento,
      );
      const isCurrent =
        currentLote &&
        currentLote.lote === lote.KLLote &&
        currentLote.nroDocumento === lote.KLNroDocumento;
      return !isExcluded || isCurrent;
    });
  }, [lotesDisponibles, excludedLots, currentLote]);

  // Check if all lots are selected
  const allLotsSelected = useMemo(() => {
    if (!productoId || lotesDisponibles.length === 0) return false;
    return (
      lotesDisponibles.length > 0 &&
      lotesDisponibles.every((lote) => {
        const isExcluded = excludedLots.some(
          (excluded) =>
            excluded.lote === lote.KLLote &&
            excluded.nroDocumento === lote.KLNroDocumento,
        );
        const isCurrent =
          currentLote &&
          currentLote.lote === lote.KLLote &&
          currentLote.nroDocumento === lote.KLNroDocumento;
        return isExcluded && !isCurrent;
      })
    );
  }, [lotesDisponibles, excludedLots, currentLote, productoId]);

  // Filter by search query (search by lot number or document number)
  const lotesFiltrados = useMemo(() => {
    if (!searchQuery) return lotesDisponiblesFiltrados;
    const queryLower = searchQuery.toLowerCase();
    return lotesDisponiblesFiltrados.filter(
      (lote) =>
        lote.KLLote.toString().includes(searchQuery) ||
        lote.KLNroDocumento.toLowerCase().includes(queryLower),
    );
  }, [lotesDisponiblesFiltrados, searchQuery]);

  // Find selected lot details
  const getSelectedLoteDetails = useCallback(
    (loteObj: { lote: number; nroDocumento: string } | undefined) => {
      if (!loteObj) return null;
      return (
        lotesDisponibles.find(
          (l) =>
            l.KLLote === loteObj.lote &&
            l.KLNroDocumento === loteObj.nroDocumento,
        ) || null
      );
    },
    [lotesDisponibles],
  );

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Toggle popover
  const togglePopover = useCallback((isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setSearchQuery("");
    }
  }, []);

  return {
    open,
    searchQuery,
    lotesDisponibles,
    lotesDisponiblesFiltrados,
    lotesFiltrados,
    loadingLotes,
    allLotsSelected,
    getSelectedLoteDetails,
    handleSearch,
    togglePopover,
  };
};
