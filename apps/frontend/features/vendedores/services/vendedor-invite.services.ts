import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";

export interface CrearVendorInvitePayload {
  invitedEmail: string;
  expiresInDays?: number;
}

export interface CrearVendorInviteResponse {
  inviteUrl: string;
  expiresAt: string;
  emailSent: boolean;
}

export async function crearVendorInvite(
  body: CrearVendorInvitePayload,
): Promise<CrearVendorInviteResponse> {
  const response = await apiFetch(
    `${API_BASE_URL}/api/inventario/vendor-invites`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return handleApiResponse<CrearVendorInviteResponse>(response);
}
