import { Prisma } from "@prisma/client";
import { prisma } from "../../server";
import { ListKardexDto, UpdateKardexSettingsDto } from "./kardex.validator";

export const listKardex = async (
  params: ListKardexDto & { organizacionId: string }
) => {
  const {
    page = 1,
    limit = 10,
    search,
    almacenId,
    productoId,
    organizacionId,
  } = params;
  const skip = (page - 1) * limit;

  const where: Prisma.KardexWhereInput = {
    KOrganizacionId: organizacionId,
  };
  if (almacenId) where.KAlmacenId = almacenId;
  if (productoId) where.KInvcaruniId = productoId;

  // TODO: revisar si se debe usar el campo de búsqueda de la tabla invcaruni o el de la tabla kardex
  if (search) {
    // where.invcaruni = {
    //   CKDescripcion: { contains: search, mode: "insensitive" },
    // };
    where.OR = [
      // ...(isNumber ? [{ GNro: searchNumber }] : []),
      {
        KUltimoDetalle: { contains: search, mode: "insensitive" },
        // KUltimoDetalle: { contains: search, mode: "insensitive" },
      },
      {
        invcaruni: {
          CKDescripcion: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.kardex.findMany({
      where,
      include: { invcaruni: true, almacen: true },
      orderBy: { KInvcaruniId: "asc" },
      skip,
      take: limit,
    }),
    prisma.kardex.count({ where }),
  ]);

  return { kardex: items, total };
};

export const getKardexBySequence = async (
  organizacionId: string,
  sequence: number
) => {
  return prisma.kardex.findUnique({
    where: {
      KOrganizacionId_KOrgSecuencia: {
        KOrganizacionId: organizacionId,
        KOrgSecuencia: sequence,
      },
    },
    include: { invcaruni: true, almacen: true },
  });
};

export const updateKardexSettings = async (
  id: number,
  data: UpdateKardexSettingsDto,
  organizacionId: string
) => {
  const actual = await prisma.kardex.findUnique({ where: { KId: id } });
  if (!actual || actual.KOrganizacionId !== organizacionId) {
    throw new Error("Kardex not found or does not belong to the organization.");
  }

  return prisma.kardex.update({
    where: { KId: id },
    data: { ...data },
  });
};
