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
      errorData.message || `Error ${response.status}: ${response.statusText}`
    );
  }

  // Si la respuesta es 204 (No Content), o el cuerpo está vacío, retorna un objeto vacío
  if (response.status === 204) {
    // @ts-ignore
    return;
  }

  return response.json();
}
