import { prisma } from "../../core/db.js";
import { createVendedorWithinTransaction } from "../vendedores/vendedores.service.js";
import type { CrearVendedorDto } from "../vendedores/vendedores.validator.js";
import {
  hashInviteToken,
  generateInviteToken,
} from "../registro-invite/token.util.js";
import {
  assertInviteModulo,
  RegistroInvitacionModulo,
} from "../registro-invite/registro-invite.service.js";
import { PublicInviteError } from "../registro-invite/public-invite-error.js";
import type {
  CrearVendorInviteDto,
  PublicRegistrarVendorBody,
} from "./vendor-invite.validator.js";

const USUARIO_SELF_REG = "vendor-self-registration";

export { PublicInviteError } from "../registro-invite/public-invite-error.js";

function truncateUsuario(s: string, max = 100): string {
  return s.length <= max ? s : s.slice(0, max);
}

export async function createVendorInvite(
  organizationId: string,
  createdByUsuario: string,
  dto: CrearVendorInviteDto,
): Promise<{ rawToken: string; inviteId: string; expiresAt: Date }> {
  const rawToken = generateInviteToken();
  const tokenHash = hashInviteToken(rawToken);
  const expiresInDays = dto.expiresInDays ?? 14;
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

  const row = await prisma.registroInvitacion.create({
    data: {
      tokenHash,
      organizationId,
      modulo: RegistroInvitacionModulo.VENDEDOR,
      expiresAt,
      createdByUsuario: truncateUsuario(createdByUsuario, 100),
      invitedEmail: dto.invitedEmail,
      defaultsJson: {},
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
  assertInviteModulo(invite, RegistroInvitacionModulo.VENDEDOR);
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

  return {
    modulo: invite.modulo,
    organizationName: invite.organization.name,
    expiresAt: invite.expiresAt.toISOString(),
  };
}

export async function submitVendorInviteRegistration(
  rawToken: string,
  body: PublicRegistrarVendorBody,
) {
  const tokenHash = hashInviteToken(rawToken);

  return prisma.$transaction(async (tx) => {
    const invite = await tx.registroInvitacion.findUnique({
      where: { tokenHash },
    });

    if (!invite) {
      throw new PublicInviteError(404, "NOT_FOUND", "Invite not found");
    }
    assertInviteModulo(invite, RegistroInvitacionModulo.VENDEDOR);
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

    const crearDto: CrearVendedorDto = {
      VNombre: body.VNombre,
      VCorreo: body.VCorreo,
      VTelefono: body.VTelefono,
      VNitCedula: body.VNitCedula,
    };

    const vendor = await createVendedorWithinTransaction(
      tx,
      crearDto,
      invite.organizationId,
      USUARIO_SELF_REG,
    );

    await tx.registroInvitacion.update({
      where: { id: invite.id },
      data: { usedAt: new Date() },
    });

    return vendor;
  });
}
