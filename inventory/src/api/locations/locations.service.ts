import { PaisDto, EstadoDto, CiudadDto } from "./locations.validator";
import { prisma } from "../../core/db";
import { handlePrismaError } from "../../utils/prismaErrorHandler";

// --- Lógica de Países ---
export const createPais = (data: PaisDto, organizacionId: string) => {
  return prisma.pais.create({ data: { ...data, organizacionId } });
};

export const updatePais = (
  id: number,
  data: Partial<PaisDto>,
  organizacionId: string
) => {
  return prisma.pais.update({ where: { id, organizacionId }, data });
};

export const deletePais = async (id: number, organizacionId: string) => {
  try {
    return await prisma.pais.delete({ where: { id, organizacionId } });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};

// --- Lógica de Estados ---
export const createEstado = (
  data: EstadoDto,
  // paisId: number,
  organizacionId: string
) => {
  // TODO: Validar que el pais exista y sea de la organizacion

  return prisma.estado.create({ data: { ...data, organizacionId } });
};
export const updateEstado = (
  id: number,
  data: Partial<EstadoDto>,
  organizacionId: string
) => {
  return prisma.estado.update({ where: { id, organizacionId }, data });
};
export const deleteEstado = async (id: number, organizacionId: string) => {
  try {
    return await prisma.estado.delete({ where: { id, organizacionId } });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};

// --- Lógica de Ciudades ---
export const createCiudad = (
  data: CiudadDto,
  // estadoId: number,
  organizacionId: string
) => {
  // TODO: Validar que el estado exista y sea de la organizacion

  return prisma.ciudad.create({ data: { ...data, organizacionId } });
};

export const updateCiudad = async (
  id: number,
  data: Partial<CiudadDto>,
  organizacionId: string
) => {
  // Actualizar la ciudad solo si es de la organización
  const ciudad = await prisma.ciudad.findUnique({
    where: { id, organizacionId },
  });
  if (!ciudad) {
    throw new Error("La ciudad no existe o no pertenece a la organización.");
  }

  return prisma.ciudad.update({ where: { id, organizacionId }, data });
};

export const deleteCiudad = async (id: number, organizacionId: string) => {
  try {
    return await prisma.ciudad.delete({ where: { id, organizacionId } });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};

// --- Lógica de Búsqueda ---
export const searchCiudades = (query: string, organizacionId: string) => {
  return prisma.ciudad.findMany({
    where: {
      nombre: { contains: query, mode: "insensitive" },
      // Muestra ciudades de la organización O ciudades públicas (sin organización)
      OR: [{ organizacionId }, { organizacionId: null }],
    },
    include: {
      estado: {
        include: { pais: true },
      },
    },
    take: 20,
    orderBy: { nombre: "asc" },
  });
};

// --- Lógica de Búsqueda ---
export const searchEstados = (query: string, organizacionId: string) => {
  const where: any = {
    OR: [
      { organizacionId },
      { organizacionId: null }, // Incluir estados públicos
    ],
  };

  // Solo agregar filtro de búsqueda si hay query
  if (query && query.trim().length > 0) {
    where.nombre = {
      contains: query,
      mode: "insensitive",
    };
  }

  return prisma.estado.findMany({
    where,
    include: {
      pais: true,
    },
    take: 10,
    orderBy: { nombre: "asc" },
  });
};

export const searchPaises = (query: string, organizacionId: string) => {
  const where: any = {
    OR: [
      { organizacionId },
      { organizacionId: null }, // Incluir estados públicos
    ],
  };

  // Solo agregar filtro de búsqueda si hay query
  if (query && query.trim().length > 0) {
    where.nombre = {
      contains: query,
      mode: "insensitive",
    };
  }

  return prisma.pais.findMany({
    where,
    take: 10,
    orderBy: { nombre: "asc" },
  });
};

// --- Lógica de Listado de Ciudades con Relaciones ---
interface ListCiudadesConRelacionesOptions {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}

export const listCiudadesConRelaciones = async (
  options: ListCiudadesConRelacionesOptions
) => {
  const { page, limit, search, organizacionId } = options;
  const skip = (page - 1) * limit;

  // Construir la cláusula WHERE para ciudades que tengan relaciones
  // const where: any = {
  //   AND: [
  //     {
  //       OR: [
  //         { organizacionId },
  //         { organizacionId: null }, // Incluir ciudades públicas
  //       ],
  //     },
  //     {
  //       // Ciudades que MI organización ha activado
  //       organizacionesActivas: {
  //         some: {
  //           organizacionId,
  //         },
  //       },
  //     },
  //   ],
  // };

  // // Agregar búsqueda si se proporciona
  // if (search) {
  //   where.AND.push({
  //     nombre: { contains: search, mode: "insensitive" },
  //   });
  // }

  let where: any;

  if (search && search.trim().length > 0) {
    // CON BÚSQUEDA: Incluir ciudades públicas que coincidan
    where = {
      AND: [
        {
          OR: [
            // Ciudades creadas por MI organización
            { organizacionId },
            // Ciudades que MI organización ha activado (tienen relaciones)
            {
              organizacionesActivas: {
                some: {
                  organizacionId,
                },
              },
            },
            // Ciudades públicas que coincidan con la búsqueda
            {
              AND: [
                { organizacionId: null },
                { nombre: { contains: search, mode: "insensitive" } },
              ],
            },
          ],
        },
        {
          nombre: { contains: search, mode: "insensitive" },
        },
      ],
    };
  } else {
    // SIN BÚSQUEDA: Solo ciudades de la organización y activas
    where = {
      OR: [
        // Ciudades creadas por MI organización
        { organizacionId },
        // Ciudades que MI organización ha activado (tienen relaciones)
        {
          organizacionesActivas: {
            some: {
              organizacionId,
            },
          },
        },
      ],
    };
  }

  // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
  const [ciudades, total] = await prisma.$transaction([
    prisma.ciudad.findMany({
      where,
      skip,
      take: limit,
      orderBy: { nombre: "asc" },
      include: {
        estado: {
          include: {
            pais: true,
          },
        },
      },
    }),
    prisma.ciudad.count({ where }),
  ]);

  return { ciudades, total };
};

/**
 * Verifica si una ciudad tiene relaciones activas para una organización.
 * Si no tiene ninguna, elimina el enlace de la tabla OrganizacionCiudad.
 * @param ciudadId - El ID de la ciudad a verificar.
 * @param organizacionId - El ID de la organización.
 */
export const verificarYDesactivarCiudad = async (
  ciudadId: number,
  organizacionId: string
) => {
  // Contamos las relaciones activas en todas las tablas relevantes
  const [proveedoresCount, clientesCount, pedidosCount, movkarCount] =
    await prisma.$transaction([
      prisma.mproved.count({
        where: { MPCiudadId: ciudadId, MPOrganizacionId: organizacionId },
      }),
      prisma.cltemae.count({
        where: { CCiudadId: ciudadId, COrganizacionId: organizacionId },
      }),
      prisma.pclteg.count({
        where: { PGCiudadId: ciudadId, PGOrganizacionId: organizacionId },
      }),
      // prisma.mOVKAR.count({ where: { ciudadId, organizacionId } }),
      prisma.proved.count({
        where: { PCiudadId: ciudadId, POrganizacionId: organizacionId },
      }),
      // Añade aquí cualquier otra tabla que tenga relación con Ciudad
    ]);

  const totalRelaciones =
    proveedoresCount + clientesCount + pedidosCount + movkarCount;

  // Si no quedan relaciones, eliminamos el enlace de "ciudad activa"
  if (totalRelaciones === 0) {
    console.log(
      `Desactivando ciudad ${ciudadId} para la organización ${organizacionId}`
    );
    await prisma.organizacionCiudad
      .delete({
        where: {
          organizacionId_ciudadId: {
            organizacionId,
            ciudadId,
          },
        },
        // Usamos un `catch` para ignorar el error si el registro ya no existe
      })
      .catch(() => {});
  }
};
