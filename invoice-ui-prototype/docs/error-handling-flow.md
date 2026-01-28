# Flujo de Manejo de Errores en el Frontend

## Resumen Ejecutivo

Este documento describe el flujo completo de manejo de errores en la aplicación, desde que React Query ejecuta un fetch hasta que el error se muestra en la UI. Se usa el módulo de **Dispatch Orders** como ejemplo.

---

## 1. Flujo General de Errores

```
Backend API
    ↓ (HTTP Error Response)
handleApiResponse.ts
    ↓ (Transforma error a formato consistente)
React Query (useQuery/useMutation)
    ↓ (Expone error en estado)
Componente React
    ↓ (Detecta error y decide cómo mostrarlo)
UI (ErrorBoundary / Alert / Form Error)
```

---

## 2. Transformación de Errores: `handleApiResponse.ts`

### Ubicación

`lib/api/handleApiResponse.ts`

### Proceso

Cuando el backend retorna un error HTTP (`!response.ok`):

1. **Lee el cuerpo del error**:

   ```typescript
   const errorData = await response.json().catch(() => ({}));
   ```

2. **Transforma según el formato del backend**:

   **a) Errores de validación de negocio** (fieldErrors):

   ```json
   {
     "fieldErrors": [{ "field": "CNitCedula", "message": "NIT already exists" }]
   }
   ```

   → Se convierte en:

   ```typescript
   {
     validationErrors: [
       { path: ["CNitCedula"], message: "NIT already exists" },
     ];
   }
   ```

   **b) Errores de Zod-express-middleware**:

   ```json
   [
     {
       "type": "Body",
       "errors": {
         "issues": [{ "path": ["clienteId"], "message": "Required" }]
       }
     }
   ]
   ```

   → Se convierte en:

   ```typescript
   {
     validationErrors: [{ path: ["clienteId"], message: "Required" }];
   }
   ```

   **c) Errores genéricos**:

   ```json
   { "message": "Internal server error" }
   ```

   → Se lanza como:

   ```typescript
   throw new Error("Internal server error");
   ```

3. **Lanza el error transformado**: Todos los errores se lanzan como excepciones JavaScript

---

## 3. React Query: Captura y Exposición de Errores

### Ejemplo: `useFactura` (Obtener factura individual)

**Ubicación**: `components/dispatch-orders/hooks/useFacturas.ts`

```typescript
export function useFactura(secuencia: number, enabled: boolean = true) {
  const queries = useFacturasQueries();

  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => facturasApi.obtenerFactura(secuencia), // ← Aquí se ejecuta handleApiResponse
    enabled: enabled && !!secuencia,
    staleTime: 10 * 60 * 1000,
  });
}
```

### Estados de React Query cuando hay error:

- `data`: `undefined` (no hay datos)
- `isError`: `true` (indica que hubo un error)
- `error`: Contiene el error lanzado por `handleApiResponse`
- `isLoading`: `false` (ya terminó de cargar, pero con error)
- `isFetching`: `false`

---

## 4. Componentes: Detección y Manejo de Errores

### Escenario 1: Lista de Dispatch Orders (`dispatch-orders-content.tsx`)

**Flujo**:

```typescript
const {
  data: unissuedData,
  isLoading: isLoadingUnissued,
  error: unissuedError, // ← Error de React Query
  isFetching: isFetchingUnissued,
} = useFacturas({
  page: currentPage,
  estado: "DRAFT",
  search: searchTerm || undefined,
  enabled: isUnissuedTab,
});

// Detección de error
if (activeError) {
  return <ErrorBoundary error={activeError} entityName="Dispatch Orders" />;
}
```

**Dónde se muestra**:

- Componente `ErrorBoundary` que reemplaza todo el contenido de la página
- Mensaje configurable: `"Error loading Dispatch Orders"` (pasado como prop `entityName`)
- Muestra el mensaje del error: `error.message` o mensaje genérico

**Efecto en la aplicación**:

- ❌ No se muestra la tabla de facturas
- ❌ No se pueden realizar acciones (crear, editar, eliminar)
- ✅ Usuario puede hacer "Retry" (recarga la página con `router.refresh()`)

