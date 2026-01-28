# Flujo de Manejo de Errores en el Frontend - Módulo Clients

## Resumen Ejecutivo

Este documento describe el flujo completo de manejo de errores en el módulo de **Clients**, comparándolo con el módulo de **Dispatch Orders**. La diferencia principal es que Clients usa **modales** para crear/editar entidades en lugar de páginas separadas, lo que afecta cómo se manejan los errores de carga de datos.

---

## 1. Flujo General de Errores (Igual que Dispatch Orders)

```
Backend API
    ↓ (HTTP Error Response)
handleApiResponse.ts
    ↓ (Transforma error a formato consistente)
React Query (useQuery/useMutation)
    ↓ (Expone error en estado)
Componente React
    ↓ (Detecta error y decide cómo mostrarlo)
UI (ErrorBoundary / EntityDetails / Form Error)
```

**Nota**: El flujo de transformación de errores es idéntico al de Dispatch Orders. Ver `error-handling-flow.md` para detalles sobre `handleApiResponse.ts`.

---

## 2. Diferencias Clave: Clients vs Dispatch Orders

### Tabla Comparativa

| Aspecto                          | Dispatch Orders                                                          | Clients                             |
| -------------------------------- | ------------------------------------------------------------------------ | ----------------------------------- |
| **Crear/Editar**                 | Página separada (`/dispatch-orders/create`, `/dispatch-orders/edit/:id`) | Modal (`ClientFormModal`)           |
| **Carga de datos para editar**   | Query separada (`useFactura`) antes de mostrar formulario                | Datos pasados directamente al modal |
| **Error de carga en formulario** | Sí (si falla `useFactura`, muestra `ErrorBoundary`)                      | No (no hay query de carga)          |
| **Error en mutación**            | Sí (manejo igual)                                                        | Sí (manejo igual)                   |

---

## 3. Componentes: Detección y Manejo de Errores

### Escenario 1: Lista de Clientes (`clients-content.tsx`)

**Flujo**:

```typescript
const { data, isLoading, error, isFetching } = useClientes({
  page: currentPage,
  search: searchTerm || undefined,
});

// Manejo de errores
if (error) {
  return <ErrorBoundary error={error} entityName="Clients" />;
}
```

**Dónde se muestra**:

- Componente `ErrorBoundary` que reemplaza todo el contenido de la página
- Mensaje configurable: `"Error loading Clients"` (pasado como prop `entityName`)
- Muestra el mensaje del error: `error.message` o mensaje genérico
- Botón "Retry" que recarga la página con `router.refresh()`

**Efecto en la aplicación**:

- ❌ No se muestra la tabla de clientes
- ❌ No se pueden realizar acciones (crear, editar, eliminar)
- ✅ Usuario puede hacer "Retry" (recarga la página)

**Comparación con Dispatch Orders**: ✅ **Idéntico**

---

### Escenario 2: Detalles de Cliente (`client-details.tsx`)

**Flujo**:

```typescript
const {
  data: client,
  isLoading,
  error, // ← Error de React Query
} = useCliente(parseInt(clientSequence));

// El error se pasa a EntityDetails
<EntityDetails
  // ...
  error={error} // ← Pasa el error directamente
  notFoundMessage="The client you are looking for does not exist or has been deleted."
  notFoundIcon={<User className="h-12 w-12 text-muted-foreground" />}
/>;
```

**Dónde se muestra**:

- Componente `EntityDetails` (compartido)
- Muestra mensaje configurable: `notFoundMessage`
- Muestra icono personalizado

**Efecto en la aplicación**:

- ❌ No se muestran los detalles del cliente
- ❌ No se pueden realizar acciones (editar, eliminar)
- ✅ Usuario puede volver atrás

**Comparación con Dispatch Orders**: ✅ **Idéntico**

---

### Escenario 3: Formulario de Cliente (`ClientForm.tsx` dentro de `ClientFormModal`)

**⚠️ DIFERENCIA PRINCIPAL**: Clients NO tiene manejo de errores de carga de datos en el formulario.

**Flujo**:

