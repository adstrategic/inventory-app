"use client";

import { Invitation } from "../types/server-types";
import StatusBadge from "./StatusBadge";

interface InvitationsTableProps {
  invitations: Invitation[];
  isLoading: boolean;
  onCancel: (id: string) => void;
}

export function InvitationsTable({
  invitations,
  isLoading,
  onCancel,
}: InvitationsTableProps) {
  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      org_admin: "Administrador",
      warehouse_manager: "Gerente de Bodega",
      admin: "Administrador",
      vendedor: "Vendedor",
      bodeguero: "Bodeguero",
    };
    return labels[role] || role;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Código copiado al portapapeles");
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-gray-500">Cargando...</div>
    );
  }

  if (invitations.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Código
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Expira
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr>
              <td
                colSpan={6}
                className="px-6 py-4 text-center text-gray-500"
              >
                No hay invitaciones
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Código
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Rol
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Expira
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {invitations.map((invitation) => (
            <tr key={invitation.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                    {invitation.code}
                  </code>
                  <button
                    onClick={() => copyToClipboard(invitation.code)}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                    title="Copiar código"
                  >
                    📋
                  </button>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {invitation.email || "-"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {getRoleLabel(invitation.role)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={invitation.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(invitation.expiresAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {invitation.status === "PENDING" && (
                  <button
                    onClick={() => onCancel(invitation.code)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Cancelar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


