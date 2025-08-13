# Movement Types Module - Frontend

Este módulo maneja los tipos de movimiento (movement types) en el sistema de inventario.

## Componentes Principales

### 1. Lista de Tipos de Movimiento

- **Archivo**: `movement-types-content.tsx`
- **Ruta**: `/movement-types`
- **Funcionalidad**: Lista, búsqueda, filtrado, creación, edición y eliminación de tipos de movimiento

### 2. Detalles de Tipo de Movimiento

- **Archivo**: `movement-type-details-content.tsx`
- **Ruta**: `/movement-types/[sequence]`
- **Funcionalidad**: Muestra información detallada del tipo de movimiento y movimientos asociados

## Conectar con Backend de Movimientos

Cuando tengas el backend de movimientos implementado, sigue estos pasos:

### 1. Crear la API de Movimientos

Crea el archivo `invoice-ui-prototype/lib/api/movements.ts`:

```typescript
import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface Movement {
  id: number;
  fecha: string;
  cantidad: number;
  producto: string;
  almacen: string;
  tipo: string;
  estado: string;
  // Agrega más campos según tu esquema del backend
}

export interface MovementsResponse {
  data: Movement[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

export const movementsApi = {
  async getMovementsByType(
    sequence: number,
    params?: {
      page?: number;
      limit?: number;
      search?: string;
    }
  ): Promise<MovementsResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movements/by-type/${sequence}?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<MovementsResponse>(response);
  },

  // Agrega más métodos según necesites:
  // async createMovement(data: CreateMovementData): Promise<Movement> { ... }
  // async updateMovement(id: number, data: UpdateMovementData): Promise<Movement> { ... }
  // async deleteMovement(id: number): Promise<void> { ... }
};
```

### 2. Actualizar el Hook de Movimientos

En `useMovementsByType.ts`, reemplaza el mock con la API real:

```typescript
import { movementsApi } from "@/lib/api/movements";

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
    queryFn: () => movementsApi.getMovementsByType(sequence, params),
    enabled: !!sequence,
    staleTime: 5 * 60 * 1000,
  });
}
```

### 3. Actualizar la Tabla de Movimientos

En `movement-type-movements-table.tsx`, descomenta las líneas:

```typescript
// Reemplaza esto:
const movements: Movement[] = [];
const isLoading = false;
const error = null;

// Con esto:
const { data: movementsData, isLoading, error } = useMovementsByType(sequence);
const movements = movementsData?.data || [];
```

### 4. Agregar Funcionalidades Adicionales

Cuando esté listo, puedes agregar:

- **Crear Movimiento**: Botón "Add Movement" en la página de detalles
- **Editar Movimiento**: Acción en el dropdown de cada movimiento
- **Eliminar Movimiento**: Acción en el dropdown de cada movimiento
- **Filtros**: Por fecha, producto, almacén, estado, etc.
- **Búsqueda**: En productos, almacenes, etc.
- **Exportación**: A Excel, PDF, etc.
- **Acciones Masivas**: Seleccionar múltiples movimientos

### 5. Rutas del Backend Esperadas

El frontend espera estas rutas en tu backend:

```
GET /api/inventario/movements/by-type/:sequence
  - Query params: page, limit, search
  - Response: MovementsResponse

POST /api/inventario/movements
  - Body: CreateMovementData
  - Response: Movement

PUT /api/inventario/movements/:id
  - Body: UpdateMovementData
  - Response: Movement

DELETE /api/inventario/movements/:id
  - Response: 204 No Content
```

## Estructura de Datos Esperada

### Movement Interface

```typescript
interface Movement {
  id: number;
  fecha: string; // ISO date string
  cantidad: number; // Quantity moved
  producto: string; // Product name/ID
  almacen: string; // Warehouse name/ID
  tipo: string; // Movement type description
  estado: string; // Status: 'pending', 'completed', 'cancelled'
  // Campos adicionales según tu esquema
}
```

### Pagination Response

```typescript
interface MovementsResponse {
  data: Movement[];
  pagination: {
    page: number; // Current page
    totalItems: number; // Total items in database
    totalPages: number; // Total pages available
  };
}
```

## Notas de Implementación

1. **Autenticación**: Asegúrate de que tu backend valide el token JWT
2. **Validación**: Valida los datos en el backend antes de procesarlos
3. **Errores**: Maneja errores apropiadamente y devuelve mensajes útiles
4. **Performance**: Implementa paginación y filtros eficientes
5. **Seguridad**: Valida permisos del usuario para cada operación

## Próximos Pasos

1. Implementar el backend de movimientos
2. Crear las rutas de la API
3. Implementar la lógica de negocio
4. Conectar con el frontend siguiendo los pasos anteriores
5. Probar la funcionalidad completa
6. Agregar funcionalidades adicionales según necesites