---

### Escenario 2: Detalles de Factura (`invoice-details.tsx`)

**Flujo**:

```typescript
const {
  data: factura,
  isLoading,
  error, // ← Error de React Query
} = useFactura(parseInt(invoiceSequence));

// El error se pasa a EntityDetails
<EntityDetails
  // ...
  error={error} // ← Pasa el error directamente
  notFoundMessage="The invoice you are looking for does not exist or has been deleted."
/>;
```

**Dónde se muestra**:

- Componente `EntityDetails` (compartido)
- Muestra mensaje configurable: `notFoundMessage`
- Muestra icono personalizado

**Efecto en la aplicación**:

- ❌ No se muestran los detalles de la factura
- ❌ No se pueden realizar acciones (editar, eliminar, emitir)
- ✅ Usuario puede volver atrás

---

### Escenario 3: Formulario de Factura (`InvoiceForm.tsx`)

**Flujo**:

```typescript
// En InvoiceFormProvider.tsx
const facturaQuery = useFactura(
  mode === "edit" || mode === "emit" ? sequence || 0 : 0,
  mode === "edit" || mode === "emit"
);

const isError =
  mode === "edit" || mode === "emit" ? facturaQuery.isError : false;
const error = mode === "edit" || mode === "emit" ? facturaQuery.error : null;

// Se expone en el contexto
const value: InvoiceFormContextValue = {
  // ...
  isError,
  error: error as Error | null,
  // ...
};

// En InvoiceForm.tsx
const { error } = useInvoiceFormContext();

// Detección de error
if (error && (mode === "edit" || mode === "emit")) {
  return (
    <ErrorBoundary
      error={error}
      entityName="Dispatch Orders"
      url={{
        path: "/dispatch-orders",
        displayText: "Back to Dispatch Orders",
      }}
    />
  );
}
```

**Dónde se muestra**:

- Componente `ErrorBoundary` que reemplaza todo el formulario
- Mensaje configurable: `"Error loading Dispatch Orders"`
- Muestra el mensaje del error: `error.message` o mensaje genérico
- Botón configurable: `"Back to Dispatch Orders"` que navega a `/dispatch-orders`

**Efecto en la aplicación**:

- ❌ No se muestra el formulario
- ❌ No se pueden editar/emitir facturas
- ✅ Usuario puede volver a la lista con botón configurado

---

## 5. Errores en Mutaciones (POST/PUT/DELETE)

### Ejemplo: Crear/Actualizar Factura

**Flujo**:

```typescript
// En useInvoiceFormLogic.ts
const handleSubmit = form.handleSubmit(async (data) => {
  try {
    const apiData = processFormData(data);
    await onSubmit(apiData); // ← Llama a la mutación
  } catch (error) {
    handleErrorWithToast(error); // ← Maneja el error
  }
});
```

**En `useFormErrorHandler.ts`**:

```typescript
const handleErrorWithToast = useCallback(
  (error: any) => {
    // 1. Extrae mensaje de error
    let errorMessage = "An unexpected error occurred";

    if (error?.validationErrors && Array.isArray(error.validationErrors)) {
      errorMessage = error.validationErrors[0].message;
    } else {
      errorMessage = error?.message || "An unexpected error occurred";
    }

    // 2. Establece errores en el formulario
    handleFormError(error); // ← Puede ser error de campo o root

    // 3. Muestra toast
    toast({
      variant: "destructive",
      title: `Error ${mode === "edit" ? "updating" : "creating"} ${entityName}`,
      description: errorMessage,
    });
  },
  [mode, entityName, handleFormError, toast]
);
```

**Dónde se muestra**:

1. **Errores de campo específico**:

   - Se muestran debajo del campo correspondiente
   - Ejemplo: `"NIT already exists"` debajo del campo NIT
   - El formulario hace scroll automático al primer error

2. **Errores generales**:

   - Se muestran en un `Alert` en la parte superior del formulario
   - Ejemplo: `"An error occurred while saving the invoice"`

3. **Toast notification**:
   - Aparece en la esquina de la pantalla
   - Título: `"Error creating invoice"` o `"Error updating invoice"`
   - Descripción: Mensaje del error

