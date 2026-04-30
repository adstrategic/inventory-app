import { Router } from "express";
import * as controller from "./vendedores.controller.js";
import {
  listVendedoresSchema,
  getVendedorBySecuenciaSchema,
  getVendedorByIdSchema,
  crearVendedorSchema,
  actualizarVendedorSchema,
} from "./vendedores.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/inventario/vendedores - Listar todos los vendedores
router.get(
  "/",
  processRequest({ query: listVendedoresSchema }),
  controller.listVendedoresHandler,
);

// GET /api/inventario/vendedores/:secuencia - Obtener un vendedor por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getVendedorBySecuenciaSchema }),
  controller.getVendedorBySecuenciaHandler,
);

// POST /api/inventario/vendedores - Crear un nuevo vendedor
router.post(
  "/",
  processRequest({ body: crearVendedorSchema }),
  controller.createVendedorHandler,
);

// PUT /api/inventario/vendedores/:id - Actualizar un vendedor existente
router.patch(
  "/:id",
  processRequest({
    params: getVendedorByIdSchema,
    body: actualizarVendedorSchema,
  }),
  controller.updateVendedorHandler,
);

// DELETE /api/inventario/vendedores/:id - Eliminar un vendedor
router.delete(
  "/:id",
  processRequest({ params: getVendedorByIdSchema }),
  controller.deleteVendedorHandler,
);

export default router;
