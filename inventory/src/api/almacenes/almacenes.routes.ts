import { Router } from "express";
import * as controller from "./almacenes.controller";
import { validate } from "../../middleware/validate";
import { almacenSchema, actualizarAlmacenSchema } from "./almacenes.validator";

const router = Router();

// Ruta para listar con paginación y búsqueda
router.get("/", controller.listAlmacenesHandler);

// Ruta para crear
router.post(
  "/",
  validate({ body: almacenSchema }),
  controller.createAlmacenHandler
);

// Ruta para obtener un almacén por su secuencia
router.get("/:secuencia", controller.getAlmacenBySecuenciaHandler);

// Ruta para actualizar un almacén
router.put(
  "/:id",
  validate({ body: actualizarAlmacenSchema }),
  controller.updateAlmacenHandler
);

// Ruta para eliminar un almacén
router.delete("/:id", controller.deleteAlmacenHandler);

export default router;
