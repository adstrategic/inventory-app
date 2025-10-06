import { Router } from "express";
import * as controller from "./grupos.controller";
import { validate } from "../../middleware/validate";
import { crearGrupoSchema, actualizarGrupoSchema } from "./grupos.validator";

const router = Router();

// GET /api/v1/grupos - Listar todos los grupos
router.get("/", controller.listGruposHandler);

// GET /api/v1/grupos/siguiente-numero - Obtener el siguiente número de grupo disponible
router.get("/siguiente-numero", controller.getSiguienteNumeroGrupoHandler);

// GET /api/v1/grupos/:secuencia - Obtener un grupo por su ID
router.get("/:secuencia", controller.getGrupoBySecuenciaHandler);

// POST /api/v1/grupos - Crear un nuevo grupo
router.post(
  "/",
  validate({ body: crearGrupoSchema }),
  controller.createGrupoHandler
);

// PUT /api/v1/grupos/:id - Actualizar un grupo existente
router.put(
  "/:id",
  validate({ body: actualizarGrupoSchema }),
  controller.updateGrupoHandler
);

// DELETE /api/v1/grupos/:id - Eliminar un grupo
router.delete("/:id", controller.deleteGrupoHandler);

// GET /api/v1/grupos/:id/productos - Obtener productos de un grupo específico
router.get("/:id/productos", controller.getProductosByGrupoHandler);

export default router;
