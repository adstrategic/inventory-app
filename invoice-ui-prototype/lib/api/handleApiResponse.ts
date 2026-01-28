/**
 * Handles API responses and transforms errors into a consistent format
 *
 * Supported error formats:
 *
 * 1. Custom field errors (for business logic validation):
 *    { fieldErrors: [{ field: "CNitCedula", message: "NIT already exists" }] }
 *
 * 2. Zod-express-middleware validation errors:
 *    [{ type: "Body", errors: { issues: [{ path: ["field"], message: "..." }] } }]
 *
 * 3. Generic errors:
 *    { message: "Error message" }
 */
export default async function handleApiResponse<T>(
  response: Response,
): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.log("errorData", errorData);

    // 1. Handle custom field errors (simple format for business logic)
    // Backend example: res.status(400).json({ message: "...", fieldErrors: [{ field: "CNitCedula", message: "NIT already exists" }] })
    if (errorData?.fieldErrors && Array.isArray(errorData.fieldErrors)) {
      const validationError = new Error(
        errorData.message ||
          errorData.fieldErrors[0]?.message ||
          "Validation error",
      ) as any;
      validationError.validationErrors = errorData.fieldErrors.map(
        (error: any) => ({
          path: [error.field], // Wrap in array to match Zod format
          message: error.message,
        }),
      );
      throw validationError;
    }

    // 2. Handle zod-express-middleware validation errors
    // Format: [{ type: "Body", errors: { issues: [...] } }]
    if (Array.isArray(errorData) && errorData.length > 0) {
      const firstError = errorData[0];
      if (firstError.errors?.issues) {
        const validationError = new Error() as any;
        validationError.validationErrors = firstError.errors.issues.map(
          (issue: any) => ({
            path: issue.path,
            message: issue.message,
          }),
        );
        throw validationError;
      }
    }

    // 3. Handle old format (details array) for backward compatibility
    if (errorData?.details) {
      const validationError = new Error() as any;
      validationError.message = {
        error: errorData.error,
        details: errorData.details,
      };
      throw validationError;
    }

    // 4. Generic error fallback
    throw new Error(
      errorData.message || `Error ${response.status}: ${response.statusText}`,
    );
  }

  // Si la respuesta es 204 (No Content), o el cuerpo está vacío, retorna un objeto vacío
  if (response.status === 204) {
    // @ts-ignore
    return;
  }

  return response.json();
}