**Efecto en la aplicación**:

- ✅ El formulario permanece visible
- ✅ El usuario puede corregir los errores
- ✅ Se puede reintentar el envío
- ❌ Los datos no se guardan hasta que se corrijan los errores

---

## 6. Tipos de Errores y su Manejo

### 6.1 Errores de Red (Network Errors)

**Cuándo ocurre**:

- Sin conexión a internet
- Timeout del servidor
- CORS errors

**Cómo se maneja**:

- React Query captura el error
- `handleApiResponse` no se ejecuta (el fetch falla antes)
- Se muestra como error genérico en la UI

**Ejemplo**:

```typescript
// En dispatch-orders-content.tsx
if (activeError) {
  return <ErrorBoundary error={activeError} />;
}
```

---

### 6.2 Errores HTTP (400, 404, 500, etc.)

**Cuándo ocurre**:

- Backend retorna status code de error
- `handleApiResponse` detecta `!response.ok`

**Cómo se maneja**:

- `handleApiResponse` transforma el error según su formato
- React Query expone el error transformado
- Componente decide cómo mostrarlo

**Ejemplo 404**:

```typescript
// Backend retorna: { status: 404, body: { message: "Not found" } }
// handleApiResponse lanza: new Error("Not found")
// React Query expone: error = Error("Not found")
// InvoiceForm muestra: "The dispatch order doesn't exist or has been deleted"
```

---

### 6.3 Errores de Validación (400 con fieldErrors)

**Cuándo ocurre**:

- Validación de negocio falla (ej: NIT duplicado)
- Backend retorna `{ fieldErrors: [...] }`

**Cómo se maneja**:

- `handleApiResponse` transforma a `validationErrors`
- `useFormErrorHandler` establece errores en campos específicos
- Se muestra debajo del campo correspondiente

**Ejemplo**:

```typescript
// Backend retorna:
{
  "fieldErrors": [
    { "field": "clienteId", "message": "Client not found" }
  ]
}

// handleApiResponse transforma a:
{
  validationErrors: [
    { path: ["clienteId"], message: "Client not found" }
  ]
}

// useFormErrorHandler establece:
form.setError("clienteId", {
  type: "manual",
  message: "Client not found"
});

// UI muestra el error debajo del campo clienteId
```

---

### 6.4 Errores de Validación Zod (400 con formato Zod)

**Cuándo ocurre**:

- Validación de esquema falla
- Backend retorna formato de Zod-express-middleware

**Cómo se maneja**:

- Similar a fieldErrors, pero con formato diferente
- `handleApiResponse` normaliza el formato
- Se maneja igual que fieldErrors

---

## 7. Resumen por Escenario (Dispatch Orders)

### Escenario A: Lista de Facturas

| Paso | Componente                    | Acción                                                                            |
| ---- | ----------------------------- | --------------------------------------------------------------------------------- |
| 1    | `dispatch-orders-content.tsx` | Llama `useFacturas()`                                                             |
| 2    | `useFacturas.ts`              | Ejecuta `facturasApi.obtenerFacturas()`                                           |
| 3    | `facturas.ts`                 | Hace fetch y llama `handleApiResponse()`                                          |
| 4    | `handleApiResponse.ts`        | Si error, transforma y lanza                                                      |
| 5    | React Query                   | Captura error, expone en `error`                                                  |
| 6    | `dispatch-orders-content.tsx` | Detecta `activeError`, muestra `ErrorBoundary` con `entityName="Dispatch Orders"` |
| 7    | UI                            | Muestra `ErrorBoundary` con mensaje configurable y botón de retry                 |

---

### Escenario B: Detalles de Factura

| Paso | Componente             | Acción                                   |
| ---- | ---------------------- | ---------------------------------------- |
| 1    | `invoice-details.tsx`  | Llama `useFactura(sequence)`             |
| 2    | `useFacturas.ts`       | Ejecuta `facturasApi.obtenerFactura()`   |
| 3    | `facturas.ts`          | Hace fetch y llama `handleApiResponse()` |
| 4    | `handleApiResponse.ts` | Si error, transforma y lanza             |
| 5    | React Query            | Captura error, expone en `error`         |
| 6    | `invoice-details.tsx`  | Pasa `error` a `EntityDetails`           |
| 7    | `EntityDetails`        | Muestra mensaje configurable             |

