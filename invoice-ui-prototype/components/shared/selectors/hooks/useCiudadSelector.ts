import { useState, useCallback, useEffect, useMemo } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { CiudadesResponse, type Ciudad } from "@/lib/api/geography";
import { useCiudades, useCiudad } from "@/hooks/useGeography";

export const useCiudadSelector = (initialCiudad: Ciudad | null) => {
  // Inicializar con ciudad si se proporciona, sino ""
  const [ciudadQuery, setCiudadQuery] = useState(initialCiudad?.nombre || "");
  const [openCiudades, setOpenCiudades] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  // Estado para guardar la ciudad seleccionada completa
  const [selectedCiudad, setSelectedCiudad] = useState<Ciudad | null>(
    initialCiudad || null
  );

  // Debounce de la búsqueda para evitar llamadas por cada tecla
  const debouncedQuery = useDebouncedValue(ciudadQuery, 300);

  // Solo buscar si el usuario ha interactuado y el debounce ha terminado
  // Además, la búsqueda requiere al menos 2 caracteres
  const shouldFetch = hasUserInteracted && debouncedQuery === ciudadQuery;

  // Preparar initialData si hay ciudad inicial y el usuario no ha interactuado
  const initialData: CiudadesResponse | undefined =
    initialCiudad && !hasUserInteracted
      ? {
          data: [initialCiudad],
          pagination: {
            page: 1,
            limit: 10,
            totalItems: 1,
            totalPages: 1,
          },
        }
      : undefined;

  // Query para buscar ciudades - solo cuando hay interacción del usuario
  const {
    data: ciudadesData,
    isFetching: loadingCiudades,
    isFetched,
  } = useCiudades({
    search: shouldFetch ? debouncedQuery : undefined,
    enabled: true,
    initialData, // Solo en modo edit, antes de primera interacción
  });

  // Sync when parent targets a different city id (e.g. warehouse default), not when
  // the same city is passed as a new object reference (e.g. query refetch).
  const initialCiudadId = initialCiudad?.id;
  useEffect(() => {
    if (!initialCiudad) return;
    setSelectedCiudad(initialCiudad);
    setCiudadQuery(initialCiudad.nombre);
    setHasUserInteracted(true);
    // initialCiudad intentionally omitted: only id should trigger re-sync
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync on id change only
  }, [initialCiudadId]);

  // Combinar resultados de búsqueda con ciudad inicial (si existe y no está en resultados)
  const ciudades = ciudadesData?.data || [];

  // Función para manejar la búsqueda de ciudades
  const handleCiudadSearch = useCallback((query: string) => {
    setCiudadQuery(query);
    setHasUserInteracted((prev) => {
      if (!prev) return true;
      return prev;
    });
  }, []);

  // Función para abrir/cerrar el popover
  const toggleCiudadPopover = useCallback(
    (open: boolean) => {
      setOpenCiudades(open);
      // Si se cierra, resetear el query a la ciudad seleccionada
      if (!open) {
        setCiudadQuery(selectedCiudad?.nombre || "");
      }
    },
    [selectedCiudad]
  );

  // Función para manejar la selección de una ciudad
  const handleCiudadSelect = useCallback((ciudad: Ciudad) => {
    setSelectedCiudad(ciudad);
    setOpenCiudades(false);
    // Resetear el query a la ciudad seleccionada
    setCiudadQuery(ciudad.nombre);
  }, []);

  return {
    ciudadQuery,
    openCiudades,
    ciudades,
    loadingCiudades,
    isFetched, // Indica si la búsqueda ya se completó al menos una vez
    hasUserInteracted,
    selectedCiudad,
    handleCiudadSearch,
    handleCiudadSelect,
    toggleCiudadPopover,
  };
};
