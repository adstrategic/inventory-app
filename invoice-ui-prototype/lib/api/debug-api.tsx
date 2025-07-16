// lib/api/debug-api.ts - Script para debuguear el error

export async function debugApiCall() {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  console.log("🔍 DEBUG: Iniciando diagnóstico de API...");
  console.log("🌐 API_BASE_URL:", API_BASE_URL);

  // 1. Verificar si la API está corriendo
  try {
    console.log("📡 1. Verificando health endpoint...");
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    console.log("✅ Health status:", healthResponse.status);

    if (healthResponse.ok) {
      const healthData = await healthResponse.text();
      console.log("📄 Health response:", healthData);
    } else {
      console.log("❌ Health check failed");
      return;
    }
  } catch (error) {
    console.error("❌ Error en health check:", error);
    console.log("💡 Posibles causas:");
    console.log("   - El servidor Express no está corriendo");
    console.log("   - Puerto incorrecto (¿está en 4000?)");
    console.log("   - CORS bloqueando la petición");
    return;
  }

  // 2. Verificar autenticación
  console.log("🔐 2. Verificando autenticación...");
  const { getSession } = await import("next-auth/react");
  const session = await getSession();

  if (!session) {
    console.log("❌ No hay sesión activa");
    console.log("💡 Necesitas estar logueado para acceder a la API");
    return;
  }

  console.log("✅ Sesión encontrada:", {
    user: session.user?.email,
    hasAccessToken: !!session.accessToken,
    organizationId: session.user?.organizationId,
    modules: session.user?.modules,
  });

  if (!session.accessToken) {
    console.log("❌ No hay access token en la sesión");
    return;
  }

  // 3. Probar endpoint de proveedores
  console.log("📦 3. Probando endpoint de proveedores...");

  try {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
    };

    console.log("📋 Headers que se enviarán:", {
      ...headers,
      Authorization: "Bearer ***", // Ocultar token en logs
    });

    const proveedoresResponse = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores?limit=1`,
      {
        method: "GET",
        headers,
      }
    );

    console.log("📊 Response status:", proveedoresResponse.status);
    console.log(
      "📊 Response headers:",
      Object.fromEntries(proveedoresResponse.headers.entries())
    );

    // Obtener el contenido sin procesar
    const responseText = await proveedoresResponse.text();
    console.log(
      "📄 Response text (primeros 500 chars):",
      responseText.substring(0, 500)
    );

    // Verificar si es HTML (error page)
    if (
      responseText.startsWith("<!DOCTYPE") ||
      responseText.startsWith("<html")
    ) {
      console.log("❌ La API está devolviendo HTML en lugar de JSON");
      console.log("💡 Posibles causas:");
      console.log("   - Error 500 en el servidor Express");
      console.log("   - Middleware de autenticación rechazando la petición");
      console.log("   - Ruta no encontrada (404)");
      console.log("   - Problema con la organización o permisos");
      return;
    }

    // Intentar parsear como JSON
    try {
      const jsonData = JSON.parse(responseText);
      console.log("✅ JSON válido recibido:", jsonData);
    } catch (parseError) {
      console.log("❌ No se pudo parsear como JSON:", parseError);
    }
  } catch (fetchError) {
    console.error("❌ Error en fetch de proveedores:", fetchError);
  }
}

// Componente para ejecutar debug desde la UI
export function DebugApiComponent() {
  const handleDebug = async () => {
    await debugApiCall();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={handleDebug}
        className="bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-red-700"
      >
        🐛 Debug API
      </button>
    </div>
  );
}

// Hook para usar en cualquier componente
export function useApiDebug() {
  return {
    debugApi: debugApiCall,
  };
}
