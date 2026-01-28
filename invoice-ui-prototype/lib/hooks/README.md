# Reusable Form Hooks

This directory contains reusable hooks for form management across the application.

## `useDirtyFields`

A custom hook to extract only dirty (modified) fields from a React Hook Form instance. This is useful for PATCH operations where you only want to send changed data to the backend, reducing payload size and improving performance.

### Features

- ✅ **Automatic dirty field detection** - Leverages React Hook Form's built-in dirty tracking
- ✅ **Nested object support** - Handles nested objects and arrays recursively
- ✅ **Type-safe** - Full TypeScript support with generic types
- ✅ **Performance optimized** - Uses `useCallback` to prevent unnecessary re-renders
- ✅ **Easy to use** - Simple API with clear return values

### Usage

```typescript
import { useForm } from "react-hook-form";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";

function MyComponent() {
  const form = useForm<MyFormData>({ ... });
  const { getDirtyValues, hasDirtyFields, getDirtyFieldNames, isFieldDirty } = useDirtyFields(form);

  const handleSubmit = async (data: MyFormData) => {
    // Get only changed fields
    const changedData = getDirtyValues(data);

    // Send only changed data to API (PATCH)
    await api.patch('/endpoint', changedData);
  };

  return <form onSubmit={form.handleSubmit(handleSubmit)}>...</form>;
}
```

### API Reference

#### `getDirtyValues(allValues: T): Partial<T>`

Extracts only the fields that have been modified from the complete form data.

**Parameters:**

- `allValues` - The complete form data from `form.getValues()` or the submit handler

**Returns:**

- A partial object containing only the modified fields

**Example:**

```typescript
const allData = form.getValues(); // { name: "John", email: "john@example.com", phone: "123" }
const dirtyData = getDirtyValues(allData); // { email: "john@example.com" } (only changed field)
```

#### `hasDirtyFields: boolean`

A boolean indicating whether any fields have been modified.

**Example:**

```typescript
if (hasDirtyFields) {
  console.log("Form has unsaved changes");
}
```

#### `getDirtyFieldNames(): string[]`

Returns an array of field names that have been modified.

**Example:**

```typescript
const dirtyFields = getDirtyFieldNames(); // ["email", "phone"]
```

#### `isFieldDirty(fieldName: keyof T): boolean`

Check if a specific field is dirty.

**Example:**

```typescript
if (isFieldDirty("email")) {
  console.log("Email field has been modified");
}
```

### Integration with Forms

#### Complete Example with Create/Edit Modal

```typescript
// useMyEntityForm.ts
import { useForm } from "react-hook-form";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";

interface UseMyEntityFormProps {
  initialData?: MyEntity | null;
  mode: "create" | "edit";
  onSubmit: (data: CreateData | Partial<UpdateData>) => Promise<void>;
}

export function useMyEntityForm({ initialData, mode, onSubmit }: UseMyEntityFormProps) {
  const form = useForm<MyFormData>({ ... });
  const { getDirtyValues } = useDirtyFields(form);

  const handleSubmit = async (data: MyFormData) => {
    try {
      let dataToSubmit: MyFormData | Partial<MyFormData>;

      // For edit mode, only send dirty (changed) fields for PATCH optimization
      // For create mode, send all fields
      if (mode === "edit") {
        dataToSubmit = getDirtyValues(data);
      } else {
        dataToSubmit = data;
      }

      // Transform to API format
      const apiData = transformToApiFormat(dataToSubmit);
      await onSubmit(apiData);
    } catch (error) {
      // Handle error
    }
  };

  return {
    form,
    handleSubmit: form.handleSubmit(handleSubmit),
    // ... other form utilities
  };
}
```

#### Transform Function for Partial Data

```typescript
// my-entity-schema.ts
export function transformToApiFormat(
  data: Partial<MyFormData>
): Partial<MyApiData> {
  const result: Partial<MyApiData> = {};

  // Only include fields that are present in the input data
  if (data.field1 !== undefined) result.field1 = data.field1;
  if (data.field2 !== undefined) result.field2 = data.field2;
  // ... repeat for all fields

  return result;
}
```

#### Type Definitions

```typescript
// Update the types to support partial data
interface UseMyEntityFormProps {
  initialData?: MyEntity | null;
  mode: "create" | "edit";
  onSubmit: (data: CreateData | Partial<UpdateData>) => Promise<void>;
  //                                 ^^^^^^^^ Support partial data for edit mode
}
```

#### API Layer

```typescript
// api/my-entity.ts
export const myEntityApi = {
  // Supports partial updates (PATCH) - only sends changed fields
  async updateEntity(id: number, data: Partial<UpdateData>): Promise<MyEntity> {
    const response = await fetch(`${API_BASE_URL}/entities/${id}`, {
      method: "PATCH",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<MyEntity>(response);
  },
};
```

#### React Query Hook

```typescript
// hooks/useMyEntity.ts
export function useUpdateEntity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<UpdateData>; // Accept partial data
    }) => myEntityApi.updateEntity(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["entities"] });
    },
  });
}
```

### Benefits

1. **Performance** - Only sends changed data over the network
2. **Efficiency** - Reduces payload size and backend processing
3. **User Experience** - Faster form submissions
4. **Backend Optimization** - PATCH endpoints only process changed fields
5. **Reusability** - Easy to apply to any form in the application

### Best Practices

1. **Use for PATCH operations** - Create operations should send all fields
2. **Transform partial data** - Ensure transform functions handle partial data
3. **Type safety** - Update types to support `Partial<T>` for edit mode
4. **Consistent pattern** - Use the same pattern across all forms for maintainability
5. **Test edge cases** - Test with optional fields, nested objects, and arrays

### Examples in Codebase

See the `clients` module for a complete implementation:

- `components/clients/forms/hooks/useClientForm.ts` - Form hook with dirty fields
- `components/clients/forms/client-form-schema.ts` - Transform function for partial data
- `lib/api/clientes.ts` - API with partial update support
- `components/clients/hooks/useClients.ts` - React Query hook with partial data

### Notes

- The hook automatically tracks all form fields using React Hook Form's dirty state
- Nested objects are supported through recursive extraction
- The hook is memoized for optimal performance
- Works seamlessly with Zod validation and other React Hook Form features
