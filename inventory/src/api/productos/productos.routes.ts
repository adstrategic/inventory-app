import { Router } from "express";
import * as controller from "./productos.controller";
import {
  crearProductoSchema,
  actualizarProductoSchema,
  listProductosSchema,
} from "./productos.validator";
import { validate } from "../../middleware/validate";

const router = Router();

// GET /api/v1/productos - Listar todos los productos con paginación y búsqueda
router.get(
  "/",
  validate({ query: listProductosSchema }),
  controller.listProductosHandler
);

// Endpoint para obtener un producto por su ID de base de datos
router.get("/:secuencia", controller.getProductoHandler);

// Endpoint para crear un nuevo producto
router.post(
  "/",
  validate({ body: crearProductoSchema }),
  controller.createProductoHandler
);

// Endpoint para actualizar un producto existente
router.put(
  "/:id",
  validate({ body: actualizarProductoSchema }),
  controller.updateProductoHandler
);

// Endpoint para eliminar un producto
router.delete("/:id", controller.deleteProductoHandler);

export default router;
