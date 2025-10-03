import { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../server";
import { handlePrismaError } from "../../utils/prismaErrorHandler";

interface ListClientesOptions {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}

// Lista todos los clientes con paginación y búsqueda
export const listClientes = async (options: ListClientesOptions) => {
  const { page, limit, search, organizacionId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.CltemaeWhereInput = { COrganizacionId: organizacionId };
  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      ...(isNumber ? [{ CNitCedula: searchNumber }] : []),
      { CRazonSocial: { contains: search, mode: "insensitive" } },
      { CNombreCliente: { contains: search, mode: "insensitive" } },
    ];
  }

  // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
  const [clientesRaw, total] = await prisma.$transaction([
    prisma.cltemae.findMany({
      where,
      skip,
      take: limit,
      orderBy: { COrgSecuencia: "asc" },
      include: {
        ciudad: {
          select: {
            id: true,
            nombre: true,
          },
        },
        vendedor: {
          select: {
            VId: true,
            VNombre: true,
          },
        },
      },
    }),
    prisma.cltemae.count({ where }),
  ]);

  // Convertir BigInt a string para serialización JSON
  const clientes = clientesRaw.map((cliente) => ({
    ...cliente,
    CNitCedula: cliente.CNitCedula.toString(),
    CTelefono1: Number(cliente.CTelefono1),
    CTelefono2: Number(cliente.CTelefono2),
    CDiasParaVencerFactura: Number(cliente.CDiasParaVencerFactura),
    CRecordatorioPostVencido: Number(cliente.CRecordatorioPostVencido),
    CFechaIngreso: cliente.CFechaIngreso.toISOString(),
    creadoOModificado: cliente.creadoOModificado.toISOString(),
  }));

  return { clientes, total };
};
