// src/routes/inventario.routes.ts
import { Router } from "express";
import proveedoresRoutes from "../api/proveedores/proveedores.routes";
import productosRoutes from "../api/productos/productos.routes";
import gruposRoutes from "../api/grupos/grupos.routes";
import clientesRoutes from "../api/clientes/clientes.routes";
import unidadesRoutes from "../api/unidades/unidades.routes";
import geographyRoutes from "../api/locations/locations.routes";
import almacenesRoutes from "../api/almacenes/almacenes.routes";
import tmovkarRoutes from "../api/tmovkar/tmovkar.routes";
import movkarRoutes from "../api/movkar/movkar.routes";
import kardexRoutes from "../api/kardex/kardex.routes";
import dispatchOrdersRoutes from "../api/dispatch-order/dispatch-order.routes";
import vendedoresRoutes from "../api/vendedores/vendedores.routes";
import reservationsRoutes from "../api/reservations/reservations.routes";
import documentsRoutes from "../api/documents/documents.routes";
import saldosFacturasRoutes from "../api/saldos-facturas/saldos-facturas.routes";
import banksRoutes from "../api/banks/banks.routes";
import facturaRoutes from "../api/factura/factura.routes";
import movCXCRoutes from "../api/mov-cxc/mov-cxc.routes";
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../core/db";
import { keycloak } from "../config/keycloak";

const router = Router();

// Subrutas de inventario

router.use("/grupos", keycloak.protect("realm:org_admin"), gruposRoutes);
router.use("/unidades", keycloak.protect("realm:org_admin"), unidadesRoutes);
router.use("/almacenes", keycloak.protect("realm:org_admin"), almacenesRoutes);
router.use(
  "/saldos-facturas",
  keycloak.protect("realm:org_admin"),
  saldosFacturasRoutes,
);
router.use("/banks", keycloak.protect("realm:org_admin"), banksRoutes);
router.use("/facturas", keycloak.protect("realm:org_admin"), facturaRoutes);
router.use("/mov-cxc", keycloak.protect("realm:org_admin"), movCXCRoutes);
router.use("/documents", keycloak.protect("realm:org_admin"), documentsRoutes);

// TODO: Cambiar todos los protect de abajo con su respectivo resource, scope, policy y permission y usar keycloak.enfocer
router.use("/kardex", keycloak.protect("realm:org_admin"), kardexRoutes);
router.use(
  "/proveedores",
  keycloak.protect("realm:org_admin"),
  proveedoresRoutes,
);
router.use("/productos", keycloak.protect("realm:org_admin"), productosRoutes);
router.use("/clientes", clientesRoutes);
router.use("/vendedores", vendedoresRoutes);
router.use("/geography", keycloak.protect("realm:org_admin"), geographyRoutes);
router.use("/dispatch-orders", dispatchOrdersRoutes);
router.use("/tmovkar", keycloak.protect("realm:org_admin"), tmovkarRoutes);
router.use("/movkar", keycloak.protect("realm:org_admin"), movkarRoutes);
router.use("/reservations", reservationsRoutes);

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