```typescript
// En clients-content.tsx o client-details.tsx
const clientModal = useClientModal();

// Cuando se abre el modal en modo edit:
clientModal.openEdit(client); // ← Los datos se pasan directamente

// El modal recibe los datos ya cargados:
<ClientFormModal
  isOpen={clientModal.isOpen}
  mode={clientModal.mode}
  initialData={clientModal.cliente} // ← Datos ya disponibles, no hay query
  onSubmit={clientModal.handleSubmit}
/>;

// En ClientForm.tsx - NO hay query para cargar datos
export function ClientForm({
  mode,
  initialData, // ← Datos pasados directamente, pueden ser null
  onSubmit,
  onCancel,
  isLoading = false,
}: ClientFormProps) {
  // NO hay useCliente() aquí
  // Los datos vienen de initialData que ya está disponible

  const { form, processFormData, handleFormError } = useClientForm({
    initialData, // ← Puede ser null en modo create
    mode,
    isLoading,
  });

  // NO hay manejo de error de carga porque no hay query
  // El formulario siempre se muestra (con o sin datos)
}
```

**Dónde se muestra**:

- El formulario **siempre se muestra** dentro del modal
- En modo `create`: `initialData` es `null`, formulario vacío
- En modo `edit`: `initialData` contiene el cliente (ya cargado desde la lista o detalles)
- **NO hay estado de error de carga** porque no hay query

**Efecto en la aplicación**:

- ✅ El formulario siempre está disponible
- ✅ En modo edit, los datos ya están disponibles (cargados previamente)
- ⚠️ Si el cliente fue eliminado después de cargar la lista, el modal puede abrirse con datos obsoletos (pero esto es raro)

**Comparación con Dispatch Orders**: ❌ **Diferente**

| Aspecto             | Dispatch Orders               | Clients                    |
| ------------------- | ----------------------------- | -------------------------- |
| **Carga de datos**  | Query separada (`useFactura`) | Datos pasados directamente |
| **Error de carga**  | Muestra `ErrorBoundary`       | No aplica (no hay query)   |
| **Estado de error** | `isError`, `error` del query  | No existe                  |

---

### Escenario 4: Envío de Formulario (Mutation Error)

**Flujo**:

```typescript
// En useClientModal.ts
const handleSubmit = async (data: ClientFormData | ActualizarClienteData) => {
  try {
    if (mode === "edit") {
      await updateMutation.mutateAsync({
        id: cliente.CId,
        data: data as ActualizarClienteData,
      });
    } else {
      await createMutation.mutateAsync(data as ClientFormData);
    }

    // Success: cierra modal
    setIsOpen(false);
    setCliente(null);
  } catch (error: any) {
    // 1. Muestra toast
    toast({
      variant: "destructive",
      title:
        mode === "edit" ? "Error updating client" : "Error creating client",
      description: error.message || "An error occurred",
    });

    // 2. Re-throw para que el formulario lo maneje
    throw error;
  }
};

// En ClientForm.tsx
const handleSubmit = form.handleSubmit(async (data) => {
  try {
    const apiData = processFormData(data);
    await onSubmit(apiData); // ← Llama a handleSubmit del modal
  } catch (error) {
    // Maneja el error en el formulario
    handleFormError(error); // ← Usa useFormErrorHandler
    // NO re-throw - el error se muestra en el formulario
  }
});
```

**En `useFormErrorHandler.ts`** (compartido):

```typescript
const handleFormError = useCallback(
  (error: any) => {
    // 1. Si es error de validación con campos específicos
    if (error.validationErrors && Array.isArray(error.validationErrors)) {
      // Establece errores en campos específicos
      error.validationErrors.forEach((validationError: any) => {
        const fieldPath = validationError.path[0];
        form.setError(fieldPath as any, {
          type: "manual",
          message: validationError.message,
        });
      });
      scrollToField(firstErrorField);
      return;
    }

    // 2. Error general
    form.setError("root", {
      type: "manual",
      message: error?.message || `An error occurred while saving the client`,
    });
    scrollToRootError();
  },
  [form]
);
```

**Dónde se muestra**:

1. **Errores de campo específico**:

   - Se muestran debajo del campo correspondiente
   - Ejemplo: `"NIT already exists"` debajo del campo NIT
   - El formulario hace scroll automático al primer error

2. **Errores generales**:

   - Se muestran en un `Alert` en la parte superior del formulario
   - Ejemplo: `"An error occurred while saving the client"`

3. **Toast notification**:
   - Aparece en la esquina de la pantalla
   - Título: `"Error creating client"` o `"Error updating client"`
   - Descripción: Mensaje del error

