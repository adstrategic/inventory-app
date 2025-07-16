export default async function handleApiResponse<T>(
  response: Response
): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    // Si hay detalles de validación, crear un error especial
    if (errorData?.details) {
      const validationError = new Error() as any;
      validationError.message = {
        error: errorData.error,
        details: errorData.details,
      };
      throw validationError;
    }

    throw new Error(
      errorData.error || `Error ${response.status}: ${response.statusText}`
    );
  }
  return response.json();
}
