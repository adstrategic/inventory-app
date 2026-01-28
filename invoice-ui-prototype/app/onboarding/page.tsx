// 4. Archivo: app/onboarding/page.tsx
"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [organizationData, setOrganizationData] = useState({
    name: "",
    domain: "",
    joinCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session?.user?.organizationId) {
      router.push("/");
    }
  }, [session, router]);

  const handleCreateOrganization = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/organizations/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          name: organizationData.name,
          domain: organizationData.domain,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al crear organización");
      }

      // Refrescar el token para obtener el nuevo organizationId
      await signIn("keycloak", {
        redirect: false,
        callbackUrl: "/",
      });

      // Redirigir al dashboard
      router.push("/");
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinOrganization = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Normalizar código (quitar espacios y convertir a mayúsculas)
      const normalizedCode = organizationData.joinCode
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "-");

      const response = await fetch("/api/organizations/invitations/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          code: normalizedCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Error al aceptar invitación"
        );
      }

      // Refrescar el token para obtener el nuevo organizationId
      await signIn("keycloak", {
        redirect: false,
        callbackUrl: "/",
      });

      // Redirigir al dashboard
      router.push("/");
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Bienvenido a CIMA
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Para continuar, debes unirte o crear una organización
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <button
                  onClick={() => setStep(2)}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Crear nueva organización
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">O</span>
                </div>
              </div>

              <div>
                <button
                  onClick={() => setStep(3)}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Unirse a organización existente
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nombre de la organización
                </label>
                <input
                  type="text"
                  id="name"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={organizationData.name}
                  onChange={(e) =>
                    setOrganizationData({
                      ...organizationData,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="domain"
                  className="block text-sm font-medium text-gray-700"
                >
                  Dominio (opcional)
                </label>
                <input
                  type="text"
                  id="domain"
                  placeholder="ejemplo.com"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={organizationData.domain}
                  onChange={(e) =>
                    setOrganizationData({
                      ...organizationData,
                      domain: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Atrás
                </button>
                <button
                  onClick={handleCreateOrganization}
                  disabled={isLoading || !organizationData.name}
                  className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isLoading ? "Creando..." : "Crear organización"}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="joinCode"
                  className="block text-sm font-medium text-gray-700"
                >
                  Código de invitación
                </label>
                <input
                  type="text"
                  id="joinCode"
                  placeholder="ABC-123-XYZ"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm uppercase"
                  value={organizationData.joinCode}
                  onChange={(e) =>
                    setOrganizationData({
                      ...organizationData,
                      joinCode: e.target.value,
                    })
                  }
                />
                <p className="mt-1 text-xs text-gray-500">
                  Ingresa el código de invitación que recibiste
                </p>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Atrás
                </button>
                <button
                  onClick={handleJoinOrganization}
                  disabled={isLoading || !organizationData.joinCode}
                  className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isLoading ? "Uniéndose..." : "Unirse"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
