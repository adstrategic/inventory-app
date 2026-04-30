import { Router } from "express";
import * as controller from "./grupos.controller.js";
import {
  crearGrupoSchema,
  actualizarGrupoSchema,
  listGruposSchema,
  getGrupoBySecuenciaSchema,
  listProductosByGrupoSchema,
  getGrupoByIdSchema,
} from "./grupos.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/v1/grupos - Listar todos los grupos
router.get(
  "/",
  processRequest({ query: listGruposSchema }),
  controller.listGruposHandler,
);

// GET /api/v1/grupos/:secuencia - Obtener un grupo por su ID
router.get(
  "/:secuencia",
  processRequest({ params: getGrupoBySecuenciaSchema }),
  controller.getGrupoBySecuenciaHandler,
);

// GET /api/v1/grupos/siguiente-numero - Obtener el siguiente número de grupo disponible
router.get("/siguiente-numero", controller.getSiguienteNumeroGrupoHandler);

// GET /api/v1/grupos/:id/productos - Obtener productos de un grupo específico
router.get(
  "/:id/productos",
  processRequest({ query: listProductosByGrupoSchema }),
  controller.getProductosByGrupoHandler,
);

// POST /api/v1/grupos - Crear un nuevo grupo
router.post(
  "/",
  processRequest({ body: crearGrupoSchema }),
  controller.createGrupoHandler,
);

// PUT /api/v1/grupos/:id - Actualizar un grupo existente
router.put(
  "/:id",
  processRequest({
    body: actualizarGrupoSchema,
    params: getGrupoByIdSchema,
  }),
  controller.updateGrupoHandler,
);

// DELETE /api/v1/grupos/:id - Eliminar un grupo
router.delete(
  "/:id",
  processRequest({ params: getGrupoByIdSchema }),
  controller.deleteGrupoHandler,
);

export default router;
