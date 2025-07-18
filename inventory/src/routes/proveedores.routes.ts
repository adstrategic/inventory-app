// src/routes/proveedores.routes.ts
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../server";

const router = Router();

// Esquemas de validación
const crearProveedorSchema = z.object({
  descripcion: z.string().min(1).max(40),
  responsable: z.string().min(1).max(30),
  direccion: z.string().min(1).max(30),
  ciudadId: z
    .number({
      required_error: "You need to assign a city",
      invalid_type_error: "You need to assign a city",
    })
    .int()
    .positive("The selected city isn't valid"),
  telefono: z
    .string()
    .regex(/^\d{7,11}$/, "Phone number must have between 7 and 11 digits"),
  nro: z.string().min(1).max(13),
  correo: z.string().email(),
  retencion: z.string().max(2).optional().default(""),
});

const actualizarProveedorSchema = crearProveedorSchema.partial();

// GET /api/inventario/proveedores/search/ciudades - Buscar ciudades para autocompletado
router.get("/search/ciudades", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || String(q).length < 2) {
      res.json([]);
      return;
    }

    const ciudades = await prisma.ciudad.findMany({
      where: {
        nombre: {
          contains: String(q),
          mode: "insensitive",
        },
      },
      include: {
        estado: {
          include: {
            pais: true,
          },
        },
      },
      take: 20,
      orderBy: { nombre: "asc" },
    });

    res.json(
      ciudades.map((ciudad) => ({
        id: ciudad.id,
        nombre: ciudad.nombre,
        estado: ciudad.estado.nombre,
        pais: ciudad.estado.pais.nombre,
        label: `${ciudad.nombre}, ${ciudad.estado.nombre}, ${ciudad.estado.pais.nombre}`,
      }))
    );
  } catch (error) {
    console.error("Error buscando ciudades:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET /api/inventario/proveedores - Obtener todos los proveedores
router.get("/", async (req, res) => {
  console.log("Funcionando");

  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = search
      ? {
          organizacionId: (
            Object.values(req.organizationId)[0] as { id: string }
          ).id,
          OR: [
            {
              MPDescripcion: {
                contains: String(search),
                mode: "insensitive" as const,
              },
            },
            {
              MPResponsable: {
                contains: String(search),
                mode: "insensitive" as const,
              },
            },
            {
              Ciudad: {
                nombre: {
                  contains: String(search),
                  mode: "insensitive" as const,
                },
              },
            },
          ],
        }
      : {};

    const [proveedores, total] = await Promise.all([
      prisma.mPROVED.findMany({
        // where,
        where,
        include: {
          Ciudad: {
            include: {
              estado: {
                include: {
                  pais: true,
                },
              },
            },
          },
        },
        orderBy: { MPDescripcion: "asc" },
        skip,
        take: Number(limit),
      }),
      prisma.mPROVED.count({ where }),
    ]);

    res.json({
      proveedores: proveedores.map((proveedor) => ({
        id: proveedor.MPNro.toString(),
        descripcion: proveedor.MPDescripcion,
        responsable: proveedor.MPResponsable,
        direccion: proveedor.MPDireccion,
        telefono: proveedor.MPTelefono.toString(),
        correo: proveedor.MPCorreo,
        retencion: proveedor.MPRetencion,
        nro: proveedor.MPNro,
        // fechaIngreso: proveedor.MPFechaIngreso,
        // acumMes: proveedor.MPAcumMes,
        // acumAno: proveedor.MPAcumAno,
        ciudad: {
          id: proveedor.Ciudad.id,
          nombre: proveedor.Ciudad.nombre,
          estado: proveedor.Ciudad.estado.nombre,
          pais: proveedor.Ciudad.estado.pais.nombre,
        },
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error obteniendo proveedores:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET /api/inventario/proveedores/:id - Obtener proveedor por ID
router.get("/:id", async (req, res) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { id } = req.params;

    const proveedor = await prisma.mPROVED.findUnique({
      where: {
        MPNro_organizacionId: {
          MPNro: id,
          organizacionId: organizacionId,
        },
      },
      include: {
        Ciudad: {
          include: {
            estado: {
              include: {
                pais: true,
              },
            },
          },
        },
        PAProvee: {
          include: {
            kardex: {
              include: {
                INVCaruni: true,
              },
            },
          },
          // orderBy: { fechaPedido: "desc" },
          take: 10, // Últimos 10 pedidos
        },
      },
    });

    if (!proveedor) {
      res.status(404).json({ error: "Proveedor no encontrado" });
      return;
    }

    res.json({
      id: proveedor.MPNro.toString(),
      descripcion: proveedor.MPDescripcion,
      responsable: proveedor.MPResponsable,
      direccion: proveedor.MPDireccion,
      telefono: proveedor.MPTelefono.toString(),
      correo: proveedor.MPCorreo,
      retencion: proveedor.MPRetencion,
      // fechaIngreso: proveedor.MPFechaIngreso,
      // acumMes: proveedor.MPAcumMes,
      // acumAno: proveedor.MPAcumAno,
      ciudad: {
        id: proveedor.Ciudad.id,
        nombre: proveedor.Ciudad.nombre,
        estado: proveedor.Ciudad.estado.nombre,
        pais: proveedor.Ciudad.estado.pais.nombre,
      },
      pedidosRecientes: proveedor.PAProvee.map((pedido) => ({
        // secuencial: pedido.secuencial,
        fechaPedido: pedido.PPFechaPedido,
        cantidadPedida: pedido.PPCantidadPedida,
        valorUnitario: pedido.PPValorUnitario,
        producto: {
          descripcion: pedido.kardex.INVCaruni.CKDescripcion,
          referencia: pedido.kardex.INVCaruni.CKReferencia,
        },
      })),
    });
  } catch (error) {
    console.error("Error obteniendo proveedor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// POST /api/inventario/proveedores - Crear nuevo proveedor
router.post("/", async (req, res) => {
  try {
    const validatedData = crearProveedorSchema.parse(req.body);

    // Verificar que la ciudad existe
    const ciudad = await prisma.ciudad.findUnique({
      where: { id: validatedData.ciudadId },
    });

    if (!ciudad) {
      res.status(400).json({ error: "Ciudad no encontrada" });
      return;
    }

    const nuevoProveedor = await prisma.mPROVED.create({
      data: {
        MPDescripcion: validatedData.descripcion,
        MPResponsable: validatedData.responsable,
        MPDireccion: validatedData.direccion,
        ciudadId: validatedData.ciudadId,
        MPTelefono: validatedData.telefono,
        MPRetencion: validatedData.retencion,
        MPNro: validatedData.nro,
        MPCorreo: validatedData.correo,
        organizacionId: (Object.values(req.organizationId)[0] as { id: string })
          .id,
        usuario: req.user?.email,
        // MPFechaIngreso: new Date(),
        // MPAcumMes: 0,
        // MPAcumAno: 0,
      },
      include: {
        Ciudad: {
          include: {
            estado: {
              include: {
                pais: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      id: nuevoProveedor.MPNro.toString(),
      descripcion: nuevoProveedor.MPDescripcion,
      responsable: nuevoProveedor.MPResponsable,
      direccion: nuevoProveedor.MPDireccion,
      telefono: nuevoProveedor.MPTelefono.toString(),
      retencion: nuevoProveedor.MPRetencion,
      correo: nuevoProveedor.MPCorreo,
      // fechaIngreso: nuevoProveedor.MPFechaIngreso,
      // acumMes: nuevoProveedor.MPAcumMes,
      // acumAno: nuevoProveedor.MPAcumAno,
      ciudad: {
        id: nuevoProveedor.ciudadId,
        nombre: ciudad.nombre,
        estado: nuevoProveedor.Ciudad.estado.nombre,
        pais: nuevoProveedor.Ciudad.estado.pais.nombre,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Datos inválidos", details: error.errors });
      return;
    }
    console.error("Error creando proveedor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// PUT /api/inventario/proveedores/:id - Actualizar proveedor
router.put("/:id", async (req, res) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { id } = req.params;
    const validatedData = actualizarProveedorSchema.parse(req.body);

    console.log(validatedData);

    // Verificar que el proveedor existe
    const proveedorExistente = await prisma.mPROVED.findUnique({
      where: {
        MPNro_organizacionId: {
          MPNro: id,
          organizacionId: organizacionId,
        },
      },
    });

    if (!proveedorExistente) {
      res.status(404).json({ error: "Proveedor no encontrado" });
      return;
    }

    // Si se actualiza la ciudad, verificar que existe
    if (validatedData.ciudadId) {
      const ciudad = await prisma.ciudad.findUnique({
        where: { id: validatedData.ciudadId },
      });

      if (!ciudad) {
        res.status(400).json({ error: "Ciudad no encontrada" });
        return;
      }
    }

    const proveedorActualizado = await prisma.mPROVED.update({
      where: {
        MPNro_organizacionId: {
          MPNro: id,
          organizacionId: organizacionId,
        },
      },
      data: {
        ...(validatedData.descripcion && {
          MPDescripcion: validatedData.descripcion,
        }),
        ...(validatedData.responsable && {
          MPResponsable: validatedData.responsable,
        }),
        ...(validatedData.direccion && {
          MPDireccion: validatedData.direccion,
        }),
        ...(validatedData.ciudadId && { ciudadId: validatedData.ciudadId }),
        ...(validatedData.telefono && {
          MPTelefono: validatedData.telefono,
        }),
        ...(validatedData.correo && {
          MPCorreo: validatedData.correo,
        }),
        ...(validatedData.retencion !== undefined && {
          MPRetencion: validatedData.retencion,
        }),
      },
      include: {
        Ciudad: {
          include: {
            estado: {
              include: {
                pais: true,
              },
            },
          },
        },
      },
    });

    console.log(proveedorActualizado);

    res.json({
      id: proveedorActualizado.MPNro.toString(),
      descripcion: proveedorActualizado.MPDescripcion,
      responsable: proveedorActualizado.MPResponsable,
      direccion: proveedorActualizado.MPDireccion,
      telefono: proveedorActualizado.MPTelefono.toString(),
      retencion: proveedorActualizado.MPRetencion,
      // fechaIngreso: proveedorActualizado.MPFechaIngreso,
      // acumMes: proveedorActualizado.MPAcumMes,
      // acumAno: proveedorActualizado.MPAcumAno,
      ciudad: {
        id: proveedorActualizado.Ciudad.id,
        nombre: proveedorActualizado.Ciudad.nombre,
        estado: proveedorActualizado.Ciudad.estado.nombre,
        pais: proveedorActualizado.Ciudad.estado.pais.nombre,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Datos inválidos", details: error.errors });
      return;
    }
    console.error("Error actualizando proveedor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// DELETE /api/inventario/proveedores/:id - Eliminar proveedor
router.delete("/:id", async (req, res) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { id } = req.params;

    // Verificar que el proveedor existe
    const proveedorExistente = await prisma.mPROVED.findUnique({
      where: {
        MPNro_organizacionId: {
          MPNro: id,
          organizacionId: organizacionId,
        },
      },
      include: {
        PAProvee: true,
      },
    });

    if (!proveedorExistente) {
      res.status(404).json({ error: "Proveedor no encontrado" });
      return;
    }

    // Verificar si tiene pedidos asociados
    if (proveedorExistente.PAProvee.length > 0) {
      res.status(400).json({
        error:
          "No se puede eliminar el proveedor porque tiene pedidos asociados",
      });
      return;
    }

    await prisma.mPROVED.delete({
      where: {
        MPNro_organizacionId: {
          MPNro: id,
          organizacionId: organizacionId,
        },
      },
    });

    res.json({ message: "Proveedor eliminado exitosamente" });
  } catch (error) {
    console.error("Error eliminando proveedor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

export default router;
