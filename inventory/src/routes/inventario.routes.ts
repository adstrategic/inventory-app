// src/routes/inventario.routes.ts
import { Router } from "express";
import proveedoresRoutes from "./proveedores.routes";
import clientesRoutes from "./clientes.routes";

const router = Router();

// Subrutas de inventario
router.use("/proveedores", proveedoresRoutes);
router.use("/clientes", clientesRoutes);

// Ruta base de inventario
router.get("/", (req, res) => {
  res.json({
    message: "API de Inventario SICOM",
    modules: ["proveedores", "productos", "kardex", "movimientos"],
    version: "1.0.0",
  });
});

export default router;
