// hooks/useGeography.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  geographyApi,
  useGeographyQueries,
  type CrearPaisData,
  type ActualizarPaisData,
  type CrearEstadoData,
  type ActualizarEstadoData,
  type CrearCiudadData,
  type ActualizarCiudadData,
  CiudadesResponse,
  PaisesResponse,
} from "@/lib/api/geography";

// --- Hooks para Países ---

// Hook para obtener lista de países
export function usePaises(params?: {
  page?: number;
  limit?: number;
  search?: string;
  initialData?: PaisesResponse;
}) {
  const queries = useGeographyQueries();
  const { initialData, ...queryParams } = params || {};
  return useQuery({
    queryKey: queries.keys.paises.list(queryParams),
    queryFn: () => geographyApi.obtenerPaises(queryParams),
    initialData,
  });
}

// Hook para obtener un país específico
export function usePais(id: number) {
  const queries = useGeographyQueries();

  return useQuery({
    queryKey: queries.keys.paises.detail(id),
    queryFn: () => geographyApi.obtenerPais(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear país
export function useCrearPais() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (data: CrearPaisData) => geographyApi.crearPais(data),
    onSuccess: () => {
      // Invalidar todas las listas de países
      queryClient.invalidateQueries({ queryKey: queries.keys.paises.lists() });
    },
  });
}

// Hook para actualizar país
export function useActualizarPais() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarPaisData }) =>
      geographyApi.actualizarPais(id, data),
    onSuccess: (_, { id }) => {
      // Invalidar el país específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.paises.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.paises.lists() });
    },
  });
}

// Hook para eliminar país
export function useEliminarPais() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (id: number) => geographyApi.eliminarPais(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.paises.lists() });
    },
  });
}

// --- Hooks para Estados ---

// Hook para obtener lista de estados
export function useEstados(params?: {
  page?: number;
  limit?: number;
  search?: string;
  paisId?: number;
}) {
  const queries = useGeographyQueries();

  return useQuery({
    queryKey: queries.keys.estados.list(params || {}),
    queryFn: () => geographyApi.obtenerEstados(params),
  });
}

// Hook para obtener un estado específico
export function useEstado(id: number) {
  const queries = useGeographyQueries();

  return useQuery({
    queryKey: queries.keys.estados.detail(id),
    queryFn: () => geographyApi.obtenerEstado(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear estado
export function useCrearEstado() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (data: CrearEstadoData) => geographyApi.crearEstado(data),
    onSuccess: () => {
      // Invalidar todas las listas de estados
      queryClient.invalidateQueries({ queryKey: queries.keys.estados.lists() });
    },
  });
}

// Hook para actualizar estado
export function useActualizarEstado() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarEstadoData }) =>
      geographyApi.actualizarEstado(id, data),
    onSuccess: (_, { id }) => {
      // Invalidar el estado específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.estados.detail(id),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.estados.lists() });
    },
  });
}

// Hook para eliminar estado
export function useEliminarEstado() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (id: number) => geographyApi.eliminarEstado(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.estados.lists() });
    },
  });
}

// --- Hooks para Ciudades ---

// Hook para obtener lista de ciudades
export function useCiudades(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
  initialData?: CiudadesResponse;
}) {
  const queries = useGeographyQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.ciudades.list(queryParams),
    queryFn: () => geographyApi.obtenerCiudades(queryParams),
    enabled,
    initialData,
  });
}

// Hook para obtener una ciudad específica
export function useCiudad(id: number) {
  const queries = useGeographyQueries();

  return useQuery({
    queryKey: queries.keys.ciudades.detail(id),
    queryFn: () => geographyApi.obtenerCiudad(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear ciudad
export function useCrearCiudad() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (data: CrearCiudadData) => geographyApi.crearCiudad(data),
    onSuccess: () => {
      // Invalidar todas las listas de ciudades
      queryClient.invalidateQueries({
        queryKey: queries.keys.ciudades.lists(),
      });
    },
  });
}

// Hook para actualizar ciudad
export function useActualizarCiudad() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarCiudadData }) =>
      geographyApi.actualizarCiudad(id, data),
    onSuccess: (_, { id }) => {
      // Invalidar la ciudad específica y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.ciudades.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: queries.keys.ciudades.lists(),
      });
    },
  });
}

// Hook para eliminar ciudad
export function useEliminarCiudad() {
  const queryClient = useQueryClient();
  const queries = useGeographyQueries();

  return useMutation({
    mutationFn: (id: number) => geographyApi.eliminarCiudad(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.ciudades.lists(),
      });
    },
  });
}

// Hook para buscar ciudades (autocompletado)
export function useBuscarCiudades(query: string) {
  const queries = useGeographyQueries();

  return useQuery({
    queryKey: queries.keys.ciudades.search(query),
    queryFn: () => geographyApi.buscarCiudades(query),
    enabled: query.length >= 2,
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}
