"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function AcceptInvitationPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const code = params?.code as string;

  const [invitation, setInvitation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (code) {
      fetchInvitation();
    }
  }, [code]);

  const fetchInvitation = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/organizations/invitations/${code}`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Código de invitación no encontrado");
      }

      setInvitation(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!session?.accessToken) {
      // Redirigir a login con el código en la URL
      router.push(`/auth/signin?callbackUrl=/invitations/accept/${code}`);
      return;
    }

    setIsAccepting(true);
    setError("");

    try {
      const response = await fetch("/api/organizations/invitations/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Error al aceptar invitación"
        );
      }

      // Refrescar sesión para obtener nuevo organizationId
      await signIn("keycloak", {
        redirect: false,
        callbackUrl: "/",
      });

      // Redirigir al dashboard
      router.push("/");
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsAccepting(false);
    }
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: "Administrador",
      vendedor: "Vendedor",
      bodeguero: "Bodeguero",
    };
    return labels[role] || role;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div>Cargando...</div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow rounded-lg p-6">
          <div className="text-center">
            <div className="text-red-600 text-5xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Invitación Inválida
            </h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Ir al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (invitation?.status !== "PENDING") {
    const statusMessages: Record<string, string> = {
      ACCEPTED: "Esta invitación ya fue aceptada",
      EXPIRED: "Esta invitación ha expirado",
      CANCELLED: "Esta invitación fue cancelada",
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow rounded-lg p-6">
          <div className="text-center">
            <div className="text-yellow-600 text-5xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Invitación No Disponible
            </h1>
            <p className="text-gray-600 mb-4">
              {statusMessages[invitation?.status] ||
                "Esta invitación no está disponible"}
            </p>
            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Ir al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white shadow rounded-lg p-6">
        <div className="text-center mb-6">
          <div className="text-blue-600 text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            ¡Has sido invitado!
          </h1>
          <p className="text-gray-600">
            Has recibido una invitación para unirte a una organización
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Organización
            </label>
            <p className="text-lg font-semibold text-gray-900">
              {invitation.organizationName}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol asignado
            </label>
            <p className="text-lg font-semibold text-gray-900">
              {getRoleLabel(invitation.role)}
            </p>
          </div>

          {invitation.message && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mensaje
              </label>
              <p className="text-gray-600">{invitation.message}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expira el
            </label>
            <p className="text-gray-600">
              {new Date(invitation.expiresAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {status === "unauthenticated" ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 text-center">
              Necesitas iniciar sesión para aceptar esta invitación
            </p>
            <button
              onClick={() =>
                router.push(
                  `/auth/signin?callbackUrl=/invitations/accept/${code}`
                )
              }
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Iniciar Sesión
            </button>
          </div>
        ) : (
          <button
            onClick={handleAccept}
            disabled={isAccepting}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isAccepting ? "Aceptando..." : "Aceptar Invitación"}
          </button>
        )}
      </div>
    </div>
  );
}
















