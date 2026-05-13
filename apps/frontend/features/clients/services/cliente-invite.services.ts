import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";

export interface CrearClienteInvitePayload {
  invitedEmail: string;
  expiresInDays?: number;
  defaultCVendedorVId: number;
  defaultCDiasParaVencerFactura?: number;
  defaultCRecordatorioPostVencido?: number;
  defaultCCupoAutorizado?: number;
  defaultCAbonos?: number;
}

export interface CrearClienteInviteResponse {
  inviteUrl: string;
  expiresAt: string;
  emailSent: boolean;
}

export async function crearClienteInvite(
  body: CrearClienteInvitePayload,
): Promise<CrearClienteInviteResponse> {
  const response = await apiFetch(
    `${API_BASE_URL}/api/inventario/cliente-invites`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return handleApiResponse<CrearClienteInviteResponse>(response);
}
