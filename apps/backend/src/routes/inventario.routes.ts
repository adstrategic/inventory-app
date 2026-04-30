// src/routes/inventario.routes.ts
import { Router } from "express";
import proveedoresRoutes from "../api/proveedores/proveedores.routes.js";
import productosRoutes from "../api/productos/productos.routes.js";
import gruposRoutes from "../api/grupos/grupos.routes.js";
import clientesRoutes from "../api/clientes/clientes.routes.js";
import unidadesRoutes from "../api/unidades/unidades.routes.js";
import geographyRoutes from "../api/locations/locations.routes.js";
import almacenesRoutes from "../api/almacenes/almacenes.routes.js";
import tmovkarRoutes from "../api/tmovkar/tmovkar.routes.js";
import movkarRoutes from "../api/movkar/movkar.routes.js";
import kardexRoutes from "../api/kardex/kardex.routes.js";
import dispatchOrdersRoutes from "../api/dispatch-order/dispatch-order.routes.js";
import vendedoresRoutes from "../api/vendedores/vendedores.routes.js";
import reservationsRoutes from "../api/reservations/reservations.routes.js";
import documentsRoutes from "../api/documents/documents.routes.js";
import saldosFacturasRoutes from "../api/saldos-facturas/saldos-facturas.routes.js";
import banksRoutes from "../api/banks/banks.routes.js";
import facturaRoutes from "../api/factura/factura.routes.js";
import movCXCRoutes from "../api/mov-cxc/mov-cxc.routes.js";
import dashboardRoutes from "../api/dashboard/dashboard.routes.js";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../core/db.js";

const router: Router = Router();

// Subrutas de inventario

router.use("/grupos", gruposRoutes);
router.use("/unidades", unidadesRoutes);
router.use("/almacenes", almacenesRoutes);
router.use("/saldos-facturas", saldosFacturasRoutes);
router.use("/banks", banksRoutes);
router.use("/facturas", facturaRoutes);
router.use("/mov-cxc", movCXCRoutes);
router.use("/documents", documentsRoutes);

// TODO: Cambiar todos los protect de abajo con su respectivo resource, scope, policy y permission y usar keycloak.enfocer
router.use("/kardex", kardexRoutes);
router.use("/proveedores", proveedoresRoutes);
router.use("/productos", productosRoutes);
router.use("/clientes", clientesRoutes);
router.use("/vendedores", vendedoresRoutes);
router.use("/geography", geographyRoutes);
router.use("/dispatch-orders", dispatchOrdersRoutes);
router.use("/tmovkar", tmovkarRoutes);
router.use("/movkar", movkarRoutes);
router.use("/reservations", reservationsRoutes);
router.use("/dashboard", dashboardRoutes);

// GET /api/inventario/proveedores/search/ciudades - Buscar ciudades para autocompletado
router.get("/search/ciudades", async (req, res) => {
  try {
    const { search } = req.query;

    const where: Prisma.CiudadWhereInput = {};

    if (search) {
      where.nombre = {
        contains: String(search),
        mode: "insensitive",
      };
    }

    const ciudades = await prisma.ciudad.findMany({
      where,
      include: {
        estado: {
          include: {
            pais: true,
          },
        },
      },
      take: 10,
      orderBy: { nombre: "asc" },
    });

    res.status(200).json({
      data: ciudades,
      pagination: {
        page: 1,
        limit: 10,
        totalItems: ciudades.length,
        totalPages: Math.ceil(ciudades.length / 10),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Ruta base de inventario
router.get("/", (req, res) => {
  res.json({
    message: "API de Inventario SICOM",
    modules: [
      "proveedores",
      "clientes",
      "productos",
      "kardex",
      "tmovkar",
      "movkar",
      "dispatch-orders",
    ],
    version: "1.0.0",
  });
});

export default router;
