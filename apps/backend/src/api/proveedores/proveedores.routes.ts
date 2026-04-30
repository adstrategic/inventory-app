import { Router } from "express";
import * as controller from "./proveedores.controller.js";
import {
  crearProveedorSchema,
  actualizarProveedorSchema,
  listProveedoresSchema,
  getProveedorBySecuenciaSchema,
  eliminarProveedorSchema,
} from "./proveedores.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/v1/proveedores - Obtener lista paginada de proveedores
router.get(
  "/",
  processRequest({ query: listProveedoresSchema }),
  controller.listProveedoresHandler,
);

// GET /api/v1/proveedores/:id - Obtener un proveedor por su ID (NIT)
router.get(
  "/:secuencia",
  processRequest({ params: getProveedorBySecuenciaSchema }),
  controller.getProveedorBySecuenciaHandler,
);

// POST /api/v1/proveedores - Crear un nuevo proveedor
router.post(
  "/",
  processRequest({ body: crearProveedorSchema }),
  controller.createProveedorHandler,
);

// PUT /api/v1/proveedores/:id - Actualizar un proveedor existente
router.put(
  "/:id",
  processRequest({
    params: actualizarProveedorSchema.params,
    body: actualizarProveedorSchema.body,
  }),
  controller.updateProveedorHandler,
);

// DELETE /api/v1/proveedores/:id - Eliminar un proveedor
router.delete(
  "/:id",
  processRequest({ params: eliminarProveedorSchema }),
  controller.deleteProveedorHandler,
);

export default router;
