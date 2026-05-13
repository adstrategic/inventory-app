import { z } from "zod";

/**
 * `defaultsJson` shape when `RegistroInvitacion.modulo === CLIENTE`.
 * Merged with the public POST body on self-registration submit.
 */
export const clienteInviteDefaultsJsonSchema = z.object({
  defaultCVendedorVId: z.number().int().positive().nullable().optional(),
  defaultCDiasParaVencerFactura: z.coerce.number().int().min(0).max(99).default(30),
  defaultCRecordatorioPostVencido: z.coerce.number().int().min(0).max(99).default(0),
  defaultCCupoAutorizado: z.coerce.number().int().min(0).default(0),
  defaultCAbonos: z.coerce.number().int().min(0).default(0),
});

export type ClienteInviteDefaultsJson = z.infer<
  typeof clienteInviteDefaultsJsonSchema
>;

export function parseClienteInviteDefaultsJson(
  json: unknown,
): ClienteInviteDefaultsJson {
  const parsed = clienteInviteDefaultsJsonSchema.safeParse(json ?? {});
  if (!parsed.success) {
    throw new Error("Invalid invite defaults for CLIENTE module");
  }
  return parsed.data;
}

/** Build JSON for Prisma from staff invite DTO (client module). */
export function buildClienteDefaultsJson(input: {
  defaultCVendedorVId?: number | null;
  defaultCDiasParaVencerFactura?: number;
  defaultCRecordatorioPostVencido?: number;
  defaultCCupoAutorizado?: number;
  defaultCAbonos?: number;
}): Record<string, unknown> {
  return {
    defaultCVendedorVId: input.defaultCVendedorVId ?? null,
    defaultCDiasParaVencerFactura: input.defaultCDiasParaVencerFactura ?? 30,
    defaultCRecordatorioPostVencido:
      input.defaultCRecordatorioPostVencido ?? 0,
    defaultCCupoAutorizado: input.defaultCCupoAutorizado ?? 0,
    defaultCAbonos: input.defaultCAbonos ?? 0,
  };
}
