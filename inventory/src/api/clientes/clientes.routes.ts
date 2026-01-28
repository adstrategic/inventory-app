import { Router } from "express";
import * as controller from "./clientes.controller";
import {
  listClientesSchema,
  getClienteBySecuenciaSchema,
  getClienteByIdSchema,
  crearClienteSchema,
  actualizarClienteSchema,
} from "./clientes.validator";
import { processRequest } from "zod-express-middleware";
import { keycloak } from "../../config/keycloak";

const router = Router();

// GET /api/inventario/clientes - Listar todos los clientes
router.get(
  "/",
  keycloak.enforcer(["clientes:read"]) as any,
  processRequest({ query: listClientesSchema }),
  controller.listClientesHandler
);

// GET /api/inventario/clientes/:secuencia - Obtener un cliente por su secuencia
router.get(
  "/:secuencia",
  keycloak.enforcer(["clientes:read"]) as any,
  processRequest({ params: getClienteBySecuenciaSchema }),
  controller.getClienteBySecuenciaHandler
);

// POST /api/inventario/clientes - Crear un nuevo cliente
router.post(
  "/",
  keycloak.enforcer(["clientes:create"]) as any,
  processRequest({ body: crearClienteSchema }),
  controller.createClienteHandler
);

// PUT /api/inventario/clientes/:id - Actualizar un cliente existente
router.patch(
  "/:id",
  keycloak.enforcer(["clientes:update"]) as any,
  processRequest({
    params: getClienteByIdSchema,
    body: actualizarClienteSchema,
  }),
  controller.updateClienteHandler
);

// DELETE /api/inventario/clientes/:id - Eliminar un cliente
router.delete(
  "/:id",
  keycloak.enforcer(["clientes:delete"]) as any,
  processRequest({ params: getClienteByIdSchema }),
  controller.deleteClienteHandler
);

export default router;
