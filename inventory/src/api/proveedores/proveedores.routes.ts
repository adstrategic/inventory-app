import { Router } from "express";
import * as controller from "./proveedores.controller";
import { validate } from "../../middleware/validate"; // Middleware de validación
import {
  crearProveedorSchema,
  actualizarProveedorSchema,
  listProveedoresSchema,
} from "./proveedores.validator";

const router = Router();

// GET /api/v1/proveedores - Obtener lista paginada de proveedores
router.get(
  "/",
  validate({ query: listProveedoresSchema }),
  controller.listProveedoresHandler
);

// GET /api/v1/proveedores/:id - Obtener un proveedor por su ID (NIT)
router.get("/:secuencia", controller.getProveedorBySecuenciaHandler);

// POST /api/v1/proveedores - Crear un nuevo proveedor
router.post(
  "/",
  validate({ body: crearProveedorSchema }),
  controller.createProveedorHandler
);

// PUT /api/v1/proveedores/:id - Actualizar un proveedor existente
router.put(
  "/:id",
  validate({ body: actualizarProveedorSchema }),
  controller.updateProveedorHandler
);

// DELETE /api/v1/proveedores/:id - Eliminar un proveedor
router.delete("/:id", controller.deleteProveedorHandler);

export default router;
