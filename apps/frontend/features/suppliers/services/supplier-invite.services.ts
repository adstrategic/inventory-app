import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";

export interface CrearSupplierInvitePayload {
  invitedEmail: string;
  expiresInDays?: number;
}

export interface CrearSupplierInviteResponse {
  inviteUrl: string;
  expiresAt: string;
  emailSent: boolean;
}

export async function crearSupplierInvite(
  body: CrearSupplierInvitePayload,
): Promise<CrearSupplierInviteResponse> {
  const response = await apiFetch(
    `${API_BASE_URL}/api/inventario/supplier-invites`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return handleApiResponse<CrearSupplierInviteResponse>(response);
}
