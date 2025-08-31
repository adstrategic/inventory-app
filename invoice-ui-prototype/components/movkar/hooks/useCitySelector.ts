import { useState, useEffect } from "react";
import { useBuscarCiudades } from "./useMovimientos";
import { Ciudad } from "@/lib/types/ciudad";

export interface CiudadOption {
  id: number;
  nombre: string;
  estado: string;
  pais: string;
  label: string;
}

export const useCitySelector = (initialCiudad?: any) => {
  const [ciudadQuery, setCiudadQuery] = useState("");
  const [selectedCiudad, setSelectedCiudad] = useState<CiudadOption | null>(
    null
  );
  const [openCiudades, setOpenCiudades] = useState(false);

  // Query para buscar ciudades
  const { data: ciudades = [], isLoading: loadingCiudades } =
    useBuscarCiudades(ciudadQuery);

  // Inicializar con ciudad si se proporciona
  useEffect(() => {
    if (initialCiudad) {
      setSelectedCiudad({
        id: initialCiudad.id,
        nombre: initialCiudad.nombre,
        estado: initialCiudad.estado.nombre,
        pais: initialCiudad.estado.pais.nombre,
        label: `${initialCiudad.nombre}, ${initialCiudad.estado.nombre}, ${initialCiudad.estado.pais.nombre}`,
      });
      setCiudadQuery(initialCiudad.nombre);
    }
  }, [initialCiudad]);

  // Función para seleccionar una ciudad
  const handleCiudadSelect = (ciudad: Ciudad) => {
    const ciudadOption: CiudadOption = {
      id: ciudad.id,
      nombre: ciudad.nombre,
      estado: ciudad.estado,
      pais: ciudad.pais,
      label: `${ciudad.nombre}, ${ciudad.estado}, ${ciudad.pais}`,
    };

    setSelectedCiudad(ciudadOption);
    setCiudadQuery(ciudad.nombre);
    setOpenCiudades(false);
  };

  // Función para manejar la búsqueda de ciudades
  const handleCiudadSearch = (query: string) => {
    setCiudadQuery(query);
    if (query.length >= 2) {
      setOpenCiudades(true);
    }
  };

  // Función para limpiar la selección
  const clearCiudadSelection = () => {
    setSelectedCiudad(null);
    setCiudadQuery("");
    setOpenCiudades(false);
  };

  // Función para abrir/cerrar el popover
  const toggleCiudadPopover = (open: boolean) => {
    setOpenCiudades(open);
    if (!open) {
      // Si no hay ciudad seleccionada, limpiar la query
      if (!selectedCiudad) {
        setCiudadQuery("");
      }
    }
  };

  return {
    ciudadQuery,
    selectedCiudad,
    openCiudades,
    ciudades,
    loadingCiudades,
    handleCiudadSelect,
    handleCiudadSearch,
    clearCiudadSelection,
    toggleCiudadPopover,
  };
};