**Efecto en la aplicación**:

- ✅ El formulario permanece visible (modal abierto)
- ✅ El usuario puede corregir los errores
- ✅ Se puede reintentar el envío
- ❌ Los datos no se guardan hasta que se corrijan los errores
- ✅ El modal NO se cierra si hay error

**Comparación con Dispatch Orders**: ✅ **Idéntico** (ambos usan `useFormErrorHandler`)

---

## 4. Resumen por Escenario (Clients)

### Escenario A: Lista de Clientes

| Paso | Componente             | Acción                                                              |
| ---- | ---------------------- | ------------------------------------------------------------------- |
| 1    | `clients-content.tsx`  | Llama `useClientes()`                                               |
| 2    | `useClients.ts`        | Ejecuta `clientesApi.obtenerClientes()`                             |
| 3    | `clientes.ts`          | Hace fetch y llama `handleApiResponse()`                            |
| 4    | `handleApiResponse.ts` | Si error, transforma y lanza                                        |
| 5    | React Query            | Captura error, expone en `error`                                    |
| 6    | `clients-content.tsx`  | Detecta `error`, muestra `ErrorBoundary` con `entityName="Clients"` |
| 7    | UI                     | Muestra `ErrorBoundary` con mensaje configurable y botón de retry   |

**Comparación**: ✅ Idéntico a Dispatch Orders

---

### Escenario B: Detalles de Cliente

| Paso | Componente             | Acción                                   |
| ---- | ---------------------- | ---------------------------------------- |
| 1    | `client-details.tsx`   | Llama `useCliente(sequence)`             |
| 2    | `useClients.ts`        | Ejecuta `clientesApi.obtenerCliente()`   |
| 3    | `clientes.ts`          | Hace fetch y llama `handleApiResponse()` |
| 4    | `handleApiResponse.ts` | Si error, transforma y lanza             |
| 5    | React Query            | Captura error, expone en `error`         |
| 6    | `client-details.tsx`   | Pasa `error` a `EntityDetails`           |
| 7    | `EntityDetails`        | Muestra mensaje configurable             |

**Comparación**: ✅ Idéntico a Dispatch Orders

---

### Escenario C: Formulario de Cliente (Create/Edit)

| Paso | Componente            | Acción                                                            |
| ---- | --------------------- | ----------------------------------------------------------------- |
| 1    | `clients-content.tsx` | Usuario hace clic en "Create" o "Edit"                            |
| 2    | `useClientModal.ts`   | `openCreate()` o `openEdit(client)` - establece estado local      |
| 3    | `ClientFormModal.tsx` | Modal se abre con `initialData` (null en create, cliente en edit) |
| 4    | `ClientForm.tsx`      | Formulario se renderiza con `initialData`                         |
| 5    | `useClientForm.ts`    | Inicializa formulario con `initialData` o `defaultValues`         |
| 6    | UI                    | Formulario visible en modal                                       |

**⚠️ DIFERENCIA CLAVE**: No hay query para cargar datos, por lo tanto **NO hay manejo de error de carga**.

**Comparación con Dispatch Orders**:

| Aspecto    | Dispatch Orders                             | Clients                                 |
| ---------- | ------------------------------------------- | --------------------------------------- |
| **Paso 1** | Navega a página `/dispatch-orders/edit/:id` | Abre modal desde lista/detalles         |
| **Paso 2** | `InvoiceFormProvider` llama `useFactura()`  | `useClientModal` establece estado local |
| **Paso 3** | Si error, muestra `ErrorBoundary`           | No aplica (no hay query)                |
| **Paso 4** | Si éxito, muestra formulario                | Modal siempre se muestra                |

---

### Escenario D: Envío de Formulario (Mutation Error)

| Paso | Componente               | Acción                                                        |
| ---- | ------------------------ | ------------------------------------------------------------- |
| 1    | `ClientForm.tsx`         | Usuario envía formulario                                      |
| 2    | `useClientForm.ts`       | Valida con Zod, llama `onSubmit(data)`                        |
| 3    | `useClientModal.ts`      | Ejecuta mutación (`useCrearCliente` o `useActualizarCliente`) |
| 4    | `clientes.ts`            | Hace fetch POST/PUT y llama `handleApiResponse()`             |
| 5    | `handleApiResponse.ts`   | Si error, transforma y lanza                                  |
| 6    | React Query Mutation     | Captura error, lo pasa al `catch`                             |
| 7    | `useClientModal.ts`      | `catch` muestra toast y re-throw                              |
| 8    | `ClientForm.tsx`         | `catch` llama `handleFormError(error)`                        |
| 9    | `useFormErrorHandler.ts` | Establece errores en formulario                               |
| 10   | UI                       | Muestra error en campo específico o root + toast              |

