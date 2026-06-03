import { prisma } from "../../core/db.js";
import { Prisma } from "../../generated/prisma/client.js";
import { createClienteWithinTransaction } from "../clientes/clientes.service.js";
import { searchCiudades } from "../locations/locations.service.js";
import type { CrearClienteDto } from "../clientes/clientes.validator.js";
import { hashInviteToken, generateInviteToken } from "../registro-invite/token.util.js";
import {
  assertInviteModulo,
  RegistroInvitacionModulo,
} from "../registro-invite/registro-invite.service.js";
import { PublicInviteError } from "../registro-invite/public-invite-error.js";
import {
  buildClienteDefaultsJson,
  parseClienteInviteDefaultsJson,
} from "../registro-invite/defaults/cliente-defaults.js";
import type {
  CrearClienteInviteDto,
  PublicRegistrarClienteBody,
} from "./cliente-invite.validator.js";

const USUARIO_SELF_REG = "client-self-registration";

export { PublicInviteError } from "../registro-invite/public-invite-error.js";

function truncateUsuario(s: string, max = 100): string {
  return s.length <= max ? s : s.slice(0, max);
}

export async function createClienteInvite(
  organizationId: string,
  createdByUsuario: string,
  dto: CrearClienteInviteDto,
): Promise<{ rawToken: string; inviteId: string; expiresAt: Date }> {
  const rawToken = generateInviteToken();
  const tokenHash = hashInviteToken(rawToken);
  const expiresInDays = dto.expiresInDays ?? 14;
  const expiresAt = new Date(
    Date.now() + expiresInDays * 24 * 60 * 60 * 1000,
  );

  const vendedor = await prisma.vendedor.findUnique({
    where: { VId: dto.defaultCVendedorVId },
  });
  if (!vendedor || vendedor.VOrganizationId !== organizationId) {
    throw new Error("Vendor not found or does not belong to organization");
  }

  const defaultsJson = buildClienteDefaultsJson({
    defaultCVendedorVId: dto.defaultCVendedorVId,
    defaultCDiasParaVencerFactura: dto.defaultCDiasParaVencerFactura,
    defaultCRecordatorioPostVencido: dto.defaultCRecordatorioPostVencido,
    defaultCCupoAutorizado: dto.defaultCCupoAutorizado,
    defaultCAbonos: dto.defaultCAbonos,
  }) as Prisma.InputJsonValue;

  const row = await prisma.registroInvitacion.create({
    data: {
      tokenHash,
      organizationId,
      modulo: RegistroInvitacionModulo.CLIENTE,
      expiresAt,
      createdByUsuario: truncateUsuario(createdByUsuario, 100),
      invitedEmail: dto.invitedEmail,
      defaultsJson,
    },
  });

  return { rawToken, inviteId: row.id, expiresAt: row.expiresAt };
}

export async function getInviteMetadataByRawToken(rawToken: string) {
  const tokenHash = hashInviteToken(rawToken);
  const invite = await prisma.registroInvitacion.findUnique({
    where: { tokenHash },
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  if (!invite) {
    throw new PublicInviteError(404, "NOT_FOUND", "Invite not found");
  }
  assertInviteModulo(invite, RegistroInvitacionModulo.CLIENTE);
  if (invite.usedAt) {
    throw new PublicInviteError(
      410,
      "INVITE_USED",
      "This registration link has already been used",
    );
  }
  if (invite.expiresAt.getTime() <= Date.now()) {
    throw new PublicInviteError(
      410,
      "INVITE_EXPIRED",
      "This registration link has expired",
    );
  }

  const defaults = parseClienteInviteDefaultsJson(invite.defaultsJson);

  return {
    modulo: invite.modulo,
    organizationName: invite.organization.name,
    expiresAt: invite.expiresAt.toISOString(),
    defaults: {
      defaultCVendedorVId: defaults.defaultCVendedorVId ?? null,
      defaultCDiasParaVencerFactura: defaults.defaultCDiasParaVencerFactura,
      defaultCRecordatorioPostVencido: defaults.defaultCRecordatorioPostVencido,
      defaultCCupoAutorizado: defaults.defaultCCupoAutorizado,
      defaultCAbonos: defaults.defaultCAbonos,
    },
  };
}

export async function searchCiudadesForInviteToken(
  rawToken: string,
  query: string,
) {
  const tokenHash = hashInviteToken(rawToken);
  const invite = await prisma.registroInvitacion.findUnique({
    where: { tokenHash },
    select: {
      organizationId: true,
      usedAt: true,
      expiresAt: true,
      modulo: true,
    },
  });

  if (!invite) {
    throw new PublicInviteError(404, "NOT_FOUND", "Invite not found");
  }
  assertInviteModulo(invite, RegistroInvitacionModulo.CLIENTE);
  if (invite.usedAt) {
    throw new PublicInviteError(
      410,
      "INVITE_USED",
      "This registration link has already been used",
    );
  }
  if (invite.expiresAt.getTime() <= Date.now()) {
    throw new PublicInviteError(
      410,
      "INVITE_EXPIRED",
      "This registration link has expired",
    );
  }

  const ciudades = await searchCiudades(query, invite.organizationId);
  return ciudades.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    estado: c.estado.nombre,
    pais: c.estado.pais.nombre,
    label: `${c.nombre}, ${c.estado.nombre}, ${c.estado.pais.nombre}`,
  }));
}

