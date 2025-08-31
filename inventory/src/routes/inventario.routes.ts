// src/routes/inventario.routes.ts
import { Router } from "express";
import proveedoresRoutes from "../api/proveedores/proveedores.routes";
import productosRoutes from "../api/productos/productos.routes";
import gruposRoutes from "../api/grupos/grupos.routes";
// import clientesRoutes from "./clientes.routes";
import { prisma } from "../server";
import unidadesRoutes from "../api/unidades/unidades.routes";
import geographyRoutes from "../api/locations/locations.routes";
import almacenesRoutes from "../api/almacenes/almacenes.routes";
import tmovkarRoutes from "../api/tmovkar/tmovkar.routes";
import movkarRoutes from "../api/movkar/movkar.routes";
import kardexRoutes from "../api/kardex/kardex.routes";

const router = Router();

// Subrutas de inventario
router.use("/proveedores", proveedoresRoutes);
// router.use("/clientes", clientesRoutes);
router.use("/productos", productosRoutes);
router.use("/grupos", gruposRoutes);
router.use("/unidades", unidadesRoutes);
router.use("/almacenes", almacenesRoutes);
router.use("/tmovkar", tmovkarRoutes);
router.use("/movkar", movkarRoutes);
router.use("/kardex", kardexRoutes);
router.use("/geography", geographyRoutes);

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

// Ruta base de inventario
router.get("/", (req, res) => {
  res.json({
    message: "API de Inventario SICOM",
    modules: ["proveedores", "productos", "kardex", "tmovkar", "movkar"],
    version: "1.0.0",
  });
});

export default router;
