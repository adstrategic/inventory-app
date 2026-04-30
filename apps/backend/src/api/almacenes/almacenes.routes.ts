import { Router } from "express";
import * as controller from "./almacenes.controller.js";
import {
  crearAlmacenSchema,
  actualizarAlmacenSchema,
  listAlmacenesSchema,
  getAlmacenBySecuenciaSchema,
  getAlmacenByIdSchema,
} from "./almacenes.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// Ruta para listar con paginación y búsqueda
router.get(
  "/",

  processRequest({ query: listAlmacenesSchema }),
  controller.listAlmacenesHandler,
);

// Ruta para obtener un almacén por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getAlmacenBySecuenciaSchema }),
  controller.getAlmacenBySecuenciaHandler,
);

// Ruta para crear
router.post(
  "/",
  processRequest({ body: crearAlmacenSchema }),
  controller.createAlmacenHandler,
);

// Ruta para actualizar un almacén
router.put(
  "/:id",
  processRequest({
    params: getAlmacenByIdSchema,
    body: actualizarAlmacenSchema,
  }),
  controller.updateAlmacenHandler,
);

// Ruta para eliminar un almacén
router.delete(
  "/:id",
  processRequest({ params: getAlmacenByIdSchema }),
  controller.deleteAlmacenHandler,
);

export default router;
