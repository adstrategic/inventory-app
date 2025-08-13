import { useQuery } from "@tanstack/react-query";

// TODO: Replace this interface with the actual Movement interface when backend is ready
export interface Movement {
  id: number;
  fecha: string;
  cantidad: number;
  producto: string;
  almacen: string;
  tipo: string;
  estado: string;
  // Add more fields as needed based on your backend schema
}

export interface MovementsResponse {
  data: Movement[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

// TODO: Replace this with actual API call when backend is ready
const mockMovementsByType = async (
  sequence: number,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
  }
): Promise<MovementsResponse> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Return empty data for now
  return {
    data: [],
    pagination: {
      page: params?.page || 1,
      totalItems: 0,
      totalPages: 1,
    },
  };
};

// TODO: When backend is ready, replace this with:
// import { movementsApi } from "@/lib/api/movements";
// const { data, isLoading, error } = useQuery({
//   queryKey: ["movements", "byType", sequence, params],
//   queryFn: () => movementsApi.getMovementsByType(sequence, params),
//   enabled: !!sequence,
// });

export function useMovementsByType(
  sequence: number,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
  }
) {
  return useQuery({
    queryKey: ["movements", "byType", sequence, params],
    queryFn: () => mockMovementsByType(sequence, params),
    enabled: !!sequence,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// TODO: Add more hooks as needed:
// export function useCreateMovement() { ... }
// export function useUpdateMovement() { ... }
// export function useDeleteMovement() { ... }
// export function useMovementDetails() { ... }
