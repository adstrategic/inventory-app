import { Prisma } from "../generated/prisma/client";
import { prisma } from "../core/db";

export default async function activarCiudad(
  ciudadId: number,
  organizacionId: string,
  tx?: Prisma.TransactionClient
) {
  await (tx || prisma).organizacionCiudad.upsert({
    where: {
      organizacionId_ciudadId: {
        organizacionId,
        ciudadId: ciudadId,
      },
    },
    // Si no existe, crea el enlace
    create: {
      organizacionId,
      ciudadId: ciudadId,
    },
    // Si ya existe, no hagas nada
    update: {},
  });
}
