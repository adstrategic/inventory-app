import { Router } from "express";
import * as controller from "./vendedores.controller";
import {
  listVendedoresSchema,
  getVendedorBySecuenciaSchema,
  getVendedorByIdSchema,
  crearVendedorSchema,
  actualizarVendedorSchema,
} from "./vendedores.validator";
import { processRequest } from "zod-express-middleware";
import { keycloak } from "../../config/keycloak";

const router = Router();

// GET /api/inventario/vendedores - Listar todos los vendedores
router.get(
  "/",
  keycloak.enforcer(["vendedores:read"]) as any,
  processRequest({ query: listVendedoresSchema }),
  controller.listVendedoresHandler
);

// GET /api/inventario/vendedores/:secuencia - Obtener un vendedor por su secuencia
router.get(
  "/:secuencia",
  keycloak.enforcer(["vendedores:read"]) as any,
  processRequest({ params: getVendedorBySecuenciaSchema }),
  controller.getVendedorBySecuenciaHandler
);

// POST /api/inventario/vendedores - Crear un nuevo vendedor
router.post(
  "/",
  keycloak.enforcer(["vendedores:create"]) as any,
  processRequest({ body: crearVendedorSchema }),
  controller.createVendedorHandler
);

// PUT /api/inventario/vendedores/:id - Actualizar un vendedor existente
router.patch(
  "/:id",
  keycloak.enforcer(["vendedores:update"]) as any,
  processRequest({
    params: getVendedorByIdSchema,
    body: actualizarVendedorSchema,
  }),
  controller.updateVendedorHandler
);

// DELETE /api/inventario/vendedores/:id - Eliminar un vendedor
router.delete(
  "/:id",
  keycloak.enforcer(["vendedores:delete"]) as any,
  processRequest({ params: getVendedorByIdSchema }),
  controller.deleteVendedorHandler
);

export default router;
