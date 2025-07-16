// hooks/useClientes.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  clientesApi,
  useClientesQueries,
  type CrearClienteData,
  type ActualizarClienteData,
} from "@/lib/api/clientes";

// Hook para obtener lista de clientes
export function useClientes(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => clientesApi.obtenerClientes(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para obtener un cliente específico
export function useCliente(id: string) {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: queries.keys.detail(id),
    queryFn: () => clientesApi.obtenerCliente(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear cliente
export function useCrearCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: (data: CrearClienteData) => clientesApi.crearCliente(data),
    onSuccess: () => {
      // Invalidar todas las listas de clientes
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar cliente
export function useActualizarCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ActualizarClienteData }) =>
      clientesApi.actualizarCliente(id, data),
    onSuccess: (_, { id }) => {
      // Invalidar el cliente específico y las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar cliente
export function useEliminarCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: (id: string) => clientesApi.eliminarCliente(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para buscar ciudades
export function useBuscarCiudades(query: string) {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: queries.keys.ciudades(query),
    queryFn: () => clientesApi.buscarCiudades(query),
    enabled: query.length >= 2,
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para buscar vendedores
export function useBuscarVendedores(query?: string) {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: queries.keys.vendedores(query),
    queryFn: () => clientesApi.buscarVendedores(query),
    staleTime: 15 * 60 * 1000, // 15 minutos
  });
}

// Hook combinado para obtener datos necesarios en formularios
export function useDatosFormularioCliente() {
  const ciudadesQuery = useBuscarCiudades("");
  const vendedoresQuery = useBuscarVendedores();

  return {
    ciudades: ciudadesQuery.data || [],
    vendedores: vendedoresQuery.data || [],
    isLoadingCiudades: ciudadesQuery.isLoading,
    isLoadingVendedores: vendedoresQuery.isLoading,
    errorCiudades: ciudadesQuery.error,
    errorVendedores: vendedoresQuery.error,
  };
}

// Hook para estadísticas de clientes (para dashboards)
export function useEstadisticasClientes() {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: [...queries.keys.all, "estadisticas"],
    queryFn: async () => {
      // Obtener datos básicos
      const response = await clientesApi.obtenerClientes({ limit: 1000 });
      const clientes = response.clientes;

      // Calcular estadísticas
      const totalClientes = clientes.length;
      const clientesConCupo = clientes.filter(
        (c) => c.cupoAutorizado > 0
      ).length;
      const cupoTotalAutorizado = clientes.reduce(
        (sum, c) => sum + c.cupoAutorizado,
        0
      );
      const cupoTotalUtilizado = clientes.reduce((sum, c) => sum + c.abonos, 0);
      const cupoDisponible = cupoTotalAutorizado - cupoTotalUtilizado;

      // Agrupar por vendedor
      const clientesPorVendedor = clientes.reduce((acc, cliente) => {
        if (cliente.vendedor) {
          const vendedorKey = cliente.vendedor.nombreCompleto;
          acc[vendedorKey] = (acc[vendedorKey] || 0) + 1;
        } else {
          acc["Sin vendedor"] = (acc["Sin vendedor"] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      // Agrupar por ciudad
      const clientesPorCiudad = clientes.reduce((acc, cliente) => {
        const ciudadKey = `${cliente.ciudad.nombre}, ${cliente.ciudad.pais}`;
        acc[ciudadKey] = (acc[ciudadKey] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Clientes con cupo agotado (más del 90% utilizado)
      const clientesConCupoAgotado = clientes.filter((c) => {
        if (c.cupoAutorizado === 0) return false;
        const porcentajeUtilizado = (c.abonos / c.cupoAutorizado) * 100;
        return porcentajeUtilizado > 90;
      });

      return {
        totalClientes,
        clientesConCupo,
        cupoTotalAutorizado,
        cupoTotalUtilizado,
        cupoDisponible,
        porcentajeCupoUtilizado:
          cupoTotalAutorizado > 0
            ? (cupoTotalUtilizado / cupoTotalAutorizado) * 100
            : 0,
        clientesPorVendedor,
        clientesPorCiudad,
        clientesConCupoAgotado: clientesConCupoAgotado.length,
        topVendedores: Object.entries(clientesPorVendedor)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5),
        topCiudades: Object.entries(clientesPorCiudad)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5),
      };
    },
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para validación en tiempo real
export function useValidacionCliente() {
  return {
    validarNitCedula: async (nitCedula: string, clienteId?: string) => {
      // Esta función podría hacer una validación en el backend
      // Por ahora solo validamos el formato
      const cleaned = nitCedula.replace(/\D/g, "");
      if (cleaned.length < 7 || cleaned.length > 15) {
        return {
          valido: false,
          mensaje: "NIT/Cédula debe tener entre 7 y 15 dígitos",
        };
      }
      return { valido: true, mensaje: "" };
    },

    validarEmail: (email: string) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { valido: false, mensaje: "Formato de email inválido" };
      }
      return { valido: true, mensaje: "" };
    },

    validarTelefono: (telefono: string) => {
      const cleaned = telefono.replace(/\D/g, "");
      if (cleaned.length < 7 || cleaned.length > 11) {
        return {
          valido: false,
          mensaje: "Teléfono debe tener entre 7 y 11 dígitos",
        };
      }
      return { valido: true, mensaje: "" };
    },

    validarCupoAutorizado: (cupo: number) => {
      if (cupo < 0) {
        return { valido: false, mensaje: "El cupo no puede ser negativo" };
      }
      if (cupo > 999999999) {
        return { valido: false, mensaje: "El cupo es demasiado alto" };
      }
      return { valido: true, mensaje: "" };
    },
  };
}
