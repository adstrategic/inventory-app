import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../core/db.js";

export default async function activarCiudad(
  ciudadId: number,
  organizationId: string,
  tx?: Prisma.TransactionClient,
) {
  await (tx || prisma).organizationCiudad.upsert({
    where: {
      organizationId_ciudadId: {
        organizationId,
        ciudadId: ciudadId,
      },
    },
    // Si no existe, crea el enlace
    create: {
      organizationId,
      ciudadId: ciudadId,
    },
    // Si ya existe, no hagas nada
    update: {},
  });
}