export async function submitClienteInviteRegistration(
  rawToken: string,
  body: PublicRegistrarClienteBody,
) {
  const tokenHash = hashInviteToken(rawToken);

  return prisma.$transaction(async (tx) => {
    const invite = await tx.registroInvitacion.findUnique({
      where: { tokenHash },
    });

    if (!invite) {
      throw new PublicInviteError(404, "NOT_FOUND", "Invite not found");
    }
    assertInviteModulo(invite, RegistroInvitacionModulo.CLIENTE);
    if (invite.usedAt) {
      throw new PublicInviteError(
        410,
        "INVITE_USED",
        "This registration link has already been used",
      );
    }
    if (invite.expiresAt.getTime() <= Date.now()) {
      throw new PublicInviteError(
        410,
        "INVITE_EXPIRED",
        "This registration link has expired",
      );
    }

    const defaults = parseClienteInviteDefaultsJson(invite.defaultsJson);

    const crearDto: CrearClienteDto = {
      CCiudadId: body.CCiudadId,
      CVendedorVId: defaults.defaultCVendedorVId ?? null,
      CNitCedula: body.CNitCedula,
      CRazonSocial: body.CRazonSocial,
      CNombreCliente: body.CNombreCliente,
      CDireccion: body.CDireccion,
      CTelefono1: body.CTelefono1,
      CTelefono2: body.CTelefono2,
      CCorreo1: body.CCorreo1,
      CCorreo2: body.CCorreo2,
      CDiasParaVencerFactura: defaults.defaultCDiasParaVencerFactura,
      CRecordatorioPostVencido: defaults.defaultCRecordatorioPostVencido,
      CCupoAutorizado: body.CCupoAutorizado,
      CAbonos: defaults.defaultCAbonos,
      CFechaIngreso: new Date(),
      // Extended optional fields
      CFacturaDireccion: body.CFacturaDireccion ?? null,
      CCuentasPagaNombre: body.CCuentasPagaNombre ?? null,
      CAgenteNombre: body.CAgenteNombre ?? null,
      CAgenteTelefono: body.CAgenteTelefono ?? null,
      CAgenteCorreo: body.CAgenteCorreo ?? null,
      CPacaLicencia: body.CPacaLicencia ?? null,
      CAnosEnNegocio: body.CAnosEnNegocio ?? null,
      CVentasEstimadasMes: body.CVentasEstimadasMes ?? null,
    };

    const cliente = await createClienteWithinTransaction(
      tx,
      crearDto,
      invite.organizationId,
      USUARIO_SELF_REG,
    );

    // Persist bank reference if provided
    if (body.bankRef?.CBRBancoNombre) {
      await tx.clienteBankRef.create({
        data: {
          CBRClienteId: cliente.CId,
          CBROrganizationId: invite.organizationId,
          CBRBancoNombre: body.bankRef.CBRBancoNombre,
          CBRContactoNombre: body.bankRef.CBRContactoNombre ?? null,
          CBRTelefono: body.bankRef.CBRTelefono ?? null,
          CBRNumeroCuenta: body.bankRef.CBRNumeroCuenta ?? null,
          usuario: USUARIO_SELF_REG,
        },
      });
    }

    // Persist trade references if provided (CTROrden = array index + 1)
    if (body.tradeRefs?.length) {
      await tx.clienteTradeRef.createMany({
        data: body.tradeRefs.map((ref, i) => ({
          CTRClienteId: cliente.CId,
          CTROrganizationId: invite.organizationId,
          CTROrden: i + 1,
          CTREmpresa: ref.CTREmpresa,
          CTRContacto: ref.CTRContacto ?? null,
          CTRTelefono: ref.CTRTelefono ?? null,
          CTRCorreo: ref.CTRCorreo ?? null,
          usuario: USUARIO_SELF_REG,
        })),
      });
    }

    await tx.registroInvitacion.update({
      where: { id: invite.id },
      data: { usedAt: new Date() },
    });

    return cliente;
  });
}