**Comparación**: ✅ Idéntico a Dispatch Orders (ambos usan `useFormErrorHandler`)

---

## 5. Ventajas y Desventajas del Enfoque de Clients

### ✅ Ventajas

1. **Simplicidad**: No hay query de carga, menos complejidad
2. **UX más rápida**: El modal se abre inmediatamente (datos ya disponibles)
3. **Menos estados**: No hay que manejar `isLoading`, `isError` para carga de datos
4. **Menos código**: No hay `InvoiceFormProvider` equivalente

### ⚠️ Desventajas

1. **Datos potencialmente obsoletos**: Si el cliente fue modificado/eliminado después de cargar la lista, el modal puede mostrar datos obsoletos
2. **No hay validación de existencia**: No se verifica si el cliente existe antes de abrir el modal en modo edit
3. **Error de carga no manejado**: Si hubiera un error al cargar datos (en el futuro), no hay manejo explícito

### 💡 Recomendación

El enfoque de Clients es apropiado cuando:

- Los datos ya están disponibles (lista o detalles)
- No se necesita validar existencia antes de editar
- Se prioriza simplicidad sobre validación exhaustiva

El enfoque de Dispatch Orders es apropiado cuando:

- Se necesita validar que la entidad existe antes de editar
- Los datos pueden cambiar frecuentemente
- Se prioriza validación sobre simplicidad

---

## 6. Diagrama de Flujo Visual - Clients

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
│  (Content)   │  │  (Details)   │  │   (Modal)    │  │  (Submit)    │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │                 │
       ▼                 ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ErrorBoundary │  │EntityDetails │  │   (N/A)      │  │Field Error + │
│(Configurable)│  │ (Configurable)│  │ No hay error │  │    Toast     │
│              │  │              │  │ de carga     │  │              │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

**Nota**: El formulario NO tiene manejo de error de carga porque no hay query.

---

## 7. Comparación Final: Clients vs Dispatch Orders

### Similitudes ✅

1. **Transformación de errores**: Ambos usan `handleApiResponse.ts`
2. **Lista**: Ambos usan `ErrorBoundary` con `entityName` configurable
3. **Detalles**: Ambos usan `EntityDetails` con mensaje configurable
4. **Mutaciones**: Ambos usan `useFormErrorHandler` para errores de submit
5. **Errores de campo**: Ambos muestran errores debajo de campos específicos
6. **Toast notifications**: Ambos muestran toast en errores de mutación

### Diferencias ❌

| Aspecto                          | Dispatch Orders                  | Clients                    |
| -------------------------------- | -------------------------------- | -------------------------- |
| **Arquitectura**                 | Páginas separadas                | Modales                    |
| **Carga de datos para editar**   | Query separada (`useFactura`)    | Datos pasados directamente |
| **Error de carga en formulario** | Sí (`ErrorBoundary`)             | No (no hay query)          |
| **Provider/Context**             | `InvoiceFormProvider`            | `useClientModal` (hook)    |
| **Validación de existencia**     | Sí (antes de mostrar formulario) | No (datos ya disponibles)  |

---

## 8. Conclusión

El flujo de manejo de errores en Clients es **más simple** que en Dispatch Orders debido a:

1. **No hay query de carga en el formulario**: Los datos se pasan directamente al modal
2. **Menos estados**: No hay que manejar `isLoading`, `isError` para carga de datos
3. **Menos componentes**: No hay `InvoiceFormProvider` equivalente

Sin embargo, ambos módulos comparten:

- ✅ Mismo sistema de transformación de errores (`handleApiResponse`)
- ✅ Mismo manejo de errores de mutación (`useFormErrorHandler`)
- ✅ Mismos componentes para mostrar errores (`ErrorBoundary`, `EntityDetails`)

La diferencia principal es **arquitectural** (páginas vs modales), no en el manejo de errores en sí. Ambos enfoques son válidos según las necesidades del caso de uso.
