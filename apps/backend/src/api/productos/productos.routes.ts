import { Router } from "express";
import * as controller from "./productos.controller.js";
import {
  crearProductoSchema,
  actualizarProductoSchema,
  listProductosSchema,
  getProductoBySecuenciaSchema,
  eliminarProductoSchema,
} from "./productos.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/v1/productos - Listar todos los productos con paginación y búsqueda
router.get(
  "/",
  processRequest({ query: listProductosSchema }),
  controller.listProductosHandler,
);

// Endpoint para obtener un producto por su ID de base de datos
router.get(
  "/:secuencia",
  processRequest({ params: getProductoBySecuenciaSchema }),
  controller.getProductoHandler,
);

// Endpoint para crear un nuevo producto
router.post(
  "/",
  processRequest({ body: crearProductoSchema }),
  controller.createProductoHandler,
);

// Endpoint para actualizar un producto existente
router.put(
  "/:id",
  processRequest({
    params: actualizarProductoSchema.params,
    body: actualizarProductoSchema.body,
  }),
  controller.updateProductoHandler,
);

// Endpoint para eliminar un producto
router.delete(
  "/:id",
  processRequest({ params: eliminarProductoSchema }),
  controller.deleteProductoHandler,
);

export default router;