---

### Escenario C: Formulario de Factura (Edit/Emit)

| Paso | Componente                | Acción                                                       |
| ---- | ------------------------- | ------------------------------------------------------------ |
| 1    | `InvoiceFormProvider.tsx` | Llama `useFactura(sequence)`                                 |
| 2    | `useFacturas.ts`          | Ejecuta `facturasApi.obtenerFactura()`                       |
| 3    | `facturas.ts`             | Hace fetch y llama `handleApiResponse()`                     |
| 4    | `handleApiResponse.ts`    | Si error, transforma y lanza                                 |
| 5    | React Query               | Captura error, expone en `error`                             |
| 6    | `InvoiceFormProvider.tsx` | Expone `isError` y `error` en contexto                       |
| 7    | `InvoiceForm.tsx`         | Detecta `error`, muestra `ErrorBoundary` con URL configurada |

---

### Escenario D: Envío de Formulario (Mutation Error)

| Paso | Componente                | Acción                                           |
| ---- | ------------------------- | ------------------------------------------------ |
| 1    | `InvoiceForm.tsx`         | Usuario envía formulario                         |
| 2    | `useInvoiceFormLogic.ts`  | Llama `onSubmit(data)`                           |
| 3    | `InvoiceFormProvider.tsx` | Ejecuta mutación (ej: `useActualizarFactura`)    |
| 4    | `facturas.ts`             | Hace fetch PUT y llama `handleApiResponse()`     |
| 5    | `handleApiResponse.ts`    | Si error, transforma y lanza                     |
| 6    | React Query Mutation      | Captura error, lo pasa al `catch`                |
| 7    | `useInvoiceFormLogic.ts`  | `catch` llama `handleErrorWithToast(error)`      |
| 8    | `useFormErrorHandler.ts`  | Establece errores en formulario + muestra toast  |
| 9    | UI                        | Muestra error en campo específico o root + toast |

---

## 8. Puntos Clave del Flujo

### ✅ Ventajas del Sistema Actual

1. **Centralización**: `handleApiResponse` normaliza todos los errores
2. **Consistencia**: Mismo formato de error en toda la app
3. **Flexibilidad**: Componentes deciden cómo mostrar errores
4. **UX**: Errores específicos de campo mejoran la experiencia

### ⚠️ Áreas de Mejora

1. **Mensajes de error**: Algunos son genéricos, podrían ser más específicos según el tipo de error
2. **Logging**: No hay logging centralizado de errores para debugging
3. **Retry inteligente**: El retry actual recarga toda la página, podría ser más granular (solo refetch de la query)

---

## 9. Diagrama de Flujo Visual

```
┌─────────────────┐
│  Backend API    │
│  (HTTP Error)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│handleApiResponse │ ← Transforma error a formato consistente
│      .ts        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  React Query    │ ← Captura error, expone en estado
│ (useQuery/      │
│  useMutation)   │
└────────┬────────┘
         │
         ├─────────────────┬─────────────────┬─────────────────┐
         ▼                 ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Lista      │  │  Detalles    │  │  Formulario  │  │  Mutación    │
│  (Content)   │  │  (Details)   │  │   (Form)     │  │  (Submit)    │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │                 │
       ▼                 ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ErrorBoundary │  │EntityDetails │  │ErrorBoundary │  │Field Error + │
│(Configurable)│  │ (Configurable)│  │(Configurable)│  │    Toast     │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

---

## 10. Conclusión

El flujo de manejo de errores en la aplicación es **robusto y bien estructurado**:

1. **Transformación centralizada** en `handleApiResponse`
2. **Exposición consistente** a través de React Query
3. **Manejo flexible** en componentes según el contexto
4. **UX mejorada** con errores específicos de campo

El sistema permite manejar diferentes tipos de errores (red, HTTP, validación) de manera consistente, mientras da flexibilidad a los componentes para decidir cómo mostrarlos según su contexto específico.
