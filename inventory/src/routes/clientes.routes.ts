// src/routes/clientes.routes.ts
import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../server";

const router = Router();

// Esquemas de validación
const crearClienteSchema = z.object({
  nitCedula: z
    .string()
    .regex(/^\d{7,15}$/, "NIT/ID must have between 7 and 15 digits"),
  razonSocial: z.string().min(1).max(30),
  nombreCliente: z.string().min(1).max(50),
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
  correo1: z.string().email("Invalid main email"),
  correo2: z
    .string()
    .email("Invalid second email")
    .optional()
    .or(z.literal("")),
  diasParaVencerFactura: z.number().int().min(0).max(99).default(30),
  recordatorioPostVencido: z.number().int().min(0).max(99).default(5),
  cupoAutorizado: z.number().int().min(0).default(0),
  vendedorId: z.number().int().positive().optional(),
});

const actualizarClienteSchema = crearClienteSchema.partial();

// GET /api/inventario/clientes/search/ciudades - Buscar ciudades para autocompletado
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

// GET /api/inventario/clientes/search/vendedores - Buscar vendedores para autocompletado
router.get("/search/vendedores", async (req, res) => {
  try {
    const { q } = req.query;

    const where = q
      ? {
          OR: [
            {
              VNombre: {
                contains: String(q),
                mode: "insensitive" as const,
              },
            },
            {
              VApellido: {
                contains: String(q),
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {};

    const vendedores = await prisma.vendedor.findMany({
      where,
      take: 20,
      orderBy: [{ VNombre: "asc" }, { VApellido: "asc" }],
    });

    res.json(
      vendedores.map((vendedor) => ({
        id: vendedor.VId,
        nombre: vendedor.VNombre,
        apellido: vendedor.VApellido,
        correo: vendedor.VCorreo,
        telefono: vendedor.VTelefono,
        label: `${vendedor.VNombre} ${vendedor.VApellido}`,
      }))
    );
  } catch (error) {
    console.error("Error buscando vendedores:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET /api/inventario/clientes - Obtener todos los clientes
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Obtener organizationId del token
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    if (!organizacionId) {
      res.status(403).json({ error: "No se pudo identificar la organización" });
      return;
    }

    const orFilters: Prisma.CLTEMAEWhereInput[] = [
      {
        CRazonSocial: {
          contains: String(search),
          mode: "insensitive" as const,
        },
      },
      {
        CNombreCliente: {
          contains: String(search),
          mode: "insensitive" as const,
        },
      },
      {
        CCorreo1: {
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
      {
        Vendedor: {
          VNombre: {
            contains: String(search),
            mode: "insensitive" as const,
          },
        },
      },
      {
        Vendedor: {
          VApellido: {
            contains: String(search),
            mode: "insensitive" as const,
          },
        },
      },
    ];

    // Solo agrega el filtro de CNitCedula si search es un número válido
    const searchStr = Array.isArray(search) ? search[0] : search;
    if (
      typeof searchStr === "string" &&
      searchStr.trim() !== "" &&
      !isNaN(Number(searchStr))
    ) {
      orFilters.push({
        CNitCedula: BigInt(searchStr),
      });
    }

    const where = {
      organizacionId,
      ...(search && {
        OR: orFilters,
      }),
    };

    const [clientes, total] = await Promise.all([
      prisma.cLTEMAE.findMany({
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
          Vendedor: true,
        },
        orderBy: { CRazonSocial: "asc" },
        skip,
        take: Number(limit),
      }),
      prisma.cLTEMAE.count({ where }),
    ]);

    res.json({
      clientes: clientes.map((cliente) => ({
        id: cliente.id.toString(),
        nitCedula: cliente.CNitCedula.toString(),
        razonSocial: cliente.CRazonSocial,
        nombreCliente: cliente.CNombreCliente,
        direccion: cliente.CDireccion,
        telefono: cliente.CTelefono.toString(),
        correo1: cliente.CCorreo1,
        correo2: cliente.CCorreo2,
        diasParaVencerFactura: Number(cliente.CDiasParaVencerFactura),
        recordatorioPostVencido: Number(cliente.CRecordatorioPostVencido),
        fechaIngreso: cliente.CFechaIngreso,
        cupoAutorizado: cliente.CCupoAutorizado,
        abonos: cliente.CAbonos,
        ciudad: {
          id: cliente.Ciudad.id,
          nombre: cliente.Ciudad.nombre,
          estado: cliente.Ciudad.estado.nombre,
          pais: cliente.Ciudad.estado.pais.nombre,
        },
        vendedor: cliente.Vendedor
          ? {
              id: cliente.Vendedor.VId,
              nombre: cliente.Vendedor.VNombre,
              apellido: cliente.Vendedor.VApellido,
              nombreCompleto: `${cliente.Vendedor.VNombre} ${cliente.Vendedor.VApellido}`,
              correo: cliente.Vendedor.VCorreo,
              telefono: cliente.Vendedor.VTelefono,
            }
          : null,
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error obteniendo clientes:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET /api/inventario/clientes/:id - Obtener cliente por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.organizationId;

    const cliente = await prisma.cLTEMAE.findFirst({
      where: {
        id: Number(id),
        organizacionId: organizationId,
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
        Vendedor: true,
        pedidos: {
          take: 10,
          orderBy: { PGFecha: "desc" },
          include: {
            _count: {
              select: { detalles: true },
            },
          },
        },
        facturas: {
          take: 10,
          orderBy: { FGFechaEntrega: "desc" },
          include: {
            _count: {
              select: { detalles: true },
            },
          },
        },
      },
    });

    if (!cliente) {
      res.status(404).json({ error: "Cliente no encontrado" });
      return;
    }

    res.json({
      id: cliente.id.toString(),
      nitCedula: cliente.CNitCedula.toString(),
      razonSocial: cliente.CRazonSocial,
      nombreCliente: cliente.CNombreCliente,
      direccion: cliente.CDireccion,
      telefono: cliente.CTelefono.toString(),
      correo1: cliente.CCorreo1,
      correo2: cliente.CCorreo2,
      diasParaVencerFactura: Number(cliente.CDiasParaVencerFactura),
      recordatorioPostVencido: Number(cliente.CRecordatorioPostVencido),
      fechaIngreso: cliente.CFechaIngreso,
      cupoAutorizado: cliente.CCupoAutorizado,
      abonos: cliente.CAbonos,
      ciudad: {
        id: cliente.Ciudad.id,
        nombre: cliente.Ciudad.nombre,
        estado: cliente.Ciudad.estado.nombre,
        pais: cliente.Ciudad.estado.pais.nombre,
      },
      vendedor: cliente.Vendedor
        ? {
            id: cliente.Vendedor.VId,
            nombre: cliente.Vendedor.VNombre,
            apellido: cliente.Vendedor.VApellido,
            nombreCompleto: `${cliente.Vendedor.VNombre} ${cliente.Vendedor.VApellido}`,
            correo: cliente.Vendedor.VCorreo,
            telefono: cliente.Vendedor.VTelefono,
          }
        : null,
      estadisticas: {
        totalPedidos: cliente.pedidos.length,
        totalFacturas: cliente.facturas.length,
        cupoDisponible: cliente.CCupoAutorizado - cliente.CAbonos,
      },
      pedidosRecientes: cliente.pedidos.map((pedido) => ({
        id: pedido.PGNro,
        fecha: pedido.PGFecha,
        totalItems: pedido._count.detalles,
        valor: Number(pedido.PGVrMercancia),
        estado: pedido.PGAprobado,
      })),
      facturasRecientes: cliente.facturas.map((factura) => ({
        id: factura.FGNro,
        fecha: factura.FGFechaEntrega,
        totalItems: factura._count.detalles,
        // valor: Number(factura.FGVrMercancia),
        estado: factura.FGAprobado,
      })),
    });
  } catch (error) {
    console.error("Error obteniendo cliente:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// POST /api/inventario/clientes - Crear nuevo cliente
router.post("/", async (req, res) => {
  try {
    const validatedData = crearClienteSchema.parse(req.body);
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    if (!organizacionId) {
      res.status(403).json({ error: "No se pudo identificar la organización" });
      return;
    }

    // Verificar que la ciudad existe
    const ciudad = await prisma.ciudad.findUnique({
      where: { id: validatedData.ciudadId },
    });

    if (!ciudad) {
      res.status(400).json({ error: "Ciudad no encontrada" });
      return;
    }

    // Verificar que el vendedor existe (si se proporciona)
    if (validatedData.vendedorId) {
      const vendedor = await prisma.vendedor.findUnique({
        where: { VId: validatedData.vendedorId },
      });

      if (!vendedor) {
        res.status(400).json({ error: "Vendedor no encontrado" });
        return;
      }
    }

    // Verificar que el NIT/Cédula no existe ya en la organización
    const clienteExistente = await prisma.cLTEMAE.findFirst({
      where: {
        CNitCedula: BigInt(validatedData.nitCedula),
        organizacionId,
      },
    });

    if (clienteExistente) {
      res.status(400).json({
        error: "Ya existe un cliente con este NIT/Cédula en la organización",
      });
      return;
    }

    const nuevoCliente = await prisma.cLTEMAE.create({
      data: {
        CNitCedula: BigInt(validatedData.nitCedula),
        CRazonSocial: validatedData.razonSocial,
        CNombreCliente: validatedData.nombreCliente,
        CDireccion: validatedData.direccion,
        ciudadId: validatedData.ciudadId,
        CTelefono: validatedData.telefono,
        CCorreo1: validatedData.correo1,
        CCorreo2: validatedData.correo2 || "",
        CDiasParaVencerFactura: validatedData.diasParaVencerFactura,
        CRecordatorioPostVencido: validatedData.recordatorioPostVencido,
        CCupoAutorizado: validatedData.cupoAutorizado,
        CFechaIngreso: new Date(),
        CAbonos: 0,
        organizacionId,
        usuario: req.user?.email || "sistema",
        CVendedorVId: validatedData.vendedorId,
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
        Vendedor: true,
      },
    });

    res.status(201).json({
      id: nuevoCliente.id.toString(),
      nitCedula: nuevoCliente.CNitCedula.toString(),
      razonSocial: nuevoCliente.CRazonSocial,
      nombreCliente: nuevoCliente.CNombreCliente,
      direccion: nuevoCliente.CDireccion,
      telefono: nuevoCliente.CTelefono.toString(),
      correo1: nuevoCliente.CCorreo1,
      correo2: nuevoCliente.CCorreo2,
      diasParaVencerFactura: Number(nuevoCliente.CDiasParaVencerFactura),
      recordatorioPostVencido: Number(nuevoCliente.CRecordatorioPostVencido),
      fechaIngreso: nuevoCliente.CFechaIngreso,
      cupoAutorizado: nuevoCliente.CCupoAutorizado,
      abonos: nuevoCliente.CAbonos,
      ciudad: {
        id: nuevoCliente.Ciudad.id,
        nombre: nuevoCliente.Ciudad.nombre,
        estado: nuevoCliente.Ciudad.estado.nombre,
        pais: nuevoCliente.Ciudad.estado.pais.nombre,
      },
      vendedor: nuevoCliente.Vendedor
        ? {
            id: nuevoCliente.Vendedor.VId,
            nombre: nuevoCliente.Vendedor.VNombre,
            apellido: nuevoCliente.Vendedor.VApellido,
            nombreCompleto: `${nuevoCliente.Vendedor.VNombre} ${nuevoCliente.Vendedor.VApellido}`,
            correo: nuevoCliente.Vendedor.VCorreo,
            telefono: nuevoCliente.Vendedor.VTelefono,
          }
        : null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Datos inválidos", details: error.errors });
      return;
    }
    console.error("Error creando cliente:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// PUT /api/inventario/clientes/:id - Actualizar cliente
router.put("/:id", async (req, res) => {
  console.log("Ejecutado");

  try {
    const { id } = req.params;
    const validatedData = actualizarClienteSchema.parse(req.body);
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    // Verificar que el cliente existe y pertenece a la organización
    const clienteExistente = await prisma.cLTEMAE.findFirst({
      where: {
        id: Number(id),
        organizacionId,
      },
    });

    if (!clienteExistente) {
      res.status(404).json({ error: "Cliente no encontrado" });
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

    // Si se actualiza el vendedor, verificar que existe
    if (validatedData.vendedorId) {
      const vendedor = await prisma.vendedor.findUnique({
        where: { VId: validatedData.vendedorId },
      });

      if (!vendedor) {
        res.status(400).json({ error: "Vendedor no encontrado" });
        return;
      }
    }

    // Si se actualiza el NIT/Cédula, verificar que no existe otro cliente con el mismo
    if (
      validatedData.nitCedula &&
      validatedData.nitCedula !== clienteExistente.CNitCedula.toString()
    ) {
      const clienteConMismoNit = await prisma.cLTEMAE.findFirst({
        where: {
          CNitCedula: BigInt(validatedData.nitCedula),
          organizacionId,
          id: { not: Number(id) },
        },
      });

      if (clienteConMismoNit) {
        res.status(400).json({
          error:
            "Ya existe otro cliente con este NIT/Cédula en la organización",
        });
        return;
      }
    }

    const clienteActualizado = await prisma.cLTEMAE.update({
      where: { id: Number(id) },
      data: {
        ...(validatedData.nitCedula && {
          CNitCedula: BigInt(validatedData.nitCedula),
        }),
        ...(validatedData.razonSocial && {
          CRazonSocial: validatedData.razonSocial,
        }),
        ...(validatedData.nombreCliente && {
          CNombreCliente: validatedData.nombreCliente,
        }),
        ...(validatedData.direccion && {
          CDireccion: validatedData.direccion,
        }),
        ...(validatedData.ciudadId && { ciudadId: validatedData.ciudadId }),
        ...(validatedData.telefono && {
          CTelefono: validatedData.telefono,
        }),
        ...(validatedData.correo1 && {
          CCorreo1: validatedData.correo1,
        }),
        ...(validatedData.correo2 !== undefined && {
          CCorreo2: validatedData.correo2,
        }),
        ...(validatedData.diasParaVencerFactura !== undefined && {
          CDiasParaVencerFactura: validatedData.diasParaVencerFactura,
        }),
        ...(validatedData.recordatorioPostVencido !== undefined && {
          CRecordatorioPostVencido: validatedData.recordatorioPostVencido,
        }),
        ...(validatedData.cupoAutorizado !== undefined && {
          CCupoAutorizado: validatedData.cupoAutorizado,
        }),
        ...(validatedData.vendedorId !== undefined && {
          CVendedorVId: validatedData.vendedorId,
        }),
        usuario: req.user?.email || "sistema",
        creadoOModificado: new Date(),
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
        Vendedor: true,
      },
    });

    res.json({
      id: clienteActualizado.id.toString(),
      nitCedula: clienteActualizado.CNitCedula.toString(),
      razonSocial: clienteActualizado.CRazonSocial,
      nombreCliente: clienteActualizado.CNombreCliente,
      direccion: clienteActualizado.CDireccion,
      telefono: clienteActualizado.CTelefono.toString(),
      correo1: clienteActualizado.CCorreo1,
      correo2: clienteActualizado.CCorreo2,
      diasParaVencerFactura: Number(clienteActualizado.CDiasParaVencerFactura),
      recordatorioPostVencido: Number(
        clienteActualizado.CRecordatorioPostVencido
      ),
      fechaIngreso: clienteActualizado.CFechaIngreso,
      cupoAutorizado: clienteActualizado.CCupoAutorizado,
      abonos: clienteActualizado.CAbonos,
      ciudad: {
        id: clienteActualizado.Ciudad.id,
        nombre: clienteActualizado.Ciudad.nombre,
        estado: clienteActualizado.Ciudad.estado.nombre,
        pais: clienteActualizado.Ciudad.estado.pais.nombre,
      },
      vendedor: clienteActualizado.Vendedor
        ? {
            id: clienteActualizado.Vendedor.VId,
            nombre: clienteActualizado.Vendedor.VNombre,
            apellido: clienteActualizado.Vendedor.VApellido,
            nombreCompleto: `${clienteActualizado.Vendedor.VNombre} ${clienteActualizado.Vendedor.VApellido}`,
            correo: clienteActualizado.Vendedor.VCorreo,
            telefono: clienteActualizado.Vendedor.VTelefono,
          }
        : null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Datos inválidos", details: error.errors });
      return;
    }
    console.error("Error actualizando cliente:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// DELETE /api/inventario/clientes/:id - Eliminar cliente
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.organizationId;

    // Verificar que el cliente existe y pertenece a la organización
    const clienteExistente = await prisma.cLTEMAE.findFirst({
      where: {
        id: Number(id),
        organizacionId: organizationId,
      },
      include: {
        pedidos: true,
        facturas: true,
        remisiones: true,
      },
    });

    if (!clienteExistente) {
      res.status(404).json({ error: "Cliente no encontrado" });
      return;
    }

    // Verificar si tiene transacciones asociadas
    const tieneTransacciones =
      clienteExistente.pedidos.length > 0 ||
      clienteExistente.facturas.length > 0 ||
      clienteExistente.remisiones.length > 0;

    if (tieneTransacciones) {
      res.status(400).json({
        error:
          "No se puede eliminar el cliente porque tiene transacciones asociadas (pedidos, facturas o remisiones)",
      });
      return;
    }

    await prisma.cLTEMAE.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Cliente eliminado exitosamente" });
  } catch (error) {
    console.error("Error eliminando cliente:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

export default router;
