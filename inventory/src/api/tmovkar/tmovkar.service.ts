import { Prisma } from "@prisma/client";
import { prisma } from "../../server";
import {
  ActualizarTipoMovimientoDto,
  ListTiposMovimientoOptions,
  TipoMovimientoDto,
} from "./tmovkar.validator";

export const listTiposMovimiento = async (
  options: ListTiposMovimientoOptions & { organizacionId: string }
) => {
  const { page, limit, search, organizacionId } = options;
  const skip = (page - 1) * limit;

  const where: Prisma.TmovkarWhereInput = { TOrganizacionId: organizacionId };
  if (search && search.trim()) {
    where.OR = [
      { TDescripcion: { contains: search, mode: "insensitive" } },
      { TAbreviatura: { contains: search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.tmovkar.findMany({
      where,
      skip,
      take: limit,
      orderBy: { TOrgSecuencia: "asc" },
    }),
    prisma.tmovkar.count({ where }),
  ]);

  return { tipos: items, total };
};

export const getTipoMovimientoBySecuencia = async (
  organizacionId: string,
  orgSecuencia: number
) => {
  return prisma.tmovkar.findUnique({
    where: {
      TOrganizacionId_TOrgSecuencia: {
        TOrganizacionId: organizacionId,
        TOrgSecuencia: orgSecuencia,
      },
    },
  });
};

export const createTipoMovimiento = async (
  data: TipoMovimientoDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // Validar duplicado por tipo y clase
    const typeDuplicate = await tx.tmovkar.findUnique({
      where: {
        TOrganizacionId_TTipo_TClase: {
          TOrganizacionId: organizacionId,
          TTipo: data.TTipo,
          TClase: data.TClase,
        },
      },
    });
    if (typeDuplicate)
      throw new Error(
        "There is already a movement type with the same type and class."
      );

    // Regla de negocio básica (CTMOV-0): evitar duplicados por abreviatura dentro de la organización
    const dup = await tx.tmovkar.findFirst({
      where: {
        TOrganizacionId: organizacionId,
        TAbreviatura: data.TAbreviatura,
      },
    });
    if (dup)
      throw new Error("There is already a type with the same abbreviation.");

    // Siguiente secuencia organizacional
    const ultimo = await tx.tmovkar.findFirst({
      where: { TOrganizacionId: organizacionId },
      orderBy: { TOrgSecuencia: "desc" },
    });
    const siguienteSecuencial = (ultimo?.TOrgSecuencia || 0) + 1;

    // Crear
    const created = await tx.tmovkar.create({
      data: {
        ...data,
        TValor: 1,
        TOrganizacionId: organizacionId,
        TOrgSecuencia: siguienteSecuencial,
        usuario,
      },
    });

    return created;
  });
};

export const updateTipoMovimiento = async (
  id: number,
  data: ActualizarTipoMovimientoDto,
  organizacionId: string
) => {
  const actual = await prisma.tmovkar.findUnique({ where: { TId: id } });
  if (!actual || actual.TOrganizacionId !== organizacionId) {
    throw new Error(
      "Movement type not found or does not belong to the organization."
    );
  }

  // Si cambia abreviatura, validar duplicado
  if (data.TAbreviatura && data.TAbreviatura !== actual.TAbreviatura) {
    const dup = await prisma.tmovkar.findFirst({
      where: {
        TOrganizacionId: organizacionId,
        TAbreviatura: data.TAbreviatura,
      },
    });
    if (dup)
      throw new Error(
        "There is already a type with that abbreviation in the organization."
      );
  }

  if (
    (data.TTipo && data.TTipo !== actual.TTipo) ||
    (data.TClase && data.TClase !== actual.TClase)
  ) {
    throw new Error(
      "You cannot change the type of movement or class. You must delete this and create a new one."
    );
  }

  return prisma.tmovkar.update({ where: { TId: id }, data });
};

export const deleteTipoMovimiento = async (
  id: number,
  organizacionId: string
) => {
  const actual = await prisma.tmovkar.findUnique({ where: { TId: id } });
  console.log("Actual:", actual);
  if (!actual || actual.TOrganizacionId !== organizacionId) {
    throw new Error(
      "Movement type not found or does not belong to the organization."
    );
  }

  // Intentar borrar; si hay FK en MOVKAR, Prisma lanzará error (se debe manejar arriba)
  return prisma.tmovkar.delete({ where: { TId: id } });
};
