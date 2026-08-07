import { Router } from "express";
import * as controller from "./catalogo-gastos.controller.js";
import {
  crearCatalogoGastoSchema,
  actualizarCatalogoGastoSchema,
  listCatalogoGastosSchema,
  getCatalogoGastoBySecuenciaSchema,
  eliminarCatalogoGastoSchema,
} from "./catalogo-gastos.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/v1/catalogo-gastos - Listar gastos con paginación y búsqueda
router.get(
  "/",
  processRequest({ query: listCatalogoGastosSchema }),
  controller.listCatalogoGastosHandler,
);

// Obtener un gasto por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getCatalogoGastoBySecuenciaSchema }),
  controller.getCatalogoGastoHandler,
);

// Crear un nuevo gasto
router.post(
  "/",
  processRequest({ body: crearCatalogoGastoSchema }),
  controller.createCatalogoGastoHandler,
);

// Actualizar un gasto existente
router.put(
  "/:id",
  processRequest({
    params: actualizarCatalogoGastoSchema.params,
    body: actualizarCatalogoGastoSchema.body,
  }),
  controller.updateCatalogoGastoHandler,
);

// Eliminar un gasto
router.delete(
  "/:id",
  processRequest({ params: eliminarCatalogoGastoSchema }),
  controller.deleteCatalogoGastoHandler,
);

export default router;
