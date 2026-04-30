import { Router } from "express";
import * as controller from "./clientes.controller.js";
import {
  listClientesSchema,
  getClienteBySecuenciaSchema,
  getClienteByIdSchema,
  crearClienteSchema,
  actualizarClienteSchema,
} from "./clientes.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/inventario/clientes - Listar todos los clientes
router.get(
  "/",
  processRequest({ query: listClientesSchema }),
  controller.listClientesHandler,
);

// GET /api/inventario/clientes/:secuencia - Obtener un cliente por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getClienteBySecuenciaSchema }),
  controller.getClienteBySecuenciaHandler,
);

// POST /api/inventario/clientes - Crear un nuevo cliente
router.post(
  "/",
  processRequest({ body: crearClienteSchema }),
  controller.createClienteHandler,
);

// PUT /api/inventario/clientes/:id - Actualizar un cliente existente
router.patch(
  "/:id",
  processRequest({
    params: getClienteByIdSchema,
    body: actualizarClienteSchema,
  }),
  controller.updateClienteHandler,
);

// DELETE /api/inventario/clientes/:id - Eliminar un cliente
router.delete(
  "/:id",
  processRequest({ params: getClienteByIdSchema }),
  controller.deleteClienteHandler,
);

export default router;
